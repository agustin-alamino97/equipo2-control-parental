
# 🛡️ BA Protege+

### Documentación funcional y alcance del MVP

**Innova Lab · Equipo 2 · 2026**

BA Protege+ es una solución de control parental orientada a prevenir el acceso de niños, niñas y adolescentes a plataformas de apuestas y juegos de azar en línea.

El proyecto permite que un adulto responsable administre dispositivos protegidos, configure reglas de protección y consulte eventos y alertas desde una misma plataforma.

La solución integra una aplicación desarrollada con React Native y Expo, servicios backend en Node.js y Express, y persistencia de datos mediante Supabase.

---

## 📑 Contenido

1. [Visión del producto](#-visión-del-producto)
2. [Alcance del MVP](#-alcance-del-mvp)
3. [Arquitectura funcional](#-arquitectura-funcional)
4. [Autenticación y vinculación](#-autenticación-y-vinculación)
5. [Administración de dispositivos](#-administración-de-dispositivos)
6. [Reglas de protección](#-reglas-de-protección)
7. [Simulador de navegación](#-simulador-de-navegación)
8. [Eventos y notificaciones](#-eventos-y-notificaciones)
9. [Cómo probar la demo](#-cómo-probar-la-demo)
10. [Evolución hacia Android](#-evolución-hacia-android)
11. [Alcance y limitaciones](#-alcance-y-limitaciones)
12. [Referencias técnicas](#-referencias-técnicas)

---

## 🎯 Visión del producto

### Problemática

El acceso de menores de edad a plataformas de apuestas digitales representa un desafío para la prevención y supervisión del uso de dispositivos personales.

BA Protege+ propone una herramienta que combina reglas oficiales de protección con configuraciones personalizadas y mecanismos de seguimiento administrados por un adulto responsable.

### Solución propuesta

La plataforma organiza su funcionamiento alrededor de dos perfiles.

| Perfil | Responsabilidades |
|---|---|
| **Responsable** | Registrar una cuenta, vincular dispositivos, configurar reglas y consultar eventos y alertas. |
| **Dispositivo protegido** | Recibir reglas de protección, mantener su vinculación y registrar eventos mediante el backend. |

La administración se centraliza en el backend, mientras que la evaluación de las reglas puede realizarse desde el cliente protegido.

---

## ✅ Alcance del MVP

El MVP permite demostrar la integración entre los principales componentes del sistema.

| Módulo | Estado | Implementación |
|---|---|---|
| Registro e inicio de sesión | ✅ Implementado | Frontend + backend |
| Autenticación JWT | ✅ Implementado | Backend |
| Vinculación mediante PIN | ✅ Implementado | PIN temporal de 10 minutos |
| Gestión de dispositivos | ✅ Implementado | Backend + frontend |
| Estados de desvinculación | ✅ Implementado | `linked`, `pending`, `unlinked` |
| Reglas generales | ✅ Implementado | `system_blocklist` |
| Reglas personalizadas | ✅ Implementado | `custom_blocklist` |
| Sincronización de reglas | ✅ Implementado | API + almacenamiento local |
| Simulador de navegación | ✅ Implementado | Simulación web |
| Registro de eventos | ✅ Implementado | Backend + base de datos |
| Historial y alertas | ✅ Implementado | Consultas al backend |
| Campanita de notificaciones | ✅ Desarrollado | Frontend; requiere validación integrada |
| Acciones individuales de reglas | 🔄 En integración | `block`, `alert`, `log_only` |
| Notificaciones push reales | 🔄 Por validar | Proveedores implementados |
| Filtrado nativo Android | 📋 Futuro | Requiere desarrollo nativo |
| Protección antidesinstalación | 📋 En evaluación | Depende del modelo Android |

> [!IMPORTANT]
> El MVP utiliza servicios backend reales para autenticación, vinculación, reglas, eventos y alertas.
>
> La simulación corresponde específicamente a la navegación y a la representación visual del bloqueo. La versión web no intercepta tráfico real del dispositivo.

---

## 🏗️ Arquitectura funcional

### Tecnologías utilizadas

| Componente | Tecnología |
|---|---|
| Aplicación | React Native + Expo |
| Lenguaje frontend | TypeScript |
| API REST | Node.js + Express |
| Base de datos | PostgreSQL / Supabase |
| Autenticación | JWT y credenciales de dispositivo |
| Despliegue frontend | Vercel |
| Despliegue backend | Render |
| Control de versiones | Git + GitHub |

### Comunicación entre componentes

```mermaid
flowchart TD
    A["Responsable"] --> B["Frontend React Native / Expo"]
    C["Dispositivo protegido"] --> B

    B -->|"HTTPS / API REST"| D["Backend Node.js / Express"]

    D --> E[("Supabase / PostgreSQL")]

    D --> F["Autenticación y dispositivos"]
    D --> G["Reglas y sincronización"]
    D --> H["Eventos y alertas"]

    G --> E
    H --> E
```

El frontend gestiona la interacción con los usuarios.

El backend concentra las operaciones de autenticación, asociación de dispositivos, validaciones, administración de reglas y persistencia de eventos.

En la demostración web, ambos perfiles se representan desde sesiones independientes.

---

## 🔐 Autenticación y vinculación

### Inicio de sesión del responsable

La plataforma permite registrar una cuenta e iniciar sesión mediante correo electrónico y contraseña.

El backend valida las credenciales y utiliza JWT para autenticar las solicitudes del responsable.

El dispositivo protegido utiliza un mecanismo independiente de autenticación mediante una credencial específica.

### Vinculación mediante código temporal

El proceso comienza cuando el responsable solicita un código de vinculación.

**Especificaciones del PIN:**

| Propiedad | Valor |
|---|---|
| Formato | Numérico |
| Longitud | 6 dígitos |
| Vigencia | **10 minutos** |
| Uso | Único |
| Generación | Responsable autenticado |
| Almacenamiento | Hash mediante bcrypt |
| Finalidad | Vincular un dispositivo |

### Flujo de vinculación

```mermaid
sequenceDiagram
    participant R as Responsable
    participant B as Backend
    participant P as Dispositivo protegido

    R->>B: Solicitar código de vinculación
    B-->>R: PIN de 6 dígitos (10 minutos)

    R->>P: Proporcionar PIN
    P->>B: Validar y consumir código

    alt Código válido
        B->>B: Registrar vínculo y consumir PIN
        B-->>P: Device token
        P->>B: Sincronizar reglas
        B-->>P: Reglas correspondientes
    else Código inválido, usado o vencido
        B-->>P: Error de vinculación
    end
```

### Seguridad del código

El PIN no es una contraseña de administración.

> [!IMPORTANT]
> El código de vinculación sirve exclusivamente para asociar un dispositivo con una cuenta responsable.
>
> **No permite desvincular dispositivos, iniciar sesión como responsable, modificar reglas ni acceder a otras cuentas.**

Una vez completada la vinculación, el código queda consumido.

El sistema distingue dos tipos de credenciales:

- **JWT:** utilizado por el responsable autenticado.
- **Device token:** utilizado por el dispositivo protegido para operaciones autorizadas.

<details>
<summary><strong>Detalles técnicos del proceso</strong></summary>

La generación del código se realiza desde el backend utilizando una sesión autenticada del responsable.

El código se almacena mediante un hash bcrypt y se registra con una fecha de expiración.

Durante el consumo, el backend comprueba que el PIN corresponda a un registro válido, no utilizado y no vencido.

Una operación válida establece la asociación entre el dispositivo y el responsable.

El código se marca como utilizado y se emite una nueva credencial revocable para el dispositivo.

**Endpoints principales:**

- `POST /pairing/generate`
- `POST /pairing/consume`

</details>

---

## 📱 Administración de dispositivos

El responsable dispone de una interfaz para consultar los dispositivos asociados a su cuenta.

La plataforma permite identificar cada dispositivo, visualizar su estado de vinculación y solicitar la desvinculación cuando corresponda.

### Estados disponibles

| Estado | Descripción |
|---|---|
| `linked` | El dispositivo está vinculado a un responsable. |
| `pending` | Se solicitó la desvinculación y se espera la confirmación técnica. |
| `unlinked` | La desvinculación fue completada y la credencial fue revocada. |

La interfaz del responsable ya contempla la visualización de dispositivos con estado **«Desvinculación pendiente»**.

### Proceso de desvinculación

La desvinculación se organiza en dos etapas para separar la autorización administrativa del procedimiento técnico.

```mermaid
sequenceDiagram
    participant R as Responsable
    participant B as Backend
    participant P as Dispositivo protegido

    R->>B: Solicitar desvinculación con JWT
    B->>B: Verificar titularidad
    B->>B: Estado linked → pending
    B-->>R: Desvinculación pendiente

    P->>B: Consultar estado del vínculo
    B-->>P: Estado pending

    P->>B: Confirmar desvinculación
    B->>B: Revocar credencial
    B->>B: Estado pending → unlinked
    B-->>P: Desvinculación confirmada
```

### Primera etapa: responsable

La solicitud se realiza desde una sesión autenticada.

El backend comprueba que el dispositivo pertenece al responsable antes de modificar su estado a `pending`.

### Segunda etapa: dispositivo protegido

En la demostración web, el dispositivo protegido muestra una opción para confirmar la desvinculación.

Al confirmar, el backend:

- Modifica el estado a `unlinked`.
- Desactiva `protection_status`.
- Revoca `device_token`.
- Elimina el `push_token` asociado.

El frontend debe actualizar el estado local y eliminar la información correspondiente al vínculo.

> [!NOTE]
> La confirmación técnica desde el dispositivo protegido no equivale a una autorización administrativa del menor.
>
> La solicitud de desvinculación solamente puede iniciarla el responsable autenticado.

### Casos excepcionales

Actualmente, el backend contempla el estado `pending`, pero todavía requiere definir cómo resolver solicitudes que nunca reciben confirmación.

Entre los escenarios pendientes se encuentran:

- Dispositivo apagado durante varios días.
- Dispositivo sin conexión.
- Aplicación desinstalada.
- Solicitud de desvinculación que permanece pendiente indefinidamente.

Para Android se propone investigar la confirmación técnica automática cuando el dispositivo detecte una solicitud autorizada.

También deberá definirse un mecanismo seguro de revocación administrativa cuando el dispositivo no pueda confirmar la operación.

<details>
<summary><strong>Endpoints y consideraciones técnicas</strong></summary>

**Operaciones principales:**

- `GET /devices`
- `POST /devices/:deviceId/unlink`
- `POST /devices/confirm-unlink`

La solicitud administrativa requiere autenticación del responsable.

La confirmación requiere una credencial válida del dispositivo protegido y que el dispositivo se encuentre en estado `pending`.

El backend todavía debe incorporar o definir:

- Fecha específica de solicitud de desvinculación.
- Resolución de solicitudes pendientes prolongadas.
- Procedimiento de revocación sin confirmación local.
- Registro de auditoría correspondiente a casos excepcionales.

</details>

---

## 🛡️ Reglas de protección

BA Protege+ administra dos conjuntos de reglas.

### Lista oficial del sistema

La tabla `system_blocklist` contiene las reglas generales administradas centralmente.

Puede incluir diferentes tipos:

| Tipo | Descripción |
|---|---|
| `domain` | Dominio web |
| `keyword` | Palabra clave |
| `regex` | Expresión regular |

Esta lista constituye la base de protección del sistema.

### Lista personalizada

La tabla `custom_blocklist` contiene las reglas adicionales configuradas por el responsable.

Permite:

- Agregar dominios.
- Agregar palabras clave.
- Consultar reglas.
- Modificar reglas.
- Eliminar reglas.
- Sincronizar las configuraciones con los dispositivos vinculados.

Las reglas personalizadas deben aplicarse únicamente a los dispositivos de la familia correspondiente.

### Sincronización

La sincronización permite actualizar las reglas de un dispositivo sin volver a descargar necesariamente todas las listas.

```mermaid
flowchart TD
    A["Dispositivo protegido"] --> B["Solicita sincronización"]
    B --> C{"¿Reglas actualizadas?"}

    C -->|"Sí"| D["UP_TO_DATE"]
    C -->|"No"| E["RESET"]

    D --> F["Conservar reglas locales"]
    E --> G["Descargar y almacenar reglas"]

    F --> H["Continuar evaluación"]
    G --> H
```

El sistema utiliza metadatos de actualización y checksums para comparar el estado local con la información disponible en el backend.

Ante determinados problemas de conectividad, el cliente conserva la última lista válida almacenada.

### Acciones asociadas a reglas

La arquitectura contempla tres acciones:

| Acción | Comportamiento |
|---|---|
| `block` | Bloquear el acceso según el mecanismo disponible. |
| `alert` | Registrar una coincidencia y generar una advertencia. |
| `log_only` | Registrar el evento sin generar alerta ni bloqueo. |

La adaptación del frontend al nuevo formato `{value, action}` se encuentra en proceso de integración.

También se incorporaron validaciones backend para evitar nuevas reglas personalizadas duplicadas respecto de reglas oficiales del mismo tipo y valor.

> [!NOTE]
> Queda pendiente validar la política de prioridad cuando una actualización posterior de LOTBA incorpore una regla que ya estaba configurada en una lista personalizada.

---

## 🌐 Simulador de navegación

El MVP incorpora un simulador de navegación para representar el comportamiento de las reglas sincronizadas.

### Funcionamiento

1. El dispositivo protegido ingresa un dominio.
2. El frontend normaliza el valor.
3. Se evalúa la coincidencia con las reglas locales.
4. Se muestra el resultado de la evaluación.
5. Puede registrarse el evento mediante el backend.
6. El responsable puede consultar los eventos registrados.

### Resultados previstos según la acción

| Resultado | Comportamiento visual |
|---|---|
| `block` | Sitio bloqueado |
| `alert` | Advertencia sin bloqueo |
| `log_only` | Evento registrado sin bloqueo |
| Sin coincidencia | Sitio no restringido |

La diferenciación completa de estas acciones está sujeta a la integración del formato actualizado de sincronización.

> [!WARNING]
> El simulador no intercepta la navegación real del navegador ni bloquea aplicaciones externas.
>
> Su finalidad es demostrar la evaluación de reglas y la comunicación con los servicios backend.

---

## 🔔 Eventos y notificaciones

### Registro de eventos

El backend recibe y almacena los eventos reportados por los dispositivos autenticados.

Cada evento puede contener:

- Dispositivo de origen.
- Tipo de evento.
- Valor evaluado.
- Categoría o acción correspondiente.
- Fecha de registro.
- Información sobre la generación de alertas.

Esto permite mantener un historial asociado al responsable y sus dispositivos.

### Historial de actividad

El responsable puede consultar eventos registrados y revisar la actividad correspondiente.

La información se obtiene desde el backend y la base de datos.

### Centro de notificaciones

El frontend incorpora una campanita en el modo responsable.

Permite consultar alertas, identificar las no leídas, revisar su severidad y marcarlas como leídas.

La implementación contempla actualizaciones periódicas mientras la aplicación se encuentra activa.

### Notificaciones internas y push

Las alertas internas y las notificaciones push son mecanismos diferentes.

| Mecanismo | Función |
|---|---|
| Alertas en backend | Persistir información de incidentes. |
| Campanita | Consultar alertas desde el frontend. |
| Notificaciones push | Intentar avisar al responsable mediante el sistema operativo. |
| Push técnico | Comunicar cambios o solicitudes al dispositivo protegido. |

### Estado de los proveedores push

El backend dispone de dos proveedores:

- `MOCK`: simula el envío y registra información en los logs.
- `EXPO`: utiliza Expo Push Service para intentar enviar notificaciones reales.

La configuración se controla mediante `NOTIFICATION_PROVIDER`.

Si no se define la variable, se utiliza `MOCK` por defecto.

**La configuración efectiva de Render y la recepción de notificaciones en dispositivos físicos requieren validación.**

El centro de notificaciones interno puede consultar alertas almacenadas aunque no se haya entregado una notificación push.

---

## 🧪 Cómo probar la demo

### Entorno de demostración

La aplicación web permite representar ambos perfiles utilizando navegadores o perfiles independientes.

**Aplicación:**

https://ba-protege-frontend.vercel.app/

### Preparación

Se recomienda utilizar:

- Navegador A: responsable.
- Navegador B: dispositivo protegido.

Es importante utilizar sesiones independientes para evitar que las credenciales o el almacenamiento local de un perfil interfieran con el otro.

### Recorrido sugerido

**1. Responsable**

Iniciar sesión o registrar una cuenta y acceder a la administración de dispositivos.

**2. Vinculación**

Generar un código temporal de seis dígitos.

**3. Dispositivo protegido**

Abrir el segundo navegador e ingresar el código antes de que transcurran diez minutos.

**4. Sincronización**

Verificar la recepción de las reglas generales y personalizadas.

**5. Simulación**

Ingresar un dominio desde el simulador de navegación y comprobar el resultado.

**6. Eventos**

Revisar el registro del evento y su disponibilidad en el historial del responsable.

**7. Desvinculación**

Solicitar la baja desde el responsable, comprobar el estado `pending` y completar la confirmación desde el protegido.

> [!TIP]
> Para evaluar correctamente el funcionamiento, se recomienda utilizar el documento de acceso a la demo y las credenciales de prueba proporcionadas por los canales autorizados.
>
> No se deben publicar contraseñas, tokens reales ni secretos en el repositorio.

---

## 🤖 Evolución hacia Android

La siguiente etapa de desarrollo contempla incorporar mecanismos nativos para pasar de una simulación web a un sistema de protección efectivo.

### Componentes a investigar

| Componente | Objetivo |
|---|---|
| Kotlin / Java | Implementar funcionalidades nativas Android. |
| `VpnService` | Evaluar el filtrado real de navegación. |
| `WorkManager` | Coordinar determinadas tareas periódicas. |
| Firebase Cloud Messaging / Expo Push | Gestionar notificaciones móviles. |
| `DevicePolicyManager` | Investigar capacidades de administración avanzada. |

### Filtrado nativo

Se propone investigar una VPN local mediante `VpnService`.

Este mecanismo requiere desarrollo, pruebas de rendimiento, gestión de permisos y validación en dispositivos Android reales.

### Protección frente a desinstalación

La prevención de desinstalaciones constituye una decisión técnica pendiente.

**Alternativa 1: aplicación Android convencional**

Una aplicación con componentes Kotlin o Java puede implementar filtrado, supervisión y detección de determinadas interrupciones.

No puede garantizar por sí sola que el usuario no la desinstale.

**Alternativa 2: dispositivo administrado**

Android ofrece capacidades mediante `DevicePolicyManager` que, con privilegios adecuados, permiten restringir la desinstalación de aplicaciones.

Una alternativa es utilizar el modelo Device Owner y políticas como `setUninstallBlocked()`.

Este mecanismo requiere un proceso de aprovisionamiento especial y no se activa automáticamente al instalar una APK convencional.

**Decisión pendiente:**

Determinar si BA Protege+ deberá instalarse en cualquier teléfono familiar o si podrá requerir una configuración especial como dispositivo administrado.

### Supervisión de conectividad

Se propone implementar mecanismos para registrar el último contacto del dispositivo con el backend.

Si no existe comunicación durante un período definido, el responsable podría recibir una advertencia.

La falta de contacto no debe interpretarse automáticamente como una desinstalación, ya que también puede deberse a:

- Dispositivo apagado.
- Falta de Internet.
- Batería agotada.
- Restricciones del sistema operativo.
- Interrupciones temporales del servicio.

### Desvinculación automática

Para Android se propone que la baja técnica pueda ejecutarse automáticamente después de verificar que el backend recibió una solicitud autorizada del responsable.

También deberá implementarse un procedimiento seguro para solicitudes pendientes que nunca reciben confirmación.

### Notificaciones nativas

La futura aplicación deberá contemplar:

- Recepción de avisos en el dispositivo del responsable.
- Gestión de tokens de notificación.
- Control de permisos.
- Tratamiento de errores de entrega.
- Persistencia independiente de las alertas en backend.
- Mensajes técnicos de sincronización y desvinculación.

Los mensajes push no deben constituir el único mecanismo para comunicar cambios importantes al dispositivo protegido.

---

## ⚠️ Alcance y limitaciones

Para interpretar el MVP correctamente, se distinguen tres situaciones.

### Implementado

- Autenticación del responsable.
- Vinculación mediante PIN.
- Gestión de dispositivos.
- Estados de desvinculación.
- Administración de reglas.
- Sincronización de información.
- Simulación de evaluación de dominios.
- Registro y consulta de eventos.
- Historial y alertas internas.

### En integración o validación

- Acciones individuales de reglas en frontend.
- Consistencia entre clasificación local y backend.
- Política de prioridad entre listas oficiales y personalizadas.
- Validación de notificaciones push en dispositivos reales.
- Integración de cambios recientes en el repositorio central.

### Fuera del alcance actual

- Bloqueo real de navegación Android.
- Filtrado automático de tráfico de aplicaciones externas.
- Detección automática de todas las aplicaciones utilizadas.
- Prevención nativa de desinstalación.
- Protección permanente ante cambios de permisos.
- Supervisión integral de dispositivos desconectados.
- Resolución administrativa de bajas que nunca se confirman.

> [!IMPORTANT]
> BA Protege+ cuenta con servicios backend que permiten demostrar la lógica de autenticación, vinculación, administración de reglas, eventos y alertas.
>
> La evolución hacia Android requiere desarrollar los mecanismos nativos de protección y validar sus permisos, restricciones y comportamiento real.

---

## 📚 Referencias técnicas

### Código del proyecto

- [Repositorio principal del equipo](https://github.com/agustin-alamino97/equipo2-control-parental)
- [Frontend de integración](https://github.com/PabloHD2024/BAProtege_Frontend)
- [Backend de integración](https://github.com/innovalab-protege-mas-backend/protege-mas-backend)

### Documentación de Android

- [Android VPN](https://developer.android.com/develop/connectivity/vpn)
- [DevicePolicyManager](https://developer.android.com/reference/android/app/admin/DevicePolicyManager)
- [Android WorkManager](https://developer.android.com/topic/libraries/architecture/workmanager)

### Documentación del proyecto

Las decisiones técnicas pendientes, alternativas de arquitectura y acuerdos de equipo se mantienen en un documento independiente de trabajo.

---

**BA Protege+ · Innova Lab · Equipo 2 · 2026**

*Documentación correspondiente al alcance funcional del MVP y sus líneas de evolución técnica.*
