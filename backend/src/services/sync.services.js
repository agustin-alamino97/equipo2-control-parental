const db = require('../config/db');
const notificationService = require('./notifications/notification.services');
const { normalizeValue } = require('../utils/normalizeDomains');

// Constante unificada para el checksum de listas vacías
const EMPTY_CHECKSUM = 'd41d8cd98f00b204e9800998ecf8427e';

// Mapeo de acciones desde BBDD
const ACTION_BY_ID = {
  1: 'block',
  2: 'alert',
  3: 'log_only',
};

function mapAction(actionId, ruleType) {
  const mapped = ACTION_BY_ID[Number(actionId)];
  if (mapped) return mapped;
  
  // Fallback por si algún registro no tiene action_id definido
  return ruleType === 'keyword' ? 'alert' : 'block';
}

async function assertNotInSystemBlocklist({ ruleType, normalizedValue }) {
  const systemRuleCheck = await db.query(
    `SELECT id FROM system_blocklist
    WHERE active = true AND rule_type = $1 AND value = $2
    LIMIT 1`,
    [ruleType, normalizedValue]
  );

  if (systemRuleCheck.rows.length > 0) {
    const error = new Error('Esa regla ya existe en la lista general del sistema.');
    error.statusCode = 400;
    throw error;
  }
}

class SyncService {
  async getSystemRules({ clientVersion, clientChecksum }) {
    // 1. Obtenemos el conteo, la versión máxima y el hash de contenido (incluyendo acción)
    const metaQuery = await db.query(`
      SELECT 
        COUNT(*)::int as total, 
        COALESCE(MAX(version_id), MAX(id), 0) as max_version,
        COALESCE(
          md5(
            string_agg(
              CONCAT_WS(':', rule_type, value, COALESCE(action_id::text, '0')),
              ',' ORDER BY id ASC
            )
          ),
          $1
        ) as content_hash
      FROM system_blocklist 
      WHERE active = true
    `, [EMPTY_CHECKSUM]);

    const { total, max_version, content_hash } = metaQuery.rows[0];

    const serverVersion = max_version;
    const serverChecksum = content_hash;

    // 2. Doble verificación estricta: versión numérica y checksum de contenido deben coincidir
    const isUpToDate =
      Number(clientVersion) === serverVersion &&
      clientChecksum === serverChecksum;

    if (isUpToDate) {
      return {
        status: 'UP_TO_DATE',
        current_version: serverVersion,
        checksum: serverChecksum,
        syncedAt: new Date().toISOString()
      };
    }

    // 3. Si difieren o es la primera sincronización -> Traemos la lista completa con acción
    const rulesResult = await db.query(
      `SELECT value, rule_type, action_id
       FROM system_blocklist
       WHERE active = true
       ORDER BY id ASC`
    );

    const rules = rulesResult.rows;

    const domain = rules
      .filter(item => item.rule_type === 'domain')
      .map(item => ({
        value: item.value,
        action: mapAction(item.action_id, item.rule_type)
      }));

    const keyword = rules
      .filter(item => item.rule_type === 'keyword')
      .map(item => ({
        value: item.value,
        action: mapAction(item.action_id, item.rule_type)
      }));

    const regex = rules
      .filter(item => item.rule_type === 'regex')
      .map(item => ({
        value: item.value,
        action: mapAction(item.action_id, item.rule_type)
      }));

    return {
      status: 'RESET',
      current_version: serverVersion,
      checksum: serverChecksum,
      data: {
        total: rules.length,
        domain,
        keyword,
        regex,
        syncedAt: new Date().toISOString()
      }
    };
  }

