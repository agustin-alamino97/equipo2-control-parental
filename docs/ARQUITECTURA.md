
# 🏗️ BA Protege+ | Arquitectura del sistema

### Arquitectura técnica del MVP y evolución hacia Android

**Innova Lab · Equipo 2 · 2026**

Este documento describe la arquitectura de BA Protege+ desde dos perspectivas complementarias:

- **Arquitectura implementada:** componentes desarrollados para el MVP y su demostración web mediante Vercel, Render y Supabase.
- **Arquitectura objetivo:** evolución hacia una aplicación Android capaz de aplicar mecanismos nativos de protección y supervisión.

Se identifican los componentes existentes, las responsabilidades de cada capa, los principales flujos de información y las decisiones pendientes de implementación.

> [!IMPORTANT]
> Los diagramas del MVP representan componentes identificados en el código del proyecto.
>
> Los diagramas Android representan una propuesta técnica de evolución. No deben interpretarse como funcionalidades nativas ya implementadas.

---

## 📑 Contenido

1. [Visión arquitectónica](#-visión-arquitectónica)
2. [Arquitectura actual del MVP](#-arquitectura-actual-del-mvp)
3. [Organización del frontend](#-organización-del-frontend)
4. [Organización del backend](#-organización-del-backend)
5. [Modelo de datos](#-modelo-de-datos)
6. [Flujos de comunicación](#-flujos-de-comunicación)
7. [Seguridad](#-seguridad)
8. [Despliegue e infraestructura](#-despliegue-e-infraestructura)
9. [Arquitectura Android objetivo](#-arquitectura-android-objetivo)
10. [Comparación de arquitecturas](#-comparación-de-arquitecturas)
11. [Decisiones y limitaciones](#-decisiones-y-limitaciones)
12. [Referencias](#-referencias)

---

## 🎯 Visión arquitectónica

BA Protege+ se desarrolla mediante una arquitectura cliente-servidor, con responsabilidades separadas entre la interfaz, la API y la persistencia.

El diseño busca que la lógica de administración permanezca centralizada en el backend y que la aplicación protegida reciba únicamente las reglas y autorizaciones correspondientes a su vinculación.

### Principios de diseño

| Principio | Aplicación |
|---|---|
| Separación de responsabilidades | Interfaz, reglas de negocio y persistencia en capas diferentes |
| Autenticación diferenciada | Credenciales independientes para responsable y protegido |
| Administración centralizada | Reglas, dispositivos y eventos gestionados desde el backend |
| Sincronización de reglas | Transferencia de reglas generales y personalizadas |
| Persistencia de eventos | Registro de actividad y alertas en PostgreSQL |
| Evolución por componentes | Posibilidad de sustituir el simulador web por un cliente Android nativo |

### Perfiles funcionales

**Responsable**

Administra dispositivos, configura reglas personalizadas y consulta historial, eventos y alertas.

**Dispositivo protegido**

Mantiene la asociación con el responsable, sincroniza reglas y reporta eventos mediante su credencial propia.

---

## 🌐 Arquitectura actual del MVP

La demostración web está construida sobre tres componentes principales:

1. Frontend React Native / Expo Web.
2. Backend Node.js / Express.
3. Base de datos PostgreSQL alojada en Supabase.

### Diagrama de despliegue del MVP

```mermaid
flowchart TB
    subgraph CLIENTES["Clientes web"]
        R["Navegador del responsable"]
        P["Navegador del protegido"]
    end

    subgraph VERCEL["Vercel"]
        FE["Frontend React Native / Expo Web"]
    end

    subgraph RENDER["Render"]
        API["API REST Node.js / Express"]
        AUTH["Autenticación y dispositivos"]
        RULES["Reglas y sincronización"]
        EVENTS["Eventos y alertas"]
    end

    subgraph SUPABASE["Supabase"]
        DB[("PostgreSQL")]
    end

    R --> FE
    P --> FE

    FE -->|"HTTPS / JSON"| API

    API --> AUTH
    API --> RULES
    API --> EVENTS

    AUTH --> DB
    RULES --> DB
    EVENTS --> DB
```

### Responsabilidades

| Componente | Responsabilidad |
|---|---|
| Vercel | Publicación de la interfaz web |
| React Native / Expo Web | Presentación, navegación, formularios y simulador |
| Render | Ejecución de la API y lógica backend |
| Express | Exposición de endpoints HTTP |
| Supabase PostgreSQL | Persistencia de información |
| Almacenamiento local | Sesiones y reglas sincronizadas del cliente |
| Servicio de notificaciones | Abstracción para proveedores `MOCK` y `EXPO` |

### Características de la demostración

El responsable y el dispositivo protegido pueden representarse mediante dos navegadores o perfiles independientes.

Ambos utilizan la misma aplicación web, pero mantienen estados y credenciales diferentes.

El simulador evalúa dominios dentro de la propia aplicación y reporta eventos al backend.

**La evaluación visual no equivale a la intercepción real de tráfico de Android.**

---

## 💻 Organización del frontend

El frontend utiliza React Native, Expo y TypeScript.

La aplicación contiene pantallas para ambos perfiles y servicios encargados de la comunicación con el backend.

### Estructura lógica

```mermaid
flowchart TB
    APP["Aplicación React Native / Expo"]

    APP --> NAV["Navegación"]
    APP --> UI["Pantallas y componentes"]
    APP --> SERVICES["Servicios"]
    APP --> UTILS["Utilidades"]

    UI --> RESPONSABLE["Modo responsable"]
    UI --> PROTEGIDO["Modo protegido"]

    SERVICES --> API["Cliente API"]
    SERVICES --> SESSION["Sesiones y tokens"]
    SERVICES --> SYNC["Sincronización de reglas"]
    SERVICES --> CACHE["Almacenamiento local"]

    PROTEGIDO --> SYNC
    RESPONSABLE --> API

    SYNC --> API
    SYNC --> CACHE
```

### Pantallas principales

| Área | Funcionalidad |
|---|---|
| Registro y acceso | Alta de cuenta y autenticación |
| Modo responsable | Panel de administración |
| Dispositivos | Consulta, vinculación y desvinculación |
| Listas personalizadas | Administración de reglas |
| Historial | Consulta de eventos |
| Notificaciones | Consulta y lectura de alertas |
| Modo protegido | Estado del vínculo y reglas sincronizadas |
| Simulador | Evaluación de dominios dentro de la demo |

### Servicios identificados

**`api.ts`**

Centraliza las solicitudes HTTP hacia el backend, la autenticación y los contratos de datos utilizados por la interfaz.

**`deviceSession`**

Administra la sesión correspondiente al dispositivo protegido.

**`tokenStorage`**

Gestiona el almacenamiento de credenciales del responsable.

**`rulesSync.ts`**

Se encarga de consultar, almacenar y actualizar las reglas oficiales y personalizadas.

También contempla la conservación de reglas previamente descargadas cuando no es posible obtener una actualización.

### Almacenamiento de reglas

El frontend utiliza AsyncStorage para conservar información sincronizada.

La implementación reciente contempla estructuras de reglas con valor y acción asociada.

```json
{
  "value": "ejemplo.com",
  "action": "block"
}
```

El cliente también contempla compatibilidad con respuestas anteriores que contenían únicamente cadenas de texto.

> [!NOTE]
> La existencia del nuevo formato en el repositorio frontend no equivale por sí sola a una validación integral de todos los flujos.
>
> La compatibilidad de sincronización, evaluación y clasificación de eventos debe comprobarse contra el backend efectivamente desplegado.

---

## ⚙️ Organización del backend

El backend utiliza Node.js, Express y PostgreSQL.

Su organización separa rutas, controladores, servicios, middlewares y acceso a datos.

### Arquitectura por capas

```mermaid
flowchart TB
    CLIENT["Cliente web / móvil"]

    CLIENT --> ROUTES["Routes"]
    ROUTES --> MW["Middlewares"]
    MW --> CTRL["Controllers"]
    CTRL --> SRV["Services"]
    SRV --> DB["Configuración de acceso a datos"]
    DB --> PG[("PostgreSQL")]

    SRV --> NOTIF["Servicio de notificaciones"]
```

### Responsabilidad de cada capa

| Capa | Función |
|---|---|
| Routes | Define los endpoints disponibles |
| Middlewares | Valida autenticación, credenciales y requisitos de acceso |
| Controllers | Recibe solicitudes y construye respuestas HTTP |
| Services | Implementa operaciones y reglas de negocio |
| Config | Administra la conexión con PostgreSQL |
| Notifications | Encapsula el proveedor de notificaciones |
| Utils | Contiene funciones auxiliares y tareas programadas |

### Módulos funcionales

| Módulo | Responsabilidad |
|---|---|
| `auth` | Registro, login, renovación y cierre de sesión |
| `pairing` | Generación y consumo del PIN |
| `devices` | Consulta de dispositivos y desvinculación |
| `sync` | Entrega de listas y metadatos de sincronización |
| `events` | Registro de eventos, historial y alertas |

### Flujo de una petición

```mermaid
sequenceDiagram
    participant C as Cliente
    participant R as Route
    participant M as Middleware
    participant CT as Controller
    participant S as Service
    participant DB as PostgreSQL

    C->>R: Solicitud HTTP
    R->>M: Validación
    M->>CT: Solicitud autorizada
    CT->>S: Ejecutar operación
    S->>DB: Consulta o actualización
    DB-->>S: Resultado
    S-->>CT: Resultado de negocio
    CT-->>C: Respuesta JSON
```

El backend del repositorio principal tiene configurado un middleware de API Key de aplicación global, además de los mecanismos de autenticación propios de cada operación.

Su utilización efectiva depende de la configuración de entorno y de las credenciales enviadas por los clientes.

### Rutas principales

Los módulos se montan desde el punto de entrada de Express.

| Prefijo | Función |
|---|---|
| `/auth` | Autenticación del responsable |
| `/pairing` | Vinculación |
| `/devices` | Gestión de dispositivos |
| `/sync` | Sincronización |
| `/events` | Eventos y alertas |

> [!NOTE]
> Las rutas deben interpretarse junto con el middleware y el método HTTP correspondiente. No todos los endpoints utilizan el mismo tipo de credencial.

---

## 🗄️ Modelo de datos

La persistencia se implementa mediante PostgreSQL.

A nivel funcional, el sistema necesita representar responsables, dispositivos, códigos de vinculación, reglas, eventos y alertas.

### Entidades principales identificadas

| Entidad | Propósito |
|---|---|
| `users` | Información de responsables |
| `devices` | Dispositivos asociados y sus estados |
| `pairing_codes` | Códigos temporales de vinculación |
| `system_blocklist` | Reglas generales |
| `custom_blocklist` | Reglas personalizadas |
| `events` | Eventos reportados |
| Alertas | Registros de alertas asociados a eventos |

### Relaciones funcionales

```mermaid
flowchart TD
    USERS["Responsables"]
    DEVICES["Dispositivos"]
    PAIRING["Códigos de vinculación"]
    CUSTOM["Reglas personalizadas"]
    SYSTEM["Reglas oficiales"]
    EVENTS["Eventos"]
    ALERTS["Alertas"]

    USERS -->|"Administra"| DEVICES
    USERS -->|"Genera"| PAIRING
    USERS -->|"Configura"| CUSTOM

    DEVICES -->|"Reporta"| EVENTS
    EVENTS -->|"Puede generar"| ALERTS

    SYSTEM -->|"Se sincroniza a"| DEVICES
    CUSTOM -->|"Se sincroniza a"| DEVICES
```

Este esquema presenta las relaciones funcionales del sistema.

**No representa todavía un diagrama entidad-relación físico completo**, porque para eso deben incluirse las columnas reales, claves primarias, claves foráneas y restricciones definidas en las migraciones de la base de datos.

### Información relevante de dispositivos

El modelo `devices` contempla información como:

- Identificador del dispositivo.
- Responsable asociado.
- UUID del dispositivo.
- Alias.
- Sistema operativo o modelo.
- Estado de vinculación.
- Estado de protección.
- Credencial de dispositivo.
- Token de notificaciones.
- Última comunicación registrada.

Los estados principales son:

`linked` → `pending` → `unlinked`

### Evolución del modelo

Para la arquitectura Android se propone evaluar:

- Fecha de solicitud de desvinculación.
- Auditoría de revocaciones.
- Última comunicación efectiva.
- Estado del servicio de protección.
- Historial de interrupciones.
- Resultado de notificaciones.
- Identificación de versiones de reglas aplicadas.

Estas ampliaciones no deben confundirse con columnas ya existentes.

---

## 🔄 Flujos de comunicación

### 1. Autenticación del responsable

```mermaid
sequenceDiagram
    participant U as Responsable
    participant F as Frontend
    participant B as Backend
    participant DB as PostgreSQL

    U->>F: Correo y contraseña
    F->>B: Solicitud de login
    B->>DB: Validar usuario
    DB-->>B: Datos de autenticación
    B-->>F: JWT y datos de sesión
    F-->>U: Acceso al panel
```

El JWT identifica al responsable en las operaciones protegidas.

El backend valida la autenticación antes de permitir la administración de dispositivos y reglas.

### 2. Vinculación del dispositivo

```mermaid
sequenceDiagram
    participant R as Responsable
    participant B as Backend
    participant DB as PostgreSQL
    participant P as Dispositivo protegido

    R->>B: Generar PIN con JWT
    B->>DB: Guardar hash y expiración
    B-->>R: PIN de 6 dígitos

    Note over R,P: Vigencia: 10 minutos

    P->>B: Consumir PIN
    B->>DB: Verificar código vigente y disponible

    alt Código válido
        B->>DB: Consumir PIN y registrar vínculo
        B-->>P: Device token
        P->>B: Solicitar reglas
        B-->>P: Listas sincronizadas
    else Código inválido o vencido
        B-->>P: Error de vinculación
    end
```

El PIN es temporal, de un solo uso y exclusivo para la vinculación.

La credencial permanente del dispositivo es independiente de la sesión del responsable.

### 3. Sincronización de reglas

```mermaid
sequenceDiagram
    participant P as Dispositivo protegido
    participant B as Backend
    participant DB as PostgreSQL

    P->>B: Versión y checksum local
    B->>DB: Consultar estado de reglas

    alt Sin cambios
        B-->>P: UP_TO_DATE
        P->>P: Conservar caché
    else Reglas modificadas
        B-->>P: RESET + reglas + metadatos
        P->>P: Actualizar caché local
    end
```

La sincronización busca evitar descargas innecesarias y conservar una copia local de las reglas.

### 4. Registro de eventos

```mermaid
sequenceDiagram
    participant P as Dispositivo protegido
    participant B as Backend
    participant DB as PostgreSQL
    participant R as Responsable

    P->>B: Reportar evento autenticado
    B->>DB: Validar y registrar evento
    B->>DB: Crear alerta cuando corresponda

    R->>B: Consultar historial y alertas
    B->>DB: Recuperar información
    DB-->>B: Resultados
    B-->>R: Historial y alertas
```

La notificación push es un mecanismo adicional y no sustituye la persistencia de los eventos.

### 5. Desvinculación

```mermaid
sequenceDiagram
    participant R as Responsable
    participant B as Backend
    participant P as Dispositivo protegido

    R->>B: Solicitar baja con JWT
    B->>B: Validar titularidad
    B->>B: linked → pending
    B-->>R: Solicitud pendiente

    P->>B: Consultar estado
    B-->>P: pending

    P->>B: Confirmar baja técnica
    B->>B: Revocar device token
    B->>B: pending → unlinked
    B-->>P: Baja confirmada
```

En el MVP web, la confirmación técnica se realiza desde una acción del protegido.

Para Android se propone que el cliente ejecute automáticamente esa confirmación después de verificar la autorización administrativa.

---

## 🔒 Seguridad

La arquitectura distingue entre las credenciales de responsable y de dispositivo.

### Autenticación del responsable

Las operaciones administrativas utilizan JWT.

Se aplica validación antes de permitir la administración de dispositivos, listas o solicitudes de desvinculación.

### Autenticación del protegido

La vinculación genera un `device_token` específico para el dispositivo.

El backend utiliza esta credencial para identificarlo y verificar su autorización en operaciones protegidas.

### Código temporal

| Control | Implementación |
|---|---|
| Longitud | 6 dígitos |
| Duración | 10 minutos |
| Almacenamiento | Hash bcrypt |
| Consumo | Único |
| Permisos administrativos | No concede |

### Revocación

El backend permite revocar la credencial del dispositivo al completar una desvinculación.

También valida el estado correspondiente antes de aceptar determinadas operaciones.

### Gestión de credenciales

El frontend utiliza mecanismos de almacenamiento local adecuados al entorno de demostración.

La futura aplicación Android deberá evaluar almacenamiento seguro específico para credenciales sensibles.

> [!WARNING]
> Las claves de la API, contraseñas, secretos JWT, cadenas privadas de conexión y tokens reales no deben incluirse en GitHub.
>
> Los archivos de configuración deben documentarse mediante variables de ejemplo, sin credenciales de producción.

---

## 🚀 Despliegue e infraestructura

### Entorno actual

```mermaid
flowchart LR
    U["Usuario"] --> V["Vercel"]
    V -->|"API HTTPS"| R["Render"]
    R -->|"Conexión PostgreSQL"| S[("Supabase")]
```

### Frontend

El sitio web se publica en Vercel.

El cliente utiliza una variable de entorno para identificar la URL de la API.

El frontend puede enviar la API Key configurada para las solicitudes que la requieran.

### Backend

La API se ejecuta en Render.

El servidor Express utiliza variables de entorno para la conexión con la base de datos, la autenticación y otras configuraciones.

### Base de datos

Supabase proporciona el servicio PostgreSQL utilizado por el backend.

La conexión se realiza mediante la configuración del servidor.

### Notificaciones

El backend dispone de una abstracción con proveedores `MOCK` y `EXPO`.

El proveedor activo depende de `NOTIFICATION_PROVIDER`.

- `MOCK`: registra envíos simulados.
- `EXPO`: intenta enviar notificaciones mediante Expo Push Service.

**El valor efectivo de esta variable en Render y la recepción real de push requieren verificación adicional.**

### Aspectos operativos por validar

- Configuración de variables entre entornos.
- Restricciones de origen y CORS.
- API Key utilizada por los clientes.
- Compatibilidad entre frontend desplegado y backend.
- Disponibilidad de Supabase.
- Ejecución de tareas programadas.
- Entrega real de notificaciones móviles.

---

## 🤖 Arquitectura Android objetivo

La arquitectura propuesta conserva los componentes centrales del backend y reemplaza el simulador web del protegido por mecanismos de protección nativos.

### Visión general

```mermaid
flowchart TB
    subgraph RESPONSABLE["Aplicación del responsable"]
        RA["Interfaz React Native"]
        RN["Centro de alertas"]
    end

    subgraph ANDROID["Dispositivo Android protegido"]
        UI["Interfaz React Native"]
        NATIVE["Módulo nativo Kotlin / Java"]
        VPN["VpnService"]
        LOCAL["Reglas locales"]
        MON["Monitor de protección"]
    end

    subgraph SERVIDOR["Servicios backend"]
        API["Node.js / Express"]
        AUTH["Autenticación"]
        SYNC["Sincronización"]
        EVENTS["Eventos y alertas"]
    end

    DB[("Supabase PostgreSQL")]
    PUSH["Servicio push: Expo / FCM"]

    RA --> API
    RN --> API

    UI --> NATIVE
    NATIVE --> VPN
    NATIVE --> LOCAL
    NATIVE --> MON

    UI --> API
    NATIVE --> API

    API --> AUTH
    API --> SYNC
    API --> EVENTS

    AUTH --> DB
    SYNC --> DB
    EVENTS --> DB

    EVENTS --> PUSH
    PUSH -.->|"Aviso"| RN
```

> [!NOTE]
> Este diagrama representa una arquitectura objetivo. El módulo nativo, el servicio de filtrado, el monitoreo y la entrega real de push todavía requieren implementación y validación.

### Cliente Android protegido

La futura aplicación protegida deberá contemplar estos componentes:

| Componente | Responsabilidad prevista |
|---|---|
| React Native | Interfaz y vinculación |
| Módulo Kotlin / Java | Comunicación con las API nativas |
| `VpnService` | Evaluación de una estrategia de filtrado real |
| Almacenamiento local | Conservación de las últimas reglas válidas |
| Monitor de estado | Detección de condiciones que afectan la protección |
| Cliente API | Comunicación autenticada con el backend |
| Gestor de baja | Ejecución de desvinculaciones autorizadas |

### Flujo objetivo de filtrado

```mermaid
flowchart TD
    A["Solicitud de navegación"] --> B["Componente de filtrado Android"]
    B --> C["Normalizar dominio"]
    C --> D["Consultar reglas locales"]
    D --> E{"¿Coincide una regla?"}

    E -->|"No"| F["Permitir según política"]
    E -->|"Sí"| G{"Acción configurada"}

    G -->|"block"| H["Aplicar restricción"]
    G -->|"alert"| I["Registrar advertencia"]
    G -->|"log_only"| J["Registrar actividad"]

    H --> K["Generar evento"]
    I --> K
    J --> K

    K --> L["Enviar al backend cuando haya conexión"]
```

El mecanismo exacto para interceptar y clasificar tráfico deberá validarse en Android.

No se presupone que una VPN local pueda observar cualquier contenido de cualquier aplicación.

### Sincronización sin conexión

El cliente deberá conservar las últimas reglas válidas y definir cómo reaccionar cuando no puede contactar al servidor.

```mermaid
flowchart TD
    A["Solicitar actualización"] --> B{"¿Hay conexión?"}
    B -->|"Sí"| C["Consultar backend"]
    B -->|"No"| D["Conservar última lista válida"]

    C --> E{"¿Hay cambios?"}
    E -->|"Sí"| F["Actualizar reglas locales"]
    E -->|"No"| G["Mantener reglas actuales"]

    D --> H["Aplicar política local disponible"]
    F --> H
    G --> H
```

La capacidad real de continuar aplicando restricciones sin conexión depende del componente nativo finalmente seleccionado.

### Desvinculación Android

Se propone automatizar la confirmación técnica de una baja autorizada.

```mermaid
sequenceDiagram
    participant R as Responsable
    participant B as Backend
    participant A as Android protegido

    R->>B: Solicitar desvinculación
    B->>B: Registrar pending

    Note over A,B: Puede existir un período sin conexión

    A->>B: Consultar estado del vínculo
    B-->>A: Desvinculación autorizada

    A->>A: Ejecutar procedimiento de baja
    A->>B: Confirmar operación
    B->>B: Revocar credencial
    B-->>A: unlinked
```

El protocolo deberá contemplar errores de red, confirmaciones repetidas y limpieza de datos locales.

La revocación sin confirmación del dispositivo continúa siendo una decisión pendiente.

### Protección frente a desinstalación

La arquitectura contempla dos alternativas que requieren evaluación.

**Alternativa A: instalación Android convencional**

- Cliente desarrollado con React Native y componentes Kotlin / Java.
- Filtrado mediante mecanismo nativo a definir.
- Supervisión del servicio.
- Registro de última conexión.
- Alertas por interrupciones detectables.

Esta modalidad no garantiza impedir la desinstalación.

**Alternativa B: dispositivo administrado**

- Investigación de `DevicePolicyManager`.
- Evaluación del modo Device Owner.
- Políticas que puedan restringir la desinstalación.
- Aprovisionamiento especial del teléfono.

Este modelo puede proporcionar un mayor nivel de control, pero no se encuentra disponible automáticamente en una APK convencional.

### Notificaciones Android

La arquitectura objetivo deberá distinguir:

**Alertas persistentes**

Registros almacenados en el backend y consultables por el responsable.

**Push al responsable**

Avisos enviados mediante un proveedor real, como Expo Push o Firebase Cloud Messaging.

**Mensajes técnicos al protegido**

Comunicaciones que pueden informar cambios de reglas o solicitudes de desvinculación.

Los mensajes técnicos no deberán ser el único mecanismo de sincronización, ya que su entrega no está garantizada en todas las circunstancias.

---

## ⚖️ Comparación de arquitecturas

| Componente | MVP actual | Android objetivo |
|---|---|---|
| Cliente del responsable | Expo Web | Aplicación móvil |
| Cliente protegido | Expo Web | Aplicación Android |
| Interfaz | React Native | React Native |
| Backend | Node.js / Express | Reutilizable con ajustes |
| Base de datos | Supabase PostgreSQL | Reutilizable |
| Autenticación | JWT + device token | Misma separación de roles |
| Vinculación | PIN de 10 minutos | Mecanismo reutilizable |
| Reglas | Sincronización y caché web | Sincronización y almacenamiento local nativo |
| Navegación | Simulador web | Filtrado real por investigar |
| Eventos | Reportados a backend | Detectados y reportados por el cliente nativo |
| Alertas | Historial y campanita | Historial + avisos móviles |
| Push | Proveedores disponibles, entrega por validar | Proveedor real configurado |
| Desvinculación | Confirmación manual del protegido | Confirmación técnica automática propuesta |
| Funcionamiento sin conexión | Conservación de reglas locales | Protección local y sincronización posterior |
| Antidesinstalación | No disponible | Alternativas Android en evaluación |

### Componentes reutilizables

La evolución hacia Android no requiere necesariamente reemplazar toda la solución.

Los principales componentes reutilizables son:

- Administración de responsables.
- Autenticación.
- Vinculación.
- Gestión de dispositivos.
- Administración de reglas.
- Sincronización.
- Registro de eventos.
- Historial y alertas.
- Persistencia de datos.

### Componentes que requieren desarrollo adicional

- Cliente Android instalable.
- Integración con funciones nativas.
- Filtrado efectivo de navegación.
- Almacenamiento seguro de credenciales.
- Supervisión de protección.
- Desvinculación automática.
- Gestión de conectividad intermitente.
- Recepción real de notificaciones push.
- Evaluación de protección frente a desinstalación.

---

## 📌 Decisiones y limitaciones

### Decisiones ya reflejadas en el MVP

- Backend centralizado con API REST.
- Persistencia en PostgreSQL.
- Credenciales diferenciadas por rol.
- PIN temporal de diez minutos.
- Reglas generales y personalizadas.
- Sincronización con metadatos.
- Gestión de estados de vinculación.
- Registro de eventos y alertas.

### Aspectos pendientes de resolución

| Tema | Estado |
|---|---|
| Revocación con dispositivo desconectado | Pendiente |
| Monitoreo periódico de actividad | Pendiente |
| Protección Android nativa | Pendiente |
| Restricción de desinstalación | En evaluación |
| Configuración real de notificaciones push | Por verificar |
| Confirmación automática de baja | Propuesta |
| Política definitiva de prioridad de reglas | Por validar |
| Comportamiento prolongado sin Internet | Pendiente |

Estos temas se administran en un documento de decisiones independiente.

### Criterio de documentación

Los componentes existentes se describen a partir del código del proyecto.

Las funcionalidades futuras se identifican expresamente como propuestas o decisiones pendientes.

Los diagramas objetivo no acreditan implementación ni pruebas de producción.

---

## 📚 Referencias

### Repositorios

- [Repositorio principal BA Protege+](https://github.com/agustin-alamino97/equipo2-control-parental)
- [Frontend de Pablo](https://github.com/PabloHD2024/BAProtege_Frontend)
- [Backend de Jian](https://github.com/innovalab-protege-mas-backend/protege-mas-backend)

### Documentación funcional

- [Funcionalidades del MVP](FUNCIONALIDADES.md)

### Referencias Android

- [Android VPN](https://developer.android.com/develop/connectivity/vpn)
- [DevicePolicyManager](https://developer.android.com/reference/android/app/admin/DevicePolicyManager)
- [WorkManager](https://developer.android.com/topic/libraries/architecture/workmanager)

---

**BA Protege+ · Innova Lab · Equipo 2 · 2026**

*Arquitectura implementada del MVP y propuesta de evolución hacia una aplicación Android nativa.*
