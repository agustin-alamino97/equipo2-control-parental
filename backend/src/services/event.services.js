const db = require('../config/db');
const notificationService = require('./notifications/notification.services');
const { normalizeValue } = require('../utils/normalizeDomains');

// ============================================================================
// FUNCIONES AUXILIARES Y LÓGICA DE NEGOCIO
// ============================================================================

const EVENTOS_BLOCKLIST = ['domain', 'keyword', 'regex'];

const ACTION_ID_POR_SLUG = {
  block: 1,
  alert: 2,
  log_only: 3,
};

const ACTION_SLUG_POR_ID = {
  1: 'block',
  2: 'alert',
  3: 'log_only',
};

const obtenerActionIdPorEvento = (eventType) => {
  switch (eventType) {
    case 'uninstall_attempt':
    case 'app_install_attempt':
    case 'os_permission_change':
      return ACTION_ID_POR_SLUG.block; // 1 -> severity: 'critical'
    case 'score_exceeded':
      return ACTION_ID_POR_SLUG.alert; // 2 -> severity: 'warning'
    default:
      return null;
  }
};

/**
 * Única fuente de verdad para severidad, generación de alerta y criticidad.
 * - Eventos de blocklist: dependen de la acción resuelta ('block', 'alert', 'log_only').
 * - Eventos fuera de blocklist: dependen del tipo de evento de seguridad/sistema.
 * @param {{ eventType: string, actionSlug?: string|null }} params
 * @returns {{ severity: 'critical' | 'warning' | 'info' | null, shouldAlert: boolean, isCritical: boolean }}
 */
const evaluarEvento = ({ eventType, actionSlug = null }) => {
  if (EVENTOS_BLOCKLIST.includes(eventType)) {
    if (actionSlug === 'block') {
      return { severity: 'critical', shouldAlert: true, isCritical: true };
    }
    if (actionSlug === 'alert') {
      return { severity: 'warning', shouldAlert: true, isCritical: false };
    }
    // 'log_only' o sin acción: solo queda registrado en protection_events
    return { severity: null, shouldAlert: false, isCritical: false };
  }

  switch (eventType) {
    case 'uninstall_attempt':
    case 'app_install_attempt':
    case 'os_permission_change':
      return { severity: 'critical', shouldAlert: true, isCritical: true };
    case 'score_exceeded':
      return { severity: 'warning', shouldAlert: true, isCritical: false };
    default:
      return { severity: 'info', shouldAlert: false, isCritical: false };
  }
};

/**
 * Construye los textos descriptivos para las notificaciones push.
 * @param {string} tipoEvento Identificador del evento.
 * @param {string} aliasDispositivo Nombre descriptivo del dispositivo del menor.
 * @param {string|null} valorAsociado Dirección web, app, permiso o valor asociado.
 * @param {'critical' | 'warning' | 'info'} severidad Severidad asignada a la alerta.
 * @returns {{ title: string, body: string }}
 */
const construirMensajeNotificacion = (tipoEvento, aliasDispositivo, valorAsociado, severidad = 'warning') => {
  const prefijo = severidad === 'critical' ? '🚨 Alerta Crítica' : '⚠️ Alerta';

  switch (tipoEvento) {
    case 'domain':
      return {
        title: `${prefijo} de Dominio en ${aliasDispositivo}`,
        body: `Se detectó un evento sobre dominio${valorAsociado ? `: ${valorAsociado}` : '.'}`
      };
    case 'keyword':
    case 'regex':
      return {
        title: `${prefijo} de Contenido en ${aliasDispositivo}`,
        body: `Se detectó un evento de contenido restringido${valorAsociado ? `: ${valorAsociado}` : '.'}`
      };
    case 'uninstall_attempt':
      return {
        title: `🚨 Intento de Desinstalación en ${aliasDispositivo}`,
        body: `Se intentó desinstalar la app de protección en ${aliasDispositivo}.`
      };
    case 'app_install_attempt':
      return {
        title: `🚨 Intento de Instalación de App en ${aliasDispositivo}`,
        body: `Se detectó un intento de instalar una aplicación${valorAsociado ? `: ${valorAsociado}` : ` en ${aliasDispositivo}`}.`
      };
    case 'os_permission_change':
      return {
        title: `🚨 Cambio de Permisos en ${aliasDispositivo}`,
        body: `Se detectó un cambio en los permisos${valorAsociado ? ` (${valorAsociado})` : ''} en ${aliasDispositivo}.`
      };
    case 'score_exceeded':
      return {
        title: `⚠️ Umbral de Riesgo Excedido en ${aliasDispositivo}`,
        body: `El nivel de riesgo acumulado en ${aliasDispositivo} superó el límite permitido.`
      };
    default:
      return {
        title: `🔔 Alerta de Protección en ${aliasDispositivo}`,
        body: `Se registró un evento de protección${valorAsociado ? `: ${valorAsociado}` : ` de tipo: ${tipoEvento}`}.`
      };
  }
};