  /**
   * Consulta en tiempo real de las reglas personalizadas para la app/panel del Tutor.
   * No utiliza versión ni checksum. Devuelve el estado actual directo de la BBDD.
   */
  async getCustomRulesForUser({ userId }) {
    const rulesResult = await db.query(
      `SELECT id, value, rule_type, action_id, creation_time 
       FROM custom_blocklist 
       WHERE id_user = $1 AND active = true
       ORDER BY creation_time DESC`,
      [userId]
    );

    const rules = rulesResult.rows;

    const domain = rules
      .filter(item => item.rule_type === 'domain')
      .map(item => ({
        id: item.id,
        value: item.value,
        action_id: item.action_id,
        action: mapAction(item.action_id, item.rule_type)
      }));

    const keyword = rules
      .filter(item => item.rule_type === 'keyword')
      .map(item => ({
        id: item.id,
        value: item.value,
        action_id: item.action_id,
        action: mapAction(item.action_id, item.rule_type)
      }));

    const lastCreation = rules.length > 0 ? rules[0].creation_time : null;

    return {
      total: rules.length,
      domain,
      keyword,
      updatedAt: lastCreation ? new Date(lastCreation).toISOString() : null
    };
  }

  /**
   * Agrega o reactiva una regla personalizada para el Tutor
   * y dispara un Silent Push a todos sus dispositivos vinculados.
   */
  async addCustomRuleForUser({ userId, value, ruleType, categoryId, actionId }) {
    const ALLOWED_TYPES = ['domain', 'keyword']; // o ['domain', 'keyword', 'regex'] si agregás regex

    if (!ALLOWED_TYPES.includes(ruleType)) {
      const error = new Error(`El tipo de regla '${ruleType}' no está permitido.`);
      error.statusCode = 400;
      throw error;
    }

    const cleanvalue = normalizeValue(ruleType, value);

    // Verificar que no exista ya en la lista general del sistema
    await assertNotInSystemBlocklist({ ruleType, normalizedValue: cleanvalue });

    const resolvedCategoryId = categoryId ?? 2; // 2: Apuestas y Juegos de Azar
    const defaultActionId = ruleType === 'keyword' ? 2 : 1; // keyword -> 2 (alert), domain/regex -> 1 (block)
    const resolvedActionId = actionId ?? defaultActionId;

    try {
      const query = `
        INSERT INTO custom_blocklist (id_user, value, rule_type, category_id, action_id, active, creation_time)
        VALUES ($1, $2, $3, $4, $5, true, NOW())
        ON CONFLICT (id_user, value)
        DO UPDATE SET
          active = true,
          rule_type = EXCLUDED.rule_type,
          category_id = EXCLUDED.category_id,
          action_id = EXCLUDED.action_id,
          creation_time = NOW()
        RETURNING id, value, rule_type, category_id, action_id, creation_time;
      `;

      const result = await db.query(query, [
        userId,
        cleanvalue,
        ruleType,
        resolvedCategoryId,
        resolvedActionId
      ]);
      const createdRule = result.rows[0];

      const detailQuery = `
        SELECT
          cb.value,
          cb.rule_type,
          cb.action_id,
          c.name AS category_name,
          a.name AS action_name,
          cb.creation_time
        FROM custom_blocklist cb
        LEFT JOIN categories c ON c.id = cb.category_id
        LEFT JOIN actions a ON a.id = cb.action_id
        WHERE cb.id = $1;
      `;

      const detailResult = await db.query(detailQuery, [createdRule.id]);
      const ruleData = detailResult.rows[0] || {
        value: createdRule.value,
        rule_type: createdRule.rule_type,
        action_id: createdRule.action_id,
        creation_time: createdRule.creation_time
      };

      await this._notifyDevices(userId, ruleData.creation_time);

      return {
        success: true,
        message: 'Regla agregada o actualizada correctamente',
        data: ruleData
      };
    } catch (dbError) {
      if (dbError.code === '23505') {
        const error = new Error('Ya existe una regla registrada con ese mismo valor para este usuario.');
        error.statusCode = 400;
        throw error;
      }
      throw dbError;
    }
  }

