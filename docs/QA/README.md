# 🧪 BA Protege+ | QA

### Cobertura, resultados y pendientes de validación del MVP

**Innova Lab · Equipo 2 · 2026**

Este documento reúne los resultados registrados de frontend, las pruebas históricas de API y los materiales de QA preparados para la evolución hacia Android.

> [!IMPORTANT]
> **Estado al 1 de diciembre de 2026 · Validación en curso.** La matriz de frontend contiene ejecuciones parciales y casos pendientes. La evidencia disponible de backend corresponde a un entorno local de octubre. En la demo web, el bloqueo de sitios se simula.

---

## 📑 Contenido

1. [Pruebas de frontend](#-pruebas-de-frontend)
2. [Evidencia de backend](#-evidencia-de-backend)
3. [Riesgos y accesibilidad](#-riesgos-y-accesibilidad)
4. [Próximas validaciones](#-próximas-validaciones)
5. [Referencias](#-referencias)

---

## 🖥️ Pruebas de frontend

La matriz de frontend documenta precondiciones, datos de prueba, pasos, resultados esperados, resultados observados, estado y evidencia cuando está disponible. Incluye casos de onboarding, autenticación, vinculación, dispositivos, listas de protección, configuración e historial.

| Estado registrado en `TestCasesFrontend` | Casos |
|---|---:|
| ✅ Aprobados | 27 |
| ❌ Fallidos | 9 |
| ⛔ Bloqueados | 17 |
| ⏳ Por ejecutar | 9 |
| ⚪ Sin estado | 2 |
| **Total de casos con ID** | **64** |

La pestaña [`TestCasesFrontend v2`](https://docs.google.com/spreadsheets/d/1fGCoJEjQfHMEtF2QwMojZeuawH7tq8NK5QkXcDCIa2Y/edit#gid=926402004) registra cinco casos por ejecutar. Cuatro cubren la vinculación web con un código vigente, vacío o incompleto, incorrecto y un reintento posterior. El quinto valida que el dispositivo siga vinculado después de recargar la página. Los casos de v2 reutilizan IDs y se consultan por separado.

### 🔎 Hallazgos y requisitos en revisión

| Área | Observación registrada |
|---|---|
| Registro | El formulario permitió continuar con ciertos correos incompletos. Ante un correo duplicado, la prueba registró que el flujo se detuvo sin mostrar el motivo. La longitud mínima de contraseña está en revisión. |
| Inicio de sesión y recuperación | En la ejecución registrada, un intento con credenciales inválidas quedó en la pantalla de inicio de sesión sin aviso. La pantalla de recuperación mostró un mensaje de envío al abrirse. |
| Modo de uso | La matriz registra tarjetas cuyos íconos no eran visibles durante la prueba. |
| Vinculación | `F-LINK-001` quedó fallido en la matriz original porque no se pudo generar el código. Su repetición en la versión web sigue pendiente en v2. |
| Listas y configuración | Se registró aceptación de algunos formatos de dominio inválidos y pérdida del estado de interruptores al volver a Configuración. |

La pestaña [Hallazgos consolidados](https://docs.google.com/spreadsheets/d/1fGCoJEjQfHMEtF2QwMojZeuawH7tq8NK5QkXcDCIa2Y/edit#gid=926402003) contiene 18 registros, con 9 en revisión, 4 nuevos, 4 por verificar y 1 descartado. Las dudas sobre alcance y criterios de aceptación se registran en [Revisión de requisitos actualizada](https://docs.google.com/spreadsheets/d/1fGCoJEjQfHMEtF2QwMojZeuawH7tq8NK5QkXcDCIa2Y/edit#gid=926402002).

---

## ⚙️ Evidencia de backend

El informe de backend registra una ejecución del **27 de octubre de 2026** en **localhost**, con **Bruno v4.3.0**.

| Escenario | Endpoint consignado en el informe | Resultado registrado |
|---|---|---|
| Registro exitoso de responsable | `POST /auth/register` | `201 Created` |
| Inicio de sesión exitoso | `POST /auth/login` | `200 OK` con entrega de token |
| Generación de código de vinculación | `POST /pairing/generate` | `201 Created` con código y vencimiento |

> [!NOTE]
> La prueba de generación de código cubre el paso de API en el entorno local de octubre. La vinculación completa desde la interfaz web se valida con los casos de frontend. Queda pendiente incorporar la matriz y las evidencias de backend de la versión actual.

---

## ♿ Riesgos y accesibilidad

QA documentó criterios de contraste, legibilidad y consistencia entre los modos Responsable y Protegido. La devolución de accesibilidad propone verificar en pantallas reales la legibilidad de textos e íconos, la distinción entre avisos y errores, y los estados de foco y controles deshabilitados.

La matriz de riesgos contiene **12 casos pendientes** para los escenarios que contempla, entre ellos vinculación, permisos de Android, filtrado mediante VPN local, restricciones de desinstalación, alertas y gestión remota. Los escenarios nativos requieren una versión Android para su ejecución.

---

## 📋 Próximas validaciones

- [ ] Ejecutar los cinco casos de `TestCasesFrontend v2` en la demo web, usando dos sesiones para los perfiles Responsable y Protegido.
- [ ] Revisar los 17 casos bloqueados y volver a probar los que ya tengan entorno, datos o dependencias disponibles.
- [ ] Completar `F-FILT-002` y `F-HIST-004`, que figuran sin estado, y cargar los casos nuevos a medida que se definan.
- [ ] Revalidar los fallos de registro, login, listas y configuración contra los criterios de aceptación acordados.
- [ ] Incorporar la matriz actualizada de backend, con entorno, versión, resultados y evidencia.
- [ ] Registrar fecha, versión probada, resultado observado y evidencia para cada nueva ejecución.

---

## 🔗 Referencias

- [Matriz de casos de prueba de frontend](https://docs.google.com/spreadsheets/d/1fGCoJEjQfHMEtF2QwMojZeuawH7tq8NK5QkXcDCIa2Y/edit)
- [Informe histórico de pruebas de backend](https://drive.google.com/file/d/14Uueu7igNGxc2DdmdAv79n1cXEchUaE7/view)
- [Planilla histórica de backend](https://docs.google.com/spreadsheets/d/1DcPg0ddXv-WZWLbeus9NcS9pnkFjLkTM/edit)
- [Plan de pruebas de QA](https://drive.google.com/file/d/18Ahxr_0nsCgXfY8AEQQq9jIg_yOq2vAl/view)
- [Matriz QA de riesgos](https://docs.google.com/spreadsheets/d/1JihNz1yTkzkCqMRbwv_pyMRppMndhjyn/edit)
- [Devolución de QA sobre diseño y accesibilidad](https://drive.google.com/file/d/1hyVMXi3OChYCXC6SefvAUv1UXZ9R01Wm/view)
- [Documentación funcional del MVP](../FUNCIONALIDADES.md)
- [Arquitectura del sistema](../ARQUITECTURA.md)