/**
 * Consulta tokens Push activos del tutor y despacha notificaciones asincrónicas
 * cuando el evento efectivamente generó una alerta.
 * @param {Object} evento Objeto de evento registrado en BD.
 * @param {string} deviceId ID interno del dispositivo en la base de datos.
 * @param {'critical' | 'warning' | 'info'} severidad Severidad de la alerta creada.
 */
const procesarAlertaSiCorresponde = async (evento, deviceId, severidad) => {
  const query = `
    SELECT us.push_token, d.alias_name
    FROM devices d
    INNER JOIN user_sessions us ON us.id_user = d.id_user
    WHERE d.id = $1 
      AND us.is_active = true 
      AND us.push_token IS NOT NULL
  `;

  const result = await db.query(query, [deviceId]);

  if (result.rows.length === 0) {
    return null;
  }

  const aliasDispositivo = result.rows[0].alias_name || 'Dispositivo Protegido';
  const { title, body } = construirMensajeNotificacion(
    evento.event_type,
    aliasDispositivo,
    evento.value,
    severidad
  );

  const notificacionesEnviadas = [];
  for (const row of result.rows) {
    const response = await notificationService.enviarNotificacion(row.push_token, {
      title,
      body,
      data: {
        eventId: evento.id,
        deviceId,
        tipoEvento: evento.event_type,
        severity: severidad,
        eventTime: evento.event_time
      }
    });
    notificacionesEnviadas.push(response);
  }

  return notificacionesEnviadas;
};

// ============================================================================
// REGISTRO Y PERSISTENCIA DE EVENTOS
// ============================================================================