  /**
   * Actualiza una regla personalizada existente por su ID.
   */
  async updateCustomRuleForUser({ userId, ruleId, value, ruleType, actionId }) {
    const ALLOWED_TYPES = ['domain', 'keyword'];
    const ALLOWED_ACTIONS = [1, 2, 3];

    if (ruleType && !ALLOWED_TYPES.includes(ruleType)) {
      const error = new Error(`El tipo de regla '${ruleType}' no está permitido.`);
      error.statusCode = 400;
      throw error;
    }

    if (actionId !== undefined && actionId !== null && !ALLOWED_ACTIONS.includes(Number(actionId))) {
      const error = new Error(`La acción '${actionId}' no es válida.`);
      error.statusCode = 400;
      throw error;
    }

    const existingRuleRes = await db.query(
      `SELECT id, value, rule_type FROM custom_blocklist
       WHERE id = $1 AND id_user = $2 AND active = true`,
      [ruleId, userId]
    );

    if (existingRuleRes.rows.length === 0) {
      const error = new Error('Regla no encontrada o no pertenece al usuario.');
      error.statusCode = 404;
      throw error;
    }

    const currentRule = existingRuleRes.rows[0];
    const effectiveRuleType = ruleType || currentRule.rule_type;
    const effectiveValue = value ? normalizeValue(effectiveRuleType, value) : currentRule.value;

    await assertNotInSystemBlocklist({
      ruleType: effectiveRuleType,
      normalizedValue: effectiveValue
    });

    const cleanValue = value ? effectiveValue : null;
    const resolvedActionId = actionId !== undefined && actionId !== null ? Number(actionId) : null;

    try {
      const query = `
        UPDATE custom_blocklist
        SET 
          value = COALESCE($1, value),
          rule_type = COALESCE($2, rule_type),
          action_id = COALESCE($3, action_id),
          creation_time = NOW()
        WHERE id = $4 AND id_user = $5 AND active = true
        RETURNING id, value, rule_type, action_id, creation_time;
      `;

      const result = await db.query(query, [cleanValue, ruleType, resolvedActionId, ruleId, userId]);

      if (result.rows.length === 0) {
        const error = new Error('Regla no encontrada o no pertenece al usuario.');
        error.statusCode = 404;
        throw error;
      }

      const updatedRule = result.rows[0];

      await this._notifyDevices(userId, updatedRule.creation_time);

      return {
        success: true,
        message: 'Regla actualizada correctamente',
        data: {
          ...updatedRule,
          action: mapAction(updatedRule.action_id, updatedRule.rule_type)
        }
      };
    } catch (dbError) {
      if (dbError.code === '23505') {
        const error = new Error('Ya existe otra regla registrada con ese mismo valor para este usuario.');
        error.statusCode = 400;
        throw error;
      }
      throw dbError;
    }
  }

  /**
   * Elimina (soft delete) una regla personalizada por su ID.
   */
  async deleteCustomRuleForUser({ userId, ruleId }) {
    const query = `
      UPDATE custom_blocklist
      SET 
        active = false,
        creation_time = NOW()
      WHERE id = $1 AND id_user = $2 AND active = true
      RETURNING id, creation_time;
    `;

    const result = await db.query(query, [ruleId, userId]);

    if (result.rows.length === 0) {
      const error = new Error('Regla no encontrada o ya se encuentra inactiva.');
      error.statusCode = 404;
      throw error;
    }

    const deletedRule = result.rows[0];

    await this._notifyDevices(userId, deletedRule.creation_time);

    return {
      success: true,
      message: 'Regla eliminada correctamente',
      data: { id: deletedRule.id }
    };
  }

