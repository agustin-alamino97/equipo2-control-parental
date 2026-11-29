# 🛠️ Backend - Sistema de Control Parental (Equipo 2)

Este directorio contiene la API REST encargada de la autenticación de usuarios, vinculación de dispositivos, reporte y consulta de eventos/alertas, así como la sincronización de reglas de bloqueo (`system_blocklist` y `custom_blocklist`).

---

## 🚀 Guía de Instalación y Ejecución

Sigue estos pasos para levantar el servidor de desarrollo localmente:

### Prerrequisitos

**Node.js**: Asegúrate de tener instalado Node.js (versión 18 o superior recomendada). Puedes descargarlo desde [nodejs.org](https://nodejs.org/).


### Pasos para ejecutar:

1. **Abrir la terminal o PowerShell** en la carpeta `backend`:
   ```bash
   cd backend
   ```

2. **Instalar dependencias** (*Nota: Este paso se ejecuta **únicamente la primera vez** o cuando se añadan nuevos paquetes al proyecto*):
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**:
   Crea un archivo `.env` en la raíz de la carpeta `backend/` configurando las variables necesarias (ej. `PORT`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`).

4. **Iniciar el servidor**:
   * En modo desarrollo (con auto-reload vía nodemon):
     ```bash
     npm run dev
     ```
   * Ejecución directa con Node:
     ```bash
     node src/index.js
     ```

---

## 📡 Documentación Completa de Endpoints HTTP

A continuación se detallan todas las peticiones que forman el ciclo completo de la aplicación.

---

## Autenticación por API Key (`apiKeyMiddleware`)

El middleware de validación de API Key ya está implementado y probado, con soporte modular para múltiples estrategias:

- **`static` (seleccionada para el MVP):** Valida una clave estática configurada en `STATIC_KEY` mediante comparación de tiempo constante (`crypto.timingSafeEqual`).
- **`hmac` (preparada para futuras iteraciones):** Disponible en la arquitectura de validadores usando `HMAC_SECRET` para firma de peticiones, pero no requerida en el MVP por tiempos de entrega.

### Variables de entorno necesarias
- `API_VALIDATOR_TYPE`: estrategia activa (`static` o `hmac`; por defecto `static`).
- `STATIC_KEY`: clave compartida cuando `API_VALIDATOR_TYPE=static`.
- `HMAC_SECRET`: secreto compartido cuando `API_VALIDATOR_TYPE=hmac`.

### Estado actual en `index.js`
Por el momento, la aplicación global de `apiKeyMiddleware` en `index.js` se encuentra **comentada** para no bloquear las pruebas o el trabajo diario del resto del equipo mientras se coordina su activación general y el envío del header correspondiente en clientes y demo web.

Para activarlo globalmente cuando corresponda:
1. Asegurar que `API_VALIDATOR_TYPE` y `STATIC_KEY` (o `HMAC_SECRET`) estén configurados en el entorno.
2. Descomentar la importación y el registro del middleware en `index.js` (respetando el orden respecto a rutas públicas/healthchecks si existieran).
3. Incluir el header de API key en todas las peticiones hacia la API.

---

### 🔑 1. Autenticación de Usuarios (Tutor)

Maneja el registro y la sesión de los tutores.

#### A. Registro de Usuario (Tutor)
Crea una nueva cuenta de tutor en el sistema.
* **Método**: `POST`
* **Ruta**: `localhost:3000/auth/register`
* **Headers**: `Content-Type: application/json`
* **Body (JSON)**:
  ```json
  {
    "name": "Tutor",
    "surname": "Ejemplo",
    "email": "tutor@ejemplo.com",
    "password": "Password123!"
  }
  ```
* **Respuesta Exitosa (201)**:
  ```json
  {
    "message": "Usuario registrado exitosamente",
    "user": {
      "id": "4502f842-25d7-4de5-bd54-83b5078fa7da",
      "name": "Tutor",
      "surname": "Ejemplo",
      "email": "tutor@ejemplo.com",
      "creation_time": "2026-10-19T23:34:28.607Z"
    }
  }
  ```

#### B. Iniciar Sesión (Login)
Autentica al tutor y le provee un token JWT.
* **Método**: `POST`
* **Ruta**: `localhost:3000/auth/login`
* **Headers**: `Content-Type: application/json`
* **Body (JSON)**:
  ```json
  {
    "email": "tutor@ejemplo.com",
    "password": "Password123!",
    "push_token": "tokenPush123454321"
  }
  ```
* **Respuesta Exitosa (200)**:
  ```json
  {
    "message": "Login exitoso",
    "user": {
      "id": "4502f842-25d7-4de5-bd54-83b5078fa7da",
      "email": "tutor@ejemplo.com",
      "name": "Tutor"
    },
    "JWT": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQ1MDJmODQyLTI1ZDctNGRlNS1iZDU0LTgzYjUwNzhmYTdkYSIsImVtYWlsIjoidHV0b3JAZWplbXBsby5jb20iLCJpYXQiOjE3OTI0NTI5ODAsImV4cCI6MTc5MjUzOTM4MH0.9o1iUFsG8CrBOktiDHsK4LNqlt4Adp5Ic3tGiYLRjSQ",
    "refresh_token": "2aa8b8ac7ab50de97429a0030b8c31356e6fcc2029836c3f1714d7712298c5f99b1c8f69f377c5d6"
  }
  ```

#### C. Refresh (Tutor)
Obtiene un nuevo JWT (24h) presentando su refresh token.
* **Método**: `POST`
* **Ruta**: `localhost:3000/auth/refresh`
* **Headers**: `Content-Type: application/json`
* **Body (JSON)**:
  ```json
  {
    "refresh_token": "2aa8b8ac7ab50de97429a0030b8c31356e6fcc2029836c3f1714d7712298c5f99b1c8f69f377c5d6"
  }
  ```
* **Respuesta Exitosa (201)**:
  ```json
  {
  "message": "Token refrescado con éxito",
  "JWT": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYyZDUxOGQwLTFkZGItNDIxZS1hODFhLWQ5OGFjYTRmNGFmOCIsImlhdCI6MTc5MjY5NzU3MSwiZXhwIjoxNzkyNzgzOTcxfQ.8i_kT4iRfNmcJtIyIMg8zqnE4-0XHzfwcuvPkCeT81A"
   }
  ```

#### D. Logout (Tutor)
Crea una nueva cuenta de tutor en el sistema.
* **Método**: `POST`
* **Ruta**: `localhost:3000/auth/logout`
* **Headers**: `Authorization: Bearer <JWT_DEL_TUTOR>`
* **Respuesta Exitosa (201)**:
  ```json
  {
  "message": "Sesión cerrada exitosamente en este dispositivo."
   }
  ```

---

### 📲 2. Vinculación y Gestión de Dispositivos

Gestión del enlace entre la cuenta del tutor y los dispositivos protegidos.

#### A. Generar Código de Vinculación (Tutor)
El tutor genera un código temporal (ej. de 6 dígitos) para ingresar en el dispositivo del menor.
* **Método**: `POST`
* **Ruta**: `localhost:3000/pairing/generate`
* **Headers**: `Authorization: Bearer <JWT_DEL_TUTOR>`
* **Respuesta Exitosa (201)**:
  ```json
  {
    "message": "Código de vinculación generado con éxito",
    "code": "341946",
    "expiresAt": "2026-10-19T23:52:07.861Z"
  }
  ```

#### B. Consumir Código de Vinculación (Dispositivo Protegido)
El dispositivo protegido envía el código generado para vincularse y obtener su `device_token`.
* **Método**: `POST`
* **Ruta**: `localhost:3000/pairing/consume`
* **Headers**: `Content-Type: application/json`
* **Body (JSON)**:
  ```json
  {
    "code": "341946",
    "alias_name": "Ana",
    "birth_date": "2014-08-21",
    "gender": "Femenino",
    "device_uuid": "android-device-pairing-12345",
    "os_model": "Galaxy s10",
    "push_token": "pushToken_abc23454321"
  }
  ```
* **Respuesta Exitosa (200)**:
  ```json
  {
    "message": "Dispositivo vinculado con éxito",
    "device": {
      "id": "8bd693c0-1b9a-4b07-a059-72986a29b594",
      "id_user": "4502f842-25d7-4de5-bd54-83b5078fa7da",
      "alias_name": "Ana",
      "birth_date": "2014-08-21T03:00:00.000Z",
      "gender": "Femenino",
      "device_uuid": "android-device-pairing-12345",
      "os_model": "Galaxy s10",
      "protection_status": true,
      "status": 'linked',
      "push_token": "pushToken_abc23454321",
      "last_ping": "2026-10-19T23:39:08.849Z",
      "creation_time": "2026-10-19T12:38:23.445Z",
      "device_token": "dev_ak_8ce3d754ee8042908352ef6f3f03c4fcc7f1a9e395a5c3526c1eb3fd8328b237"
    }
  }
  ```

#### C. Consultar Dispositivos Vinculados (Tutor)
Lista todos los dispositivos asociados a la cuenta del tutor.
* **Método**: `GET`
* **Ruta**: `localhost:3000/devices`
* **Headers**: `Authorization: Bearer <JWT_DEL_TUTOR>`
* **Respuesta Exitosa (200)**:
  ```json
  {
     "devices": [
       {
         "id": "132ccd04-277f-4702-b349-72794d20cdf2",
         "device_uuid": "android-device-pairing-12345",
         "alias_name": "Ana",
         "os_model": "Android 13",
         "protection_status": true,
         "status": 'linked',
         "last_ping": "2026-10-23T22:49:29.108Z",
         "creation_time": "2026-10-23T22:49:29.108Z"
       }
     ]
   }
  ```

#### D. Desvincular Dispositivo (Tutor)
Este método requiere dos pasos: Primero el tutor inicia la desvinculación y el dispositivo pasa de "status" = 'linked' a "status" = 'pending' y envía un push silencioso al dispositivo para inicializar el protocolo de desvinculación.
* **Método**: `POST`
* **Ruta**: `localhost:3000/devices/:deviceId/unlink`
* **Headers**: `Authorization: Bearer <JWT_DEL_TUTOR>`
* **Respuesta Exitosa (200)**:
  ```json
  {
     "success": true,
     "message": "Proceso de desvinculación iniciado.",
     "data": {
       "id": "85baa0da-9eea-4ea8-8925-d55c056d8d30",
       "alias_name": "Ana",
       "status": "pending"
     }
   }
  ```

  Segundo, el dispositivo tras recibir el push silencioso y completar el protocolo de desvinculación envía un POST a backend para completar la desvinculación, pasar de "status" = 'pending' a "status" = 'unlinked'.
  * **Método**: `POST`
* **Ruta**: `localhost:3000/devices/confirm-unlink`
* **Headers**: `Authorization: Bearer <DEVICE_TOKEN>`
* * **Body (JSON)**:
  ```json
  {
    "device_uuid": "android-device-pairing-12345" 
   }
  ```
* **Respuesta Exitosa (200)**:
  ```json
  {
     "success": true,
     "message": "Dispositivo desvinculado exitosamente.",
     "data": {
       "id": "85baa0da-9eea-4ea8-8925-d55c056d8d30",
       "status": "unlinked"
     }
   }
  ```

---

### 📊 3. Eventos y Alertas

Manejo del historial de actividad e incidentes reportados por el dispositivo.

#### A. Generar Evento (Dispositivo Protegido)
Registra un evento de actividad o intento de acceso bloqueado desde el dispositivo.
* **Método**: `POST`
* **Ruta**: `localhost:3000/events`
* **Headers**: 
  * `Authorization: Bearer <DEVICE_TOKEN>`
  * `Content-Type: application/json`
* **Body (JSON)**:
  ```json
  {
    "device_uuid": "android-device-pairing-12345",
    "event_type": "domain",
    "value": "https://www.bet365.com/index",
  }
  ```
* **Respuesta Exitosa (201)**:
  ```json
  {
     "message": "Evento registrado con éxito",
     "event": {
       "id": "17eaf8bf-a03b-440d-bbe2-cb0784f2be38",
       "event_type": "domain",
       "value": "bet365.com",
       "category": "LOTBA Oficial",
       "action": "block",
       "event_time": "2026-10-23T22:59:08.374Z",
       "alert_generated": true
     }
   }
  ```

#### B. Consultar Eventos (Tutor)
Permite al tutor consultar el historial de eventos con opción a filtrado por dispositivo.
* **Método**: `GET`
* **Ruta**: `localhost:3000/events
* **Headers**: `Authorization: Bearer <JWT_DEL_TUTOR>`
* **Respuesta Exitosa (200)**:
  ```json
  {
  "count": 1,
  "events": [
      {
         "id": "17eaf8bf-a03b-440d-bbe2-cb0784f2be38",
         "id_device": "132ccd04-277f-4702-b349-72794d20cdf2",
         "alias_name": "Ana",
         "os_model": "Android 13",
         "event_type": "domain",
         "value": "bet365.com",
         "category": "LOTBA Oficial",
         "action": "block",
         "event_time": "2026-10-23T22:59:08.374Z",
         "es_critico": true
       }
    ]
  }
  ```

#### C. Consultar Alertas (Tutor)
Obtiene las alertas críticas que requieren atención prioritaria.
* **Método**: `GET`
* **Ruta**: `localhost:3000/alerts`
* **Headers**: `Authorization: Bearer <JWT_DEL_TUTOR>`
* **Respuesta Exitosa (200)**:
  ```json
  {
    "count": 1,
    "alerts": [
       {
         "id": "8bcb9638-6082-4ab2-9642-fd4564ea238b",
         "id_event": "17eaf8bf-a03b-440d-bbe2-cb0784f2be38",
         "event_type": "domain",
         "value": "bet365.com",
         "device_name": "Ana",
         "severity": "critical",
         "message": "Infracción detectada (domain) en bet365.com para el dispositivo Ana",
         "read": false,
         "alert_time": "2026-10-23T22:59:08.374Z"
       }
     ]
  }
  ```

---

### 🛡️ 4. Blocklist del Sistema (`system_blocklist`)

Listas globales de dominios y palabras clave administradas por el sistema.

#### A. Sincronización de System Blocklist (Dispositivo Protegido)
Sincroniza la lista global de categorías de bloqueo predefinidas.
(El **checksum** es un algoritmo md5, ver sync.services.js)
* **Método**: `GET`
* **Ruta**: `localhost:3000/sync/system`
* **Query Parameters**:
  * `version` 
  * `checksum`
* **Ejemplo de URL**:
  `GET localhost:3000/sync/system?version=1&checksum=2128`
* **Requiere actualización**:
  ```json
  {
     "success": true,
     "status": "RESET",
     "current_version": 1,
     "checksum": "6ba4cd8106123e8c5e607498b11eabe1",
     "data": {
       "total": 2129,
       "domain": [
        {
          "value": "bplay.org",
          "action": "block"
        },
        {
          "value": "betway.com",
          "action": "block"
        },
        ...
      ],
      "keyword": [],
      "regex": [
        {
          "value": "^https?://(?:www\\.)?casino\\-x\\.com/en$",
          "action": "block"
        },
        {
          "value": "^https?://(?:www\\.)?casinobordeaux\\.com/\\?lang=en$",
          "action": "block"
        },
        ...
      ],
      "syncedAt": "2026-10-19T23:54:50.287Z"
    }
  }
  ```
  **Está al día**:
  ```json
  {
     "success": true,
     "status": "UP_TO_DATE",
     "current_version": 1,
     "checksum": "fa8c1561ed64eee83a25b89e418af8ac",
     "syncedAt": "2026-10-23T23:02:09.403Z"
   }
  ```

---

### ✏️ 5. Blocklist Personalizada (`custom_blocklist`)

Listas de dominios y palabras clave configuradas individualmente por cada tutor.

#### A. Crear Regla Personalizada (Tutor)
Agrega o modifica una regla personalizada. Se dispara notificación Push silenciosa a los dispositivos vinculados.
* **Método**: `POST`
* **Ruta**: `localhost:3000/sync/custom/user`
* **Headers**: 
  * `Authorization: Bearer <JWT_DEL_TUTOR>`
  * `Content-Type: application/json`
* **Query 
* **Body (JSON)**:
  ```json
    {
      "value": "dinero",
      "rule_type": "keyword",
      "category_id": 2,
      (opcional)"action_id": 3 (1='block',2='alert',3='log_only')
      (si no se ingresa action_id, por defecto le asigna 'block' a **domain** y 'alert' a **keyword**)
    }
  ```
  *(Tipos permitidos para `rule_type`: `"domain"` o `"keyword"`)*
* **Respuesta Exitosa (200 / 201)**:
  ```json
    {
      "success": true,
      "message": "Regla agregada o actualizada correctamente",
      "data": {
        "value": "dinero",
        "rule_type": "keyword",
        "action_id": 3,
        "category_name": "Apuestas y Juegos de Azar",
        "action_name": "Solo registrar",
        "creation_time": "2026-11-29T13:36:36.450Z"
      }
    }
  ```

#### B. Obtener Reglas Personalizadas del Tutor (Tutor)
* **Método**: `GET`
* **Ruta**: `localhost:3000/sync/custom/user`
* **Headers**: `Authorization: Bearer <JWT_DEL_TUTOR>`
* **Respuesta Exitosa (200)**:
  ```json
  {
    "success": true,
    "data": {
      "total": 1,
      "domain": [
        "instagram.com"
      ],
      "keyword": [],
      "updatedAt": "2026-10-20T00:08:00.154Z"
    }
  }
  ```

#### C. Actualizar Regla Personalizada
Modifica una regla de la lista personalizada.
* **Método**: `PUT`
* **Ruta**: `localhost:3000/sync/custom/user/:id`
* **Headers**: 
  * `Authorization: Bearer <JWT_DEL_TUTOR>`
* **Query 
* **Body (JSON)**:
  ```json
  {
     "value": "http://youtube.com",
     "rule_type": "domain"
   }
  ```
  *(Tipos permitidos para `rule_type`: `"domain"` o `"keyword"`)*
* **Respuesta Exitosa (200 / 201)**:
  ```json
  {
     "success": true,
     "message": "Regla actualizada correctamente",
     "data": {
       "id": "a8992b37-10b7-47f7-acea-08311e781362",
       "value": "youtube.com",
       "rule_type": "domain",
       "creation_time": "2026-11-06T17:03:54.719Z"
     }
   }
  ```

#### D. Eliminar Regla Personalizada
Elimina una regla de la lista personalizada.
* **Método**: `DELETE`
* **Ruta**: `localhost:3000/sync/custom/user/:id`
* **Headers**: 
  * `Authorization: Bearer <JWT_DEL_TUTOR>`
* **Respuesta Exitosa (200 / 201)**:
  ```json
     {
     "success": true,
     "message": "Regla eliminada correctamente",
     "data": {
       "id": "d7827bf0-3186-48df-bc2f-38d3824a0ff8"
     }
   }
  ```

#### E. Sincronización de Custom Blocklist (Dispositivo Protegido)
Sincroniza las reglas personalizadas activas del tutor asociado al dispositivo.
(Acá el **checksum** también es resultado de un algoritmo md5, ver sync.services.js)
* **Método**: `GET`
* **Ruta**: `localhost:3000/sync/custom/device`
* **Headers**: `Authorization: Bearer <DEVICE_TOKEN>`
* **Query Parameters**:
  * `device_uuid` (requerido)
  * `client_timestamp` (requerido)
  * `client_checksum` (requerido)
* **Ejemplo de URL**:
  `GET localhost:3000/sync/custom/device?device_uuid=android-device-pairing-12345&client_timestamp=0&client_checksum=0`
* **Respuestas del Servidor**:

  **1. Requiere actualización (Estado `RESET`):**
  ```json
    {
      "success": true,
      "data": {
        "status": "RESET",
        "current_timestamp": 1795959396450,
        "checksum": "3d5f3bb01ced5276b6f5f7b8ddec1bce",
        "data": {
          "total": 8,
          "domain": [
            {
              "value": "example.com",
              "action": "block"
            },
            [...]
          ],
          "keyword": [
            {
              "value": "casino",
              "action": "alert"
            },
            {
              "value": "dinero",
              "action": "log_only"
            }
          ],
          "syncedAt": "2026-11-29T13:47:47.174Z"
        }
      }
    }
  ```

  **2. Dispositivo al día (Estado `UP_TO_DATE`):**
  ```json
  {
     "success": true,
     "data": {
       "status": "UP_TO_DATE",
       "current_timestamp": 1792797782838,
       "checksum": "3d5f3bb01ced5276b6f5f7b8ddec1bce",
       "syncedAt": "2026-10-23T23:29:48.506Z"
     }
   }

---

## 🔒 Middlewares de Seguridad

1. **`authMiddleware`**: Aplicado en las rutas del Tutor. Requiere un token JWT válido expedido en `/login`.
2. **`deviceAuthMiddleware`**: Aplicado en las rutas del Dispositivo Protegido.
   * Valida la presencia de `Bearer <DEVICE_TOKEN>` en la cabecera `Authorization`.
   * Realiza **validación cruzada** verificando que el `device_uuid` recibido (vía `req.query` en `GET` o `req.body` en `POST`) coincida con el registrado en la base de datos y que `linked === true`.