const createSingleEvent = async (eventData) => {
  const { device_uuid, event_type, value, event_time, client_event_id } = eventData;
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    // 1. Obtener ID y alias del dispositivo mediante device_uuid
    const deviceResult = await client.query(
      'SELECT id, alias_name FROM devices WHERE device_uuid = $1',
      [device_uuid]
    );

    if (deviceResult.rows.length === 0) {
      throw new Error('DEVICE_NOT_FOUND');
    }
    const device = deviceResult.rows[0];

    // 2. Normalizar el valor recibido
    const normalizedValue = normalizeValue(event_type, value);

    let categoryId = null;
    let actionId = null;
    let resolvedActionSlug = null;

    // 3. Determinar acción y categoría (blocklists o eventos del sistema)
    const requiresBlocklistCheck = EVENTOS_BLOCKLIST.includes(event_type);

    if (requiresBlocklistCheck) {
      const ruleQuery = `
        SELECT category_id, action_id FROM system_blocklist
        WHERE active = true AND rule_type = $1 AND value = $2
        UNION
        SELECT category_id, action_id FROM custom_blocklist
        WHERE active = true AND rule_type = $1 AND value = $2
          AND id_user = (
            SELECT id_user FROM devices WHERE id = $3
          )
        LIMIT 1;
      `;

      const ruleResult = await client.query(ruleQuery, [
        event_type,
        normalizedValue,
        device.id
      ]);

      if (ruleResult.rows.length > 0) {
        categoryId = ruleResult.rows[0].category_id;
        actionId = ruleResult.rows[0].action_id;
      }
    } else {
      actionId = obtenerActionIdPorEvento(event_type);
    }

    if (actionId) {
      const actionDetails = await client.query(
        'SELECT slug FROM actions WHERE id = $1',
        [actionId]
      );
      resolvedActionSlug = actionDetails.rows[0]?.slug || ACTION_SLUG_POR_ID[actionId] || null;
    }

    // 4. Registrar evento en la tabla 'protection_events' de forma idempotente
    let createdEvent = null;
    let isNewEvent = false;

    const eventQuery = `
      INSERT INTO protection_events (id_device, client_event_id, event_type, value, category_id, action_id, event_time)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id_device, client_event_id) DO NOTHING
      RETURNING *
    `;

    const eventValues = [
      device.id,
      client_event_id || null,
      event_type,
      normalizedValue,
      categoryId,
      actionId,
      event_time || new Date()
    ];

    const eventResult = await client.query(eventQuery, eventValues);

    if (eventResult.rows.length > 0) {
      createdEvent = eventResult.rows[0];
      isNewEvent = true;
    } else {
      const existingEventRes = await client.query(
        'SELECT * FROM protection_events WHERE id_device = $1 AND client_event_id = $2',
        [device.id, client_event_id]
      );
      createdEvent = existingEventRes.rows[0];
    }

    // 5. Gestión de Alertas mediante criterio unificado
    let createdAlert = null;

    if (isNewEvent) {
      const { severity, shouldAlert } = evaluarEvento({
        eventType: event_type,
        actionSlug: resolvedActionSlug
      });

      if (shouldAlert && severity) {
        const message = requiresBlocklistCheck
          ? `Infracción detectada (${event_type}) en ${normalizedValue} para el dispositivo ${device.alias_name}`
          : `Alerta de seguridad (${event_type}) en el dispositivo ${device.alias_name}${normalizedValue ? `: ${normalizedValue}` : ''}`;

        const alertQuery = `
          INSERT INTO alerts (id_event, severity, message, read, alert_time)
          VALUES ($1, $2::enum_alert_severity, $3, false, $4)
          RETURNING *
        `;

        const alertResult = await client.query(alertQuery, [
          createdEvent.id,
          severity,
          message,
          createdEvent.event_time
        ]);

        createdAlert = alertResult.rows[0];
      }
    }

    // 6. Obtener nombres legibles para la respuesta
    let categoryName = null;
    let actionSlug = resolvedActionSlug;

    if (createdEvent.category_id) {
      const catRes = await client.query(
        'SELECT name FROM categories WHERE id = $1',
        [createdEvent.category_id]
      );
      categoryName = catRes.rows[0]?.name || null;
    }

    if (!actionSlug && createdEvent.action_id) {
      const actRes = await client.query(
        'SELECT slug FROM actions WHERE id = $1',
        [createdEvent.action_id]
      );
      actionSlug = actRes.rows[0]?.slug || ACTION_SLUG_POR_ID[createdEvent.action_id] || null;
    }

    await client.query('COMMIT');

    if (createdAlert) {
      procesarAlertaSiCorresponde(createdEvent, device.id, createdAlert.severity).catch(err => {
        console.error('[Push Notification Error]:', err.message);
      });
    }

    return {
      id: createdEvent.id,
      event_type: createdEvent.event_type,
      value: createdEvent.value,
      category: categoryName,
      action: actionSlug,
      event_time: createdEvent.event_time,
      alert_generated: !!createdAlert
    };

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const registrarEvento = async (data) => {
  if (Array.isArray(data)) {
    const results = [];
    for (const singleData of data) {
      const inserted = await createSingleEvent(singleData);
      results.push(inserted);
    }
    return results;
  }

  return await createSingleEvent(data);
};

// ============================================================================
// CONSULTAS PARA LA APLICACIÓN DEL TUTOR
// ============================================================================

const getEventsByTutor = async (userId, filterDeviceId = null) => {
  let query = `
    SELECT 
      pe.id,
      pe.id_device,
      d.alias_name,
      d.os_model,
      pe.event_type,
      pe.value,
      c.name AS category,
      a.slug AS action,
      pe.event_time
    FROM protection_events pe
    INNER JOIN devices d ON pe.id_device = d.id
    LEFT JOIN categories c ON pe.category_id = c.id
    LEFT JOIN actions a ON pe.action_id = a.id
    WHERE d.id_user = $1
  `;

  const queryParams = [userId];

  if (filterDeviceId) {
    query += ` AND d.id = $2`;
    queryParams.push(filterDeviceId);
  }

  query += ` ORDER BY pe.event_time DESC`;

  const result = await db.query(query, queryParams);

  return result.rows.map(event => ({
    ...event,
    es_critico: evaluarEvento({
      eventType: event.event_type,
      actionSlug: event.action
    }).isCritical
  }));
};

const getAlertsForTutor = async (userId, { soloNoLeidas, limite = 20 } = {}) => {
  let query = `
    SELECT 
      a.id,
      a.id_event,
      pe.event_type,
      pe.value,
      d.alias_name AS device_name,
      a.severity,
      a.message,
      a.read,
      a.alert_time
    FROM alerts a
    INNER JOIN protection_events pe ON a.id_event = pe.id
    INNER JOIN devices d ON pe.id_device = d.id
    WHERE d.id_user = $1
  `;

  const queryParams = [userId];

  if (soloNoLeidas === 'true') {
    queryParams.push(false);
    query += ` AND a.read = $${queryParams.length}`;
  }

  query += ` ORDER BY a.alert_time DESC LIMIT $${queryParams.length + 1}`;
  queryParams.push(limite);

  const { rows } = await db.query(query, queryParams);
  return rows;
};

const markAlertAsRead = async (alertId, userId) => {
  const query = `
    UPDATE alerts a
    SET read = true
    FROM protection_events pe
    JOIN devices d ON pe.id_device = d.id
    WHERE a.id_event = pe.id 
      AND a.id = $1 
      AND d.id_user = $2
    RETURNING a.id, a.read;
  `;
  const { rows } = await db.query(query, [alertId, userId]);
  return rows[0];
};

module.exports = {
  registrarEvento,
  getEventsByTutor,
  getAlertsForTutor,
  markAlertAsRead
};