  /**
   * Método auxiliar privado para notificar vía Silent Push a los dispositivos vinculados.
   */
  async _notifyDevices(userId, timestampRef) {
    try {
      const devicesQuery = await db.query(
        `SELECT push_token 
         FROM devices 
         WHERE id_user = $1 AND status = 'linked' AND push_token IS NOT NULL`,
        [userId]
      );

      const pushTokens = devicesQuery.rows.map(d => d.push_token);

      if (pushTokens.length > 0) {
        await notificationService.sendSilentPush({
          pushTokens,
          payload: {
            action: 'RELOAD_CUSTOM_RULES',
            tutorUserId: userId,
            timestamp: new Date(timestampRef).getTime()
          }
        });
      }
    } catch (pushError) {
      console.error('[SYNC SERVICE] Error no bloqueante al enviar Silent Push:', pushError.message);
    }
  }

  /**
   * Sincronización de reglas personalizadas para dispositivos protegidos.
   */
  async getCustomRulesForDevice({ userId, clientTimestamp, clientChecksum }) {
    const countQuery = await db.query(
      `SELECT COUNT(*)::int as total FROM custom_blocklist WHERE id_user = $1 AND active = true`,
      [userId]
    );

    const totalRules = countQuery.rows[0].total;

    if (totalRules === 0) {
      const serverTimestamp = 0;
      const serverChecksum = EMPTY_CHECKSUM;

      const isUpToDate =
        Number(clientTimestamp) === serverTimestamp &&
        clientChecksum === serverChecksum;

      if (isUpToDate) {
        return {
          status: 'UP_TO_DATE',
          current_timestamp: serverTimestamp,
          checksum: serverChecksum,
          syncedAt: new Date().toISOString()
        };
      }

      return {
        status: 'RESET',
        current_timestamp: serverTimestamp,
        checksum: serverChecksum,
        data: {
          total: 0,
          domain: [],
          keyword: [],
          syncedAt: new Date().toISOString()
        }
      };
    }

    // Incluimos rule_type, value y action_id en el hash para detectar cambios en la acción
    const metaQuery = await db.query(
      `SELECT 
         MAX(creation_time) as last_created,
         COALESCE(
           md5(
             string_agg(
               CONCAT_WS(':', rule_type, value, COALESCE(action_id::text, '0')),
               ',' ORDER BY id ASC
             )
           ),
           $1
         ) as content_hash
       FROM custom_blocklist 
       WHERE id_user = $2 AND active = true`,
      [EMPTY_CHECKSUM, userId]
    );

    const { last_created, content_hash } = metaQuery.rows[0];
    const serverTimestamp = last_created ? new Date(last_created).getTime() : 0;
    const serverChecksum = content_hash;

    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const isOlderThanSevenDays = clientTimestamp
      ? (now - Number(clientTimestamp)) > SEVEN_DAYS_MS
      : true;

    const isUpToDate =
      !isOlderThanSevenDays &&
      Number(clientTimestamp) === serverTimestamp &&
      clientChecksum === serverChecksum;

    if (isUpToDate) {
      return {
        status: 'UP_TO_DATE',
        current_timestamp: serverTimestamp,
        checksum: serverChecksum,
        syncedAt: new Date().toISOString()
      };
    }

    const rulesResult = await db.query(
      `SELECT value, rule_type, action_id
       FROM custom_blocklist 
       WHERE id_user = $1 AND active = true
       ORDER BY id ASC`,
      [userId]
    );

    const rules = rulesResult.rows;

    const domain = rules
      .filter(item => item.rule_type === 'domain')
      .map(item => ({
        value: item.value,
        action: mapAction(item.action_id, item.rule_type)
      }));

    const keyword = rules
      .filter(item => item.rule_type === 'keyword')
      .map(item => ({
        value: item.value,
        action: mapAction(item.action_id, item.rule_type)
      }));

    return {
      status: 'RESET',
      current_timestamp: serverTimestamp,
      checksum: serverChecksum,
      data: {
        total: rules.length,
        domain,
        keyword,
        syncedAt: new Date().toISOString()
      }
    };
  }
}

module.exports = new SyncService();