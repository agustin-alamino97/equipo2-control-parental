<div align="center">

# 🛡️ BA Protege+

### Tecnología para una navegación digital más segura

**Plataforma de control parental orientada a la prevención del acceso de menores a sitios de apuestas en línea.**

**Innova Lab · Equipo 2 · 2026**

[Demo web](https://ba-protege-frontend.vercel.app/) · [Funcionalidades](docs/FUNCIONALIDADES.md) · [Arquitectura](docs/ARQUITECTURA.md) · [Código fuente](#-estructura-del-repositorio)

</div>

---

## 🌐 Sobre el proyecto

**BA Protege+** es una solución tecnológica desarrollada en el marco de **Innova Lab**, a partir de una problemática vinculada con la exposición de niños, niñas y adolescentes a plataformas de apuestas y juegos de azar en Internet.

El sistema propone un entorno de protección administrado por un adulto responsable, que puede vincular dispositivos, definir restricciones adicionales y consultar eventos relacionados con la navegación.

La solución combina una lista general de protección vinculada a los requerimientos de la Lotería de la Ciudad de Buenos Aires (LOTBA), reglas personalizadas y servicios de monitoreo.

### ¿Qué buscamos resolver?

El acceso a sitios de apuestas desde dispositivos personales puede producirse sin que los responsables cuenten con herramientas suficientes para prevenirlo o identificar situaciones relevantes.

BA Protege+ busca ofrecer una solución centralizada y extensible, con especial atención a la administración responsable, la seguridad de los vínculos y la evolución hacia mecanismos de protección nativos.

---

## ✨ Funcionalidades principales

| Funcionalidad | Descripción |
|---|---|
| 🔐 Autenticación | Registro e inicio de sesión de responsables |
| 📲 Vinculación | Asociación de dispositivos mediante PIN temporal de 10 minutos |
| 👨‍👩‍👧 Gestión de dispositivos | Consulta y administración de dispositivos protegidos |
| 🛡️ Reglas de protección | Listas generales y restricciones personalizadas |
| 🔄 Sincronización | Actualización de reglas con metadatos de versión y checksum |
| 🌐 Simulación de navegación | Evaluación de dominios en el entorno web |
| 📊 Historial | Registro y consulta de eventos |
| 🔔 Alertas | Centro de notificaciones y alertas persistidas |
| 🔓 Desvinculación | Solicitud del responsable y confirmación técnica del dispositivo |

[Consultar la documentación funcional](docs/FUNCIONALIDADES.md).

---

## 🧩 ¿Cómo funciona BA Protege+?

### Responsable

- Registra su cuenta e inicia sesión.
- Vincula dispositivos mediante un código temporal.
- Administra las reglas personalizadas.
- Consulta dispositivos, eventos y alertas.
- Autoriza las solicitudes de desvinculación.

### Dispositivo protegido

- Se vincula mediante el PIN proporcionado por el responsable.
- Obtiene una credencial independiente.
- Sincroniza las reglas correspondientes.
- Evalúa dominios mediante el simulador del MVP.
- Reporta eventos al backend.
- Participa en el proceso técnico de desvinculación.

### Flujo general

```mermaid
flowchart TD
    A["Responsable"] --> B["Vinculación mediante PIN"]
    B --> C["Dispositivo protegido"]
    C --> D["Sincronización de reglas"]
    D --> E["Evaluación de dominios"]
    E --> F["Registro de eventos"]
    F --> G["Historial y alertas"]
    G --> A
```

---

## 🏗️ Arquitectura tecnológica

El MVP utiliza una arquitectura cliente-servidor con responsabilidades separadas entre interfaz, API y base de datos.

| Capa | Tecnologías |
|---|---|
| Frontend | React Native, Expo, TypeScript |
| Backend | Node.js, Express |
| Base de datos | PostgreSQL, Supabase |
| Autenticación | JWT y credenciales de dispositivo |
| Frontend web | Vercel |
| API | Render |
| Versionado | Git y GitHub |

### Arquitectura del MVP

```mermaid
flowchart LR
    A["Frontend Expo Web"] -->|"API REST / HTTPS"| B["Backend Express"]
    B --> C[("Supabase PostgreSQL")]
```

La interfaz web permite representar al responsable y al dispositivo protegido mediante sesiones independientes.

El backend administra la autenticación, la vinculación, las reglas, la sincronización y los eventos. La persistencia se realiza mediante PostgreSQL.

> [!IMPORTANT]
> La demostración web utiliza servicios backend reales. El bloqueo de navegación se representa mediante un simulador dentro de la aplicación. La interceptación de tráfico real de Android queda para una etapa futura.

### Evolución hacia Android

El proyecto contempla una arquitectura futura con componentes nativos que permitan:

- Filtrar la navegación.
- Sincronizar reglas locales.
- Supervisar la conectividad.
- Gestionar permisos.
- Enviar notificaciones móviles.
- Automatizar la desvinculación autorizada.
- Evaluar mecanismos de protección frente a desinstalación.

La viabilidad de cada componente requiere desarrollo y validación en dispositivos físicos.

[Consultar la arquitectura actual y la propuesta para Android](docs/ARQUITECTURA.md).

---

## 📁 Estructura del repositorio

```text
equipo2-control-parental/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── data/
│   │   ├── navigation/
│   │   ├── screens/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── .env_example
│   ├── package.json
│   └── ...
│
├── docs/
│   ├── FUNCIONALIDADES.md
│   ├── ARQUITECTURA.md
│   ├── UX-UI/
│   ├── QA/
│   └── Data/
│
└── README.md
```

La carpeta `docs/` concentra la documentación funcional y técnica.

---

## 🚀 Ejecución local

### Requisitos

- Node.js y npm.
- Acceso a un entorno PostgreSQL compatible.
- Variables de entorno necesarias para el backend.
- Dependencias de Expo para ejecutar el frontend.

### 1. Clonar el repositorio

```bash
git clone https://github.com/agustin-alamino97/equipo2-control-parental.git
cd equipo2-control-parental
```

### 2. Configurar el backend

```bash
cd backend
npm install
```

Crear un archivo `.env` a partir de `.env_example`.

| Variable | Descripción |
|---|---|
| `PORT` | Puerto de ejecución |
| `DATABASE_URL` | Conexión a PostgreSQL |
| `JWT_SECRET` | Secreto de autenticación |
| `API_VALIDATOR_TYPE` | Estrategia de validación de API Key |
| `API_KEY` | Clave de API |
| `HMAC_SECRET` | Secreto para estrategia HMAC, si corresponde |
| `NOTIFICATION_PROVIDER` | Proveedor de notificaciones |
| `ALLOWED_ORIGINS` | Orígenes habilitados por CORS |

Para iniciar la API, ejecutar:

```bash
npm start
```

> [!CAUTION]
> Mantener los archivos `.env`, las claves privadas, los tokens reales y las credenciales de Supabase fuera del repositorio.

### 3. Configurar el frontend

Abrir otra terminal en la raíz del repositorio y ejecutar:

```bash
cd frontend
npm install
```

| Variable | Descripción |
|---|---|
| `EXPO_PUBLIC_API_URL` | Dirección del backend |
| `EXPO_PUBLIC_API_KEY` | API Key del entorno correspondiente |

Para iniciar Expo en modo web, ejecutar:

```bash
npm run web
```

También se puede iniciar Expo con:

```bash
npm start
```

La ejecución local requiere que las variables del frontend y backend correspondan al mismo entorno y que la API permita el origen utilizado.

> [!NOTE]
> Para usar la base de datos compartida se necesita acceso al entorno PostgreSQL correspondiente.

---

## 🧪 Demostración del MVP

**[Abrir la demo web de BA Protege+](https://ba-protege-frontend.vercel.app/)**

### Recorrido recomendado

1. Abrir el modo responsable e iniciar sesión.
2. Generar un PIN de vinculación.
3. Abrir el modo protegido en otro navegador o perfil para mantener las sesiones independientes.
4. Ingresar el PIN antes de que transcurran diez minutos.
5. Sincronizar las reglas.
6. Probar la evaluación de un dominio.
7. Consultar el evento desde el historial del responsable.
8. Solicitar una desvinculación y comprobar el cambio de estado.

Las credenciales de prueba se distribuyen mediante el documento de acceso correspondiente.

---

## 📌 Estado del proyecto

### Implementado en el MVP

- Autenticación y sesiones.
- Vinculación mediante PIN.
- Gestión de dispositivos.
- Listas oficiales y personalizadas.
- Sincronización de reglas.
- Evaluación simulada de dominios.
- Registro de eventos.
- Historial y alertas.
- Solicitud y confirmación de desvinculación.

### En integración o validación

- Compatibilidad final entre versiones de frontend y backend.
- Acciones individuales de reglas.
- Configuración de notificaciones push reales.
- Resolución de desvinculaciones pendientes sin comunicación.
- Verificación del modelo físico de la base de datos.

### Evolución prevista

- Implementación nativa Android.
- Filtrado real de navegación.
- Monitoreo del estado de protección.
- Notificaciones móviles.
- Protección frente a desinstalación, según las capacidades de administración disponibles.

---

## 👥 Organización del equipo

BA Protege+ es desarrollado por un equipo interdisciplinario en el marco de Innova Lab.

| Área | Integrantes |
|---|---|
| Backend | Jian Zhang y Lucía Salomé Corral |
| Frontend | Diana Pereyra y Pablo Demartini |
| UX/UI | Mariana Battaglia, Roberto M. Villca y Sofía Zaines |
| QA y testing | Roxana G. Larroza e Ignacio Vidal |

### Dinámica de trabajo

El equipo realizó reuniones de seguimiento los martes y jueves para revisar avances, resolver bloqueos y coordinar la integración entre áreas. Los referentes de cada área comunicaban el estado de sus tareas y las dependencias con el resto del equipo.

Durante el desarrollo del MVP, el seguimiento cotidiano se hizo en las reuniones y por los canales de comunicación del equipo. El tablero de Jira queda como referencia para consultar el backlog del proyecto.

[Ver el backlog de BA Protege+ en Jira](https://baprotege.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog)

| [Planning semanal](docs/PLANNING_SEMANAL.md) | Objetivos por semana, avances y organización del equipo |

---

## 📖 Documentación

| Documento | Contenido |
|---|---|
| [FUNCIONALIDADES.md](docs/FUNCIONALIDADES.md) | Alcance, flujos y comportamiento del MVP |
| [ARQUITECTURA.md](docs/ARQUITECTURA.md) | Arquitectura implementada y propuesta para Android |
| [UX/UI](docs/UX-UI/README.md) | Diseño, flujos, wireframes y recursos visuales |
| [QA](docs/QA/README.md) | Documentación de pruebas |
| [Data](docs/Data/README.md) | Documentación del área de datos |

---

## 🔗 Repositorios del proyecto

El desarrollo de BA Protege+ se organiza en repositorios que cumplen distintas funciones dentro del proceso de implementación e integración.

| Repositorio | Descripción |
|---|---|
| [Repositorio principal del proyecto](https://github.com/agustin-alamino97/equipo2-control-parental) | Repositorio original del equipo. Contiene los componentes del proyecto y centraliza la documentación. |
| [Frontend de la demo](https://github.com/PabloHD2024/BAProtege_Frontend) | Código fuente de la interfaz utilizada para la demostración web del MVP. |
| [Backend desplegado en Render](https://github.com/innovalab-protege-mas-backend/protege-mas-backend) | Código fuente de la API REST utilizada por la aplicación. |

**[Abrir la demo web en Vercel](https://ba-protege-frontend.vercel.app/)**

---

<div align="center">

### BA Protege+

**Tecnología, prevención y acompañamiento digital.**

Innova Lab · Equipo 2 · 2026

</div>
