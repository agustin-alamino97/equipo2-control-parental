# 🧪 BA Protege+ | QA

### Cobertura, resultados y validaciones pendientes del MVP

**Innova Lab · Equipo 2 · 2026**  
**Corte del informe de frontend:** 2 de diciembre de 2026  
**Última ejecución web documentada:** 3 de diciembre de 2026

Este documento reúne las pruebas de frontend, las ejecuciones históricas de API, la revisión del prototipo y el recorrido de vinculación y desvinculación verificado en la demo web.

> [!IMPORTANT]
> En la demo web, la evaluación y el bloqueo de dominios se simulan. El filtrado real de tráfico, los permisos nativos y la recepción de notificaciones push requieren validación en una compilación Android.

---

## 📑 Contenido

1. [Responsables y seguimiento](#-responsables-y-seguimiento)
2. [QA frontend](#-qa-frontend)
3. [Hallazgos y retesting](#-hallazgos-y-retesting)
4. [QA backend](#-qa-backend)
5. [Ejecución de punta a punta en la demo web](#-ejecución-de-punta-a-punta-en-la-demo-web)
6. [QA de UX/UI y riesgos de Android](#-qa-de-uxui-y-riesgos-de-android)
7. [Próximas validaciones](#-próximas-validaciones)
8. [Documentación y evidencias](#-documentación-y-evidencias)

---

## 👥 Responsables y seguimiento

| Área | Responsable | Tareas en Jira |
|---|---|---|
| **QA frontend** | Ignacio Vidal | [SCRUM-51 · Validación de onboarding y navegación](https://baprotege.atlassian.net/browse/SCRUM-51) · [SCRUM-105 · Onboarding, modo y login](https://baprotege.atlassian.net/browse/SCRUM-105) · [SCRUM-106 · Vinculación desde la interfaz](https://baprotege.atlassian.net/browse/SCRUM-106) |
| **QA backend** | Roxana Larroza | [SCRUM-129 · Pruebas de API en local y Render](https://baprotege.atlassian.net/browse/SCRUM-129) · [SCRUM-97 · Vínculo válido y fallido](https://baprotege.atlassian.net/browse/SCRUM-97) · [SCRUM-122 · Listas, sincronización y autorización](https://baprotege.atlassian.net/browse/SCRUM-122) |

La planilla de frontend conserva casos, resultados y evidencias por versión. Jira registra responsables y tareas de seguimiento.

---

## 🖥️ QA frontend

### Estrategia y entornos

- Revisión de requisitos, pantallas y código para definir resultados esperados e identificar inconsistencias.
- Pruebas funcionales manuales y exploratorias sobre formularios, controles, navegación, mensajes y estados.
- Casos positivos, negativos y de valores límite para correos, contraseñas y códigos de vinculación.
- Validaciones iniciales en **Expo Web local** y pruebas posteriores en la **demo web de Vercel**.
- Pruebas de integración con la API según disponibilidad del entorno.

### Cobertura funcional

| Módulo | Cobertura y resultados registrados |
|---|---|
| Onboarding | Legibilidad, recorrido y omisión del tutorial. Hay casos aprobados. |
| Registro | Alta, campos obligatorios, términos, cancelación, correo inválido, longitud de contraseña y cuenta duplicada. Resultados mixtos en las ejecuciones iniciales. |
| Inicio y cierre de sesión | Credenciales válidas e inválidas, campos vacíos, visibilidad de contraseña, recuperación y acceso posterior al cierre. Hay resultados mixtos y casos de sesión inicialmente bloqueados. |
| Selección de modo | Acceso a los modos Responsable y Protegido. Se registraron observaciones de íconos en el modo Responsable. |
| Vinculación | Generación y consumo de PIN, entradas incompletas o incorrectas y reintentos. El flujo con PIN válido se completó en la demo el 3 de diciembre. |
| Dispositivos | Listado, estado vacío, resumen y persistencia. Se aprobó el caso de resumen con dos dispositivos en la ejecución registrada en la planilla. |
| Listas y configuración | Alta, eliminación, duplicados, validación de dominios y persistencia de interruptores. Resultados mixtos. |
| Historial y alertas | Navegación, actividad y recepción de avisos. Se aprobó un caso de notificación web por bloqueo simulado. |
| Simulación de bloqueo | Se aprobó el caso de la lista oficial. El de dominio personalizado quedó sin resultado registrado. |
| Permisos y protección nativa | Hay casos diseñados. La ejecución requiere una compilación Android y un dispositivo apto para la prueba. |

### Resultados por versión

Las ejecuciones iniciales incluyen sesiones de QA del **22 y 23 de noviembre** en Expo Web. En `F-REG-001` se registraron respuestas HTTP `201` para el alta y `200` para el inicio de sesión. En `F-LOG-001` también se observó HTTP `200`.

La planilla identifica una nueva etapa de ejecución desde el **29 de noviembre**. Esta tabla refleja los estados consignados en el informe de frontend al 2 de diciembre. La corrida del 3 de diciembre se registra más abajo.

| Caso | Validación | Estado consignado en el informe |
|---|---|---|
| `F-LINK-001` | Vincular con un PIN vigente | Por ejecutar en v2 al corte del informe |
| `F-LINK-004` | Impedir el envío de un PIN vacío o incompleto | Por ejecutar en v2 |
| `F-LINK-006` | Rechazar un PIN incorrecto | Por ejecutar en v2 |
| `F-LINK-007` | Reintentar después de un PIN incorrecto | Por ejecutar en v2 |
| `F-DISP-004` | Conservar el vínculo al recargar | Por ejecutar en v2 |
| `F-DISP-005` | Mostrar el resumen de dispositivos vinculados | Aprobado. [Captura registrada](https://prnt.sc/jIGcRsoJYLwR) |
| `F-FILT-002` | Simular el bloqueo de un dominio personalizado | Sin resultado registrado |
| `F-FILT-003` | Simular el bloqueo de un dominio de la lista oficial | Aprobado. [Captura registrada](https://prnt.sc/YV7pCJvRy90t) |
| `F-HIST-004` | Conservar el estado de lectura de una notificación | Sin resultado registrado |
| `F-HIST-005` | Mostrar una notificación web por bloqueo simulado | Aprobado. [Captura registrada](https://prnt.sc/-3Ouq149yEcn) |

Los casos de v2 reutilizan IDs. El seguimiento se realiza por **caso y versión**, con los estados **Aprobado**, **Fallido**, **Bloqueado**, **Por ejecutar** o **Sin resultado registrado**.

---

## 🐞 Hallazgos y retesting

| Referencia | Comportamiento observado | Impacto registrado |
|---|---|---|
| `HAL-005` / `F-REG-007` | El formulario habilitó el registro con seis caracteres y sin indicar el mínimo de contraseña. | Medio |
| `HAL-011` / `F-REG-003` | El formulario habilitó el registro con un correo incompleto. | Medio |
| `HAL-014` / `F-REG-008` | El registro con un correo existente se detuvo sin mostrar un aviso explicativo. | Medio |
| `HAL-015` / `F-LOG-002` | El intento con credenciales inválidas quedó en la pantalla de login sin mensaje explicativo. | Medio |
| `HAL-009` / `F-LOG-009` | La pantalla de recuperación anunció el envío de un correo al abrirse. | Medio |
| `HAL-010` | El perfil mostró un correo de ejemplo. | Medio |
| `HAL-012` / `F-SET-001` | Los interruptores perdieron su estado al volver a Configuración. | Medio |
| `HAL-013` / `F-NAV-001` | La barra inferior estuvo ausente en tres recorridos. El caso figura aprobado y queda por revisar su criterio de aceptación. | Bajo |
| `HAL-016` / `F-MODO-004` | Faltaron íconos en tres tarjetas del modo Responsable. | Bajo |
| `HAL-017` / `F-LISTA-004` | La lista admitió algunos formatos de dominio inválidos. | Medio |

El registro también incluye observaciones sobre el contrato de vinculación (`HAL-006`), la comprobación nativa del estado de protección (`HAL-007`), el cierre de sesión (`HAL-008`) y un reporte de sesión expirada en iPhone (`HAL-018`). Cada hallazgo corresponde a la versión y condiciones en que se observó. La confirmación de su vigencia requiere retesting. [Registro completo de hallazgos](https://docs.google.com/spreadsheets/d/1fGCoJEjQfHMEtF2QwMojZeuawH7tq8NK5QkXcDCIa2Y/edit#gid=926402003)

---

## ⚙️ QA backend

### Ejecuciones históricas en localhost

Roxana documentó ejecuciones entre el **27 de octubre y el 1 de noviembre de 2026**, con **Bruno v4.3.0** contra la API local. El informe, la planilla y el resumen semanal cubren estas operaciones.

| Escenario | Endpoint consignado | Resultado registrado |
|---|---|---|
| Registro de responsable | `POST /auth/register` | `201 Created`. |
| Inicio de sesión | `POST /auth/login` | `200 OK` con entrega de JWT. |
| Generación de PIN | `POST /pairing/generate` | `201 Created` con código y vencimiento. |
| Consumo de PIN | `POST /pairing/consume` | `200 OK`. El dispositivo quedó vinculado y recibió su token. |
| Alta de regla personalizada | `POST /sync/custom/user` | `201 Created`. La regla quedó guardada. |
| Sincronización personalizada | `GET /sync/custom/device` | `200 OK` en los casos válidos, con estados `RESET` y `UP_TO_DATE`. Se registraron rechazos `401` y `403` en casos de autorización. |
| Consulta de lista oficial | `GET /sync/system` | `200 OK` con devolución de la lista. El resumen dejó pendiente revisar el requisito de autenticación de esa ruta. |

El resumen semanal también registró diferencias entre algunas respuestas de `RESET` y los campos de versión que especificaba el README. Esas observaciones corresponden a la ejecución local y quedan como referencia para la regresión de la API desplegada.

**Fuentes:** [Informe de backend](https://drive.google.com/file/d/14Uueu7igNGxc2DdmdAv79n1cXEchUaE7/view) · [Planilla de backend](https://docs.google.com/spreadsheets/d/1DcPg0ddXv-WZWLbeus9NcS9pnkFjLkTM/edit) · [Resumen semanal de backend](https://drive.google.com/file/d/1OMMWFlLUZYpFhy4-rHGc_GqrAEvQfHMP/view)

### Disponibilidad del backend desplegado

El **3 de diciembre** se comprobó `GET /test/ping` en Render. El endpoint respondió **HTTP `200`** con `success: true`. Esta prueba registra disponibilidad del servicio. Los resultados funcionales de la integración se verificaron desde la interfaz de Vercel, sin capturar los códigos HTTP de cada operación. [Ping de Render](https://baprotege-mas-backend.onrender.com/test/ping)

---

## ✅ Ejecución de punta a punta en la demo web

**Fecha:** 3 de diciembre de 2026  
**Entorno:** frontend web en Vercel y backend desplegado en Render  
**Datos:** cuenta descartable de QA y un dispositivo web de prueba  
**Alcance ejecutado:** alta, login, generación de PIN, vinculación, sincronización inicial y desvinculación  
**Resultado:** recorrido funcional completado desde la interfaz

| Caso | Criterio de aceptación | Resultado observado | Estado |
|---|---|---|---|
| `E2E-WEB-01` · Alta | Al completar el registro con datos válidos, la cuenta se crea y queda accesible en modo Responsable. | Se abrió el modo Responsable y el perfil mostró el correo de la cuenta de QA. | Aprobado |
| `E2E-WEB-02` · Login | Después de cerrar sesión, la misma cuenta puede iniciar sesión nuevamente con credenciales válidas. | Se cerró la sesión, se ingresaron las credenciales de prueba y la app volvió al modo Responsable. | Aprobado |
| `E2E-WEB-03` · Generación de PIN | El Responsable puede obtener un código temporal de un solo uso para vincular un dispositivo. | La app mostró un PIN, su vencimiento y el estado de espera de vinculación. | Aprobado |
| `E2E-WEB-04` · Vinculación | El Protegido puede consumir el PIN vigente y el Responsable puede consultar el dispositivo vinculado. | El Protegido confirmó el vínculo. Al volver a iniciar sesión como Responsable, el dispositivo apareció como **Vinculado · protegido**. | Aprobado |
| `E2E-WEB-05` · Sincronización inicial | El dispositivo vinculado puede consultar el estado de sus listas y actualizar sus reglas. | El Protegido mostró **Reglas sincronizadas**, **2.130 reglas** en la lista general y una lista personalizada vacía. | Aprobado para la consulta inicial |
| `E2E-WEB-06` · Solicitud de desvinculación | El Responsable puede iniciar la desvinculación y el Protegido puede recibir la solicitud al actualizar su estado. | Se inició la solicitud desde el listado del Responsable. En el Protegido, **Actualizar reglas** mostró la solicitud y habilitó **Confirmar desvinculación**. | Aprobado |
| `E2E-WEB-07` · Confirmación | Al confirmar la solicitud en el Protegido, se elimina el vínculo activo en ambos modos. | El Protegido volvió a la pantalla de ingreso de PIN y el Responsable vio el estado **Desvinculado**. | Aprobado |

El **Responsable inicia** la desvinculación. El botón del modo **Protegido confirma técnicamente** la solicitud que ya inició el Responsable.

**Observación de sesión:** las dos pestañas del mismo navegador compartían la sesión. Al cerrar sesión en una para entrar como Protegido, la otra mostró **«Sesión expirada»** al intentar comprobar la vinculación. Luego se reingresó como Responsable y se completó el recorrido. Para repetirlo manteniendo ambos roles activos en paralelo, se necesitan navegadores o perfiles con almacenamiento separado.

**Alcance de la evidencia:** esta corrida confirma lo observado en la interfaz para el ciclo de vida del vínculo. La creación y sincronización de una regla personalizada, la simulación de dominio y la comprobación del evento en el historial quedan pendientes como recorrido integrado sobre la misma versión. Los casos individuales aprobados de simulación y aviso web están registrados en la planilla de frontend. [Demo probada](https://ba-protege-frontend.vercel.app/)

---

## ♿ QA de UX/UI y riesgos de Android

| Material | Alcance |
|---|---|
| [Informe de hallazgos del prototipo MIProtege2410](https://drive.google.com/file/d/1dtJPOm-8ytcR7yK9C9qdt7gSMbKZeYy6/view) y [matriz de casos](https://docs.google.com/spreadsheets/d/1CLGf0FLq7SpQIt-G1tbs2Anzspr7rVzx/edit) | Revisión de **17 pantallas en Figma**, con observaciones de textos, jerarquía visual y navegación. |
| [Devolución de QA sobre diseño y accesibilidad](https://drive.google.com/file/d/1hyVMXi3OChYCXC6SefvAUv1UXZ9R01Wm/view) | Criterios de contraste, legibilidad, iconografía, foco, estados deshabilitados y consistencia entre modos. |
| [Informe de riesgos y casos iniciales](https://drive.google.com/file/d/1WzRTtaeqQH9D9hGMuliKVUbdyzyUo7n4/view) y [matriz de riesgos](https://docs.google.com/spreadsheets/d/1JihNz1yTkzkCqMRbwv_pyMRppMndhjyn/edit) | Escenarios previstos para vinculación, permisos, VPN local, restricciones de desinstalación, alertas y gestión remota. La matriz registra **12 casos pendientes**. |

La auditoría más reciente de Roxana sobre el repositorio frontend fue una **revisión estática** de navegación, servicios y tres pantallas. Sus observaciones sirven para preparar retesting. Los resultados de ejecución interactiva se registran en la matriz de frontend y en las corridas documentadas.

---

## 📋 Próximas validaciones

- [ ] Registrar la ejecución de vinculación y desvinculación del 3 de diciembre en la matriz de QA, con su fecha y entorno.
- [ ] Repetir la vinculación con dos perfiles de navegador independientes y verificar PIN vacío, incompleto, incorrecto, reintentos y persistencia del vínculo después de recargar.
- [ ] Ejecutar la regresión directamente contra la API desplegada en Render, con versión, códigos HTTP, resultados y evidencia por operación.
- [ ] Crear una regla personalizada de QA, verificar que el alta devuelva su ID, comprobar su sincronización en el Protegido y retirar la regla de prueba.
- [ ] Verificar que el bloqueo oficial de LOTBA prevalezca ante una regla personalizada existente para el mismo dominio y que el evento refleje la acción esperada.
- [ ] Completar el recorrido web **regla → simulación → evento → historial y alerta** en una misma ejecución.
- [ ] Revalidar hallazgos de formularios, navegación, accesibilidad y persistencia.
- [ ] En una compilación Android instalable, validar permisos, VPN local, bloqueo efectivo, navegación permitida, reconexión, segundo plano y recepción de push cuando corresponda.

En cada corrida se registra **fecha, versión, entorno, precondiciones, pasos, resultado esperado, resultado observado, evidencia y estado**. Si una dependencia impide continuar, se consigna el bloqueo en el caso correspondiente.

---

## 🔗 Documentación y evidencias

- [Matriz de casos de frontend](https://docs.google.com/spreadsheets/d/1fGCoJEjQfHMEtF2QwMojZeuawH7tq8NK5QkXcDCIa2Y/edit#gid=926402001)
- [Casos de frontend v2](https://docs.google.com/spreadsheets/d/1fGCoJEjQfHMEtF2QwMojZeuawH7tq8NK5QkXcDCIa2Y/edit#gid=926402004)
- [Hallazgos consolidados](https://docs.google.com/spreadsheets/d/1fGCoJEjQfHMEtF2QwMojZeuawH7tq8NK5QkXcDCIa2Y/edit#gid=926402003)
- [Revisión de requisitos y criterios de aceptación](https://docs.google.com/spreadsheets/d/1fGCoJEjQfHMEtF2QwMojZeuawH7tq8NK5QkXcDCIa2Y/edit#gid=926402002)
- [Carpeta de documentación de Innova Lab](https://drive.google.com/drive/folders/1flNCztxUFNSjvShKYkcC-a-434Jw2M0A)
- [Plan general de pruebas](https://drive.google.com/file/d/18Ahxr_0nsCgXfY8AEQQq9jIg_yOq2vAl/view)
- [Documentación funcional del MVP](../FUNCIONALIDADES.md)
- [Arquitectura del sistema](../ARQUITECTURA.md)
