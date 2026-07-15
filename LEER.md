# 🛡️ Proyecto Integrador: Sistema de Registro y Auditoría de Seguridad Web

¡Bienvenido al repositorio oficial del Proyecto Integrador de Seguridad Web! Esta aplicación ha sido diseñada con un enfoque minimalista y oscuro (dark mode), implementando un ecosistema completo para la captura, clasificación y auditoría de eventos críticos de seguridad en tiempo real utilizando bases de datos relacionales y peticiones asíncronas seguras.

---

## 🚀 Características Principales

* Autenticación Asíncrona Segura (Fetch API): Flujo de login moderno que procesa credenciales sin recargar el navegador, manejando respuestas estructuradas del servidor.
* Auditoría mediante Base de Datos (SQLite): Migración completa de archivos de texto (.txt) a consultas estructuradas SQL para almacenar logs inmutables.
* Panel de Control Visual (/logs): Interfaz administrativa de vanguardia que clasifica los eventos por niveles de severidad utilizando códigos de color (badges).
* Clasificación Estricta de Eventos: Separación lógica y visual de alertas según el estándar de seguridad industrial:
    - 🔵 INFO: Inicios de sesión exitosos.
    - 🔴 ERROR: Intentos fallidos y motivos específicos de denegación.
    - 🟡 WARNING: Violaciones de acceso a rutas restringidas sin los roles requeridos.
    - 🟣 DEBUG: Trazabilidad de modificaciones de perfil del usuario.

---

## 🛠️ Tecnologías Utilizadas

| Componente | Tecnología | Descripción |
| :--- | :--- | :--- |
| Backend | Node.js / Express | Servidor HTTP y enrutamiento lógico del sistema. |
| Base de Datos | SQLite3 | Almacenamiento persistente y estructurado de auditorías. |
| Frontend | HTML5 / CSS3 / Vanilla JS | Interfaz asíncrona responsiva con diseño premium. |

---

## 📂 Arquitectura del Proyecto

Formato de archivos del sistema:
* server.js          -> Servidor principal y endpoints de la API en Node.js
* index.html         -> Pantalla de Login con Modal dinámico de errores
* perfil.html        -> Vista del perfil de usuario y configuración
* logs.html          -> Panel visual estético de auditoría de seguridad
* seguridad.db       -> Base de datos SQLite generada automáticamente

---

## 🧠 Explicación Técnica del Funcionamiento

Este proyecto demuestra la implementación práctica de varios pilares fundamentales de la seguridad informática y desarrollo web:

### 1. Comunicación Asíncrona Segura (Peticiones con Fetch)
En lugar de utilizar el envío de formularios tradicional que recarga toda la página web (exponiendo datos innecesariamente), el frontend captura el evento "submit" mediante JavaScript y procesa los datos mediante una promesa asíncrona (Fetch API).
* Si las credenciales son válidas, el servidor responde con una instrucción de redirección interna que el navegador ejecuta de inmediato.
* Si el servidor detecta un error de autenticación, no rompe la sesión ni recarga la interfaz; en su lugar, devuelve un código de estado de error HTTP estructurado (401 Unauthorized) junto con un objeto JSON que el frontend lee para desplegar dinámicamente un modal de alerta altamente estético.

### 2. Inmutabilidad y Trazabilidad en Base de Datos (SQL logs)
Se migró la lógica de logs basados en archivos planos (.txt) hacia un motor relacional embebido SQLite3. Cada interacción crítica dentro del ciclo de vida del usuario dispara la función controladora guardarLogDB(). Esta ejecuta una consulta parametrizada estructurada (INSERT INTO logs ...) que registra marcas de tiempo en formato estandarizado ISO (new Date().toISOString()), previniendo la inyección de código y garantizando que los registros no puedan ser alterados fácilmente.

### 3. Control de Acceso Basado en Roles (RBAC)
El sistema emula un ecosistema de privilegios en la ruta /panel-admin. Cuando una petición es enviada a dicho endpoint, el servidor intercepta los metadatos del usuario firmante. Si su propiedad rol no equivale a Administrador, el servidor detiene la petición inmediatamente con un código de estado HTTP 403 Forbidden, impidiendo la fuga de información sensible, y paralelamente registra de manera automática una alerta con nivel WARNING en la base de datos para futuras auditorías forenses.

---

## ⚙️ Guía de Despliegue (Instrucciones para Calificación)

Siga estos sencillos pasos para levantar el entorno local y verificar cada uno de los criterios de la rúbrica:

### 1. Clonar el repositorio e instalar dependencias
Asegúrese de contar con Node.js instalado en su sistema. Abra una terminal en la carpeta del proyecto y ejecute el siguiente comando para instalar Express y SQLite3:

> npm install express sqlite3

### 2. Iniciar el Servidor de Seguridad
Levante el backend ejecutando el script principal en la terminal:

> node server.js

* Salida esperada en consola: "Base de datos SQLite conectada." y "Servidor corriendo en http://localhost:3000"

---

## 🧪 Casos de Prueba Recomendados para Evaluación

Para facilitar la revisión de los eventos de auditoría, interactúe con el sistema en el siguiente orden:

1. Acceso al Sistema (http://localhost:3000):
   * Prueba de Fallo (Log Nivel ERROR): Ingrese credenciales incorrectas. Verifique la activación inmediata del Modal Asíncrono de Acceso Denegado.
   * Prueba de Éxito (Log Nivel INFO): Ingrese las credenciales válidas (Usuario: admin | Contraseña: 1234). El sistema lo redirigirá automáticamente a /perfil.

2. Modificación de Datos (/perfil):
   * Prueba de Trazabilidad (Log Nivel DEBUG): Cambie el correo electrónico en el formulario. El backend registrará el valor anterior y el valor nuevo del campo modificado.

3. Violación de Permisos (/panel-admin):
   * Prueba de Intrusión (Log Nivel WARNING): Intente ingresar directamente a http://localhost:3000/panel-admin. Como el usuario actual posee el rol Usuario y no Administrador, el servidor denegará el acceso con un código HTTP 403 y registrará la infracción.

4. Panel del Auditor (http://localhost:3000/logs o mediante el botón en el Login):
   * Visualice la tabla estilizada donde todos los eventos anteriores habrán sido renderizados de forma elegante, cronológica e inmutable.

---

## 📊 Formato de Datos en Base de Datos (SQL Schema)

Los logs se guardan de forma relacional con la siguiente estructura en la tabla de SQLite:

* id: Identificador único incremental.
* fecha_hora: Timestamp exacto del evento en formato ISO.
* usuario: Nombre del usuario implicado.
* evento: Acción realizada (ej. "Fallo de Autenticación").
* nivel: Nivel de riesgo (INFO, ERROR, WARNING, DEBUG).
* detalle: Información contextual descriptiva del suceso.