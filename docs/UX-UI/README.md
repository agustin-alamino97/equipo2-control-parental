# 🎨 BA Protege+ | UX/UI

### Investigación, diseño visual y prototipo interactivo

**Innova Lab · Equipo 2 · 2026**

Este documento reúne el trabajo de UX/UI de BA Protege+, desde la investigación del problema y los primeros bocetos hasta el prototipo interactivo de alta fidelidad y el kit de componentes.

> [!IMPORTANT]
> Las pantallas representan el diseño del producto. En la demo web, los bloqueos se simulan. La VPN local, los permisos del sistema y los controles sobre la desinstalación corresponden al diseño previsto para Android.

---

## 📑 Contenido

1. [Investigación de usuarios](#-investigación-de-usuarios)
2. [Benchmarking](#-benchmarking)
3. [Evolución del diseño](#-evolución-del-diseño)
4. [Identidad visual](#-identidad-visual)
5. [Flujos del prototipo](#-flujos-del-prototipo)
6. [UI Kit](#-ui-kit)
7. [Referencias](#-referencias)

---

## 🔎 Investigación de usuarios

### Público objetivo

BA Protege+ está pensado para madres, padres y tutores de niños, niñas y adolescentes que usan dispositivos móviles con acceso a internet.

### Problemática

El equipo de UX/UI identificó tres dificultades para las familias:

- Las plataformas de apuestas ilegales pueden carecer de controles efectivos de edad.
- Los dominios de estas plataformas cambian con frecuencia.
- Las herramientas de protección digital pueden ser difíciles de configurar.

### Solución propuesta

BA Protege+ propone una aplicación gratuita de control parental para que un adulto responsable pueda vincular dispositivos, configurar la protección, consultar el estado de cada equipo y recibir alertas.

| Perfil | Recorrido previsto |
|---|---|
| **Responsable** | Crea una cuenta, vincula dispositivos, administra reglas y consulta actividad y alertas. |
| **Dispositivo protegido** | Se vincula al responsable, recibe la configuración y registra eventos relevantes para la supervisión. |

---

## 📊 Benchmarking

El equipo comparó Stop Apuestas, Nova+ y BetBlocker para conocer sus modelos de protección, la cantidad de pasos de sus recorridos y el tono de sus interfaces.

| Producto | Modelo observado | Bloquear o sugerir sitios | Vincular o instalar | Configurar permisos |
|---|---|---:|---:|---:|
| **Stop Apuestas** | Dos aplicaciones vinculadas y una lista de sitios y aplicaciones permitidos. El adulto gestiona el acceso y recibe alertas. | 8 | 4 | 10 |
| **Nova+** | Filtrado local en el dispositivo protegido y alertas por correo al adulto responsable. | 10 | 4 | 8 |
| **BetBlocker** | Configuración local con contraseña del adulto y filtro opcional para contenido explícito. | 3 para sugerir un sitio | 1 para instalar y configurar en el dispositivo protegido | 10 |

> [!NOTE]
> Los pasos corresponden a los recorridos relevados por UX/UI. En BetBlocker, el conteo de tres pasos corresponde al flujo de sugerencia de sitios.

Stop Apuestas ofrece gestión remota y requiere validación de identidad. Nova+ se enfoca en las apuestas ilegales y depende de los permisos del sistema y de la actualización de dominios. BetBlocker concentra la configuración en el dispositivo protegido y ofrece opciones limitadas de supervisión remota en el flujo relevado.

El informe describe el tono de Stop Apuestas como cercano y pedagógico, el de Nova+ como preventivo e institucional y el de BetBlocker como directo y sin juicios.

![Capturas del benchmarking de Stop Apuestas, Nova+ y BetBlocker](./assets/benchmark-capturas.png)

---

## 🧩 Evolución del diseño

### ✏️ Wireframe a mano

El boceto inicial muestra el recorrido principal cuando la configuración se completa correctamente.

![Boceto a mano del recorrido principal de BA Protege+](./assets/wireframe-manual.png)

### 🖥️ Wireframe digital de baja fidelidad

El wireframe digital define la estructura, la jerarquía y la distribución del contenido de las pantallas.

![Pantallas del wireframe digital de BA Protege+](./assets/wireframe-digital.png)

### 📱 Prototipo interactivo de alta fidelidad

El prototipo permite recorrer los flujos del adulto responsable y del dispositivo protegido con la identidad visual de la aplicación.

[Abrir el prototipo interactivo en Figma](https://figma.com/proto/MxhM8buQMSRjGOYq4vLYHF/Flujo-en-baja---LOTBA?node-id=0-1&p=f&t=6zsJoaKnupy3HoFh-0&scaling=scale-down&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1254%3A2843)

---

## 🎨 Identidad visual

### 🛡️ Imagotipo

El imagotipo combina tres elementos:

- **Escudo digital.** Comunica protección frente al acceso a sitios de apuestas ilegales.
- **Figuras de un adulto y un menor.** Representan el cuidado y el acompañamiento familiar.
- **Candado y marca de verificación.** Refuerzan visualmente la idea de bloqueo y protección activa.

![Imagotipo de BA Protege+ con escudo, figuras de cuidado y candado](./assets/imagotipo.png)

### 🌈 Paleta de colores

| Color | Uso en el diseño |
|---|---|
| Azul institucional | Color principal de la marca y la interfaz. |
| Verde | Elementos secundarios y de navegación. |
| Naranja | Acciones destacadas y alertas. |
| Blanco y gris claro | Fondos y superficies neutras. |

![Paleta de colores de BA Protege+](./assets/paleta.png)

### 🔤 Tipografía

| Tipografía | Uso en el diseño |
|---|---|
| **Quicksand Medium** | Títulos destacados y botones. Se eligió como alternativa a D-DIN en esta versión. |
| **Archivo** | Encabezados, subtítulos y texto de cuerpo. |

![Ejemplos de Quicksand Medium y Archivo en la interfaz](./assets/tipografia.png)

### 🖼️ Ilustraciones

![Lámina con el imagotipo de BA Protege+, el símbolo de Android, una persona usando un celular, un adulto abrazando a un niño y un teléfono con una confirmación](./assets/ilustraciones.jpg)

---

## 📱 Flujos del prototipo

### 👋 Onboarding e inicio de sesión

El onboarding presenta el propósito de la app en el primer uso y permite omitir la introducción. Desde el modo responsable se puede iniciar sesión o acceder al registro.

![Pantallas de bienvenida e inicio de sesión del modo responsable](./assets/onboarding-inicio-sesion.png)

### 🔗 Registro, vinculación y configuración

El responsable puede crear una cuenta, vincular uno o más dispositivos protegidos y configurar la protección.

![Pantallas de registro, vinculación de dispositivos y configuración de la protección](./assets/registro-vinculacion-configuracion.png)

### 🔔 Estado, historial y modo protegido

El responsable puede consultar el estado y la actividad de cada dispositivo vinculado. En el prototipo, un punto naranja sobre el ícono de **Historial** señala una alerta.

El modo protegido guía la vinculación y la configuración del dispositivo. El diseño contempla el registro de eventos y la autorización del responsable para modificar ajustes críticos.

![Pantallas de estado, historial, alertas y configuración inicial del dispositivo protegido](./assets/alertas-modo-protegido.png)

### 🚫 Permisos y listas de protección

El prototipo muestra la configuración de permisos del dispositivo protegido y el recorrido para consultar la lista oficial de LOTBA y agregar dominios a la lista personalizada.

> [!NOTE]
> La lista oficial de LOTBA aplica bloqueos obligatorios. Al intentar agregar un dominio a la lista personalizada se verifica si ya está en la lista oficial. Si figura, prevalece el bloqueo oficial. Para los demás dominios, el responsable puede configurar un bloqueo o una alerta.

![Pantallas de permisos, consulta de la lista oficial y alta de sitios](./assets/permisos-bloqueo.png)

---

## 🧰 UI Kit

El kit utiliza **Material Design 3** como referencia para los componentes de la interfaz.

| Grupo | Componentes |
|---|---|
| 🧭 Navegación | Barras de navegación y pestañas. |
| 🔘 Controles | Botones, interruptores y casillas de selección. |
| 🔔 Íconos y estados | Íconos de la interfaz e indicadores de progreso. |
| 📝 Formularios | Campos de texto, listas y cuadros de diálogo. |
| 📐 Composición | Columnas y grillas. |

### 🧭 Controles, navegación e íconos

![Botones, barras de navegación, pestañas, íconos, interruptores, casillas e indicadores de progreso del UI Kit](./assets/ui-kit-navegacion.png)

### 📝 Formularios, grillas y diálogos

![Campos de texto, listas, columnas, grillas y cuadros de diálogo del UI Kit](./assets/ui-kit-formularios.png)

---

## 🔗 Referencias

- **Fuente principal** — *Informe UX/UI de BA Protege+*, elaborado por el equipo de diseño.
- [El Cronista · Apuestas online y ludopatía en jóvenes](https://www.cronista.com/informacion-gral/crecen-los-casos-de-ludopatia-en-los-jovenes-el-16-reconoce-que-realiza-apuestas-online/)
- [La Nación · Ludopatía digital](https://www.lanacion.com.ar/editoriales/ludopatia-digital-ellos-apuestan-todos-perdemos-nid15062024/)
- [Documentación funcional del MVP](../FUNCIONALIDADES.md)
- [Arquitectura del sistema](../ARQUITECTURA.md)
