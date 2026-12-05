# Guía de análisis técnico y recopilación de evidencias
## Apartados pendientes del Capítulo IV – Desarrollo del Proyecto DataComp

**Proyecto:** Diseño e implementación de una plataforma web SaaS con criterios de accesibilidad para la gestión comercial en DataComp – Chincha, 2026  
**Documento base:** `LRPD II - Arquitectura de Software.pdf`  
**Propósito:** Indicar al agente de desarrollo qué debe inspeccionar, ejecutar, comprobar y documentar en el sistema para completar los apartados pendientes del Capítulo IV con información verificable y evidencias reales.

---

# 1. Instrucciones generales para el agente

Actúa como un ingeniero de software senior, arquitecto de software y especialista DevOps. Analiza el sistema existente antes de redactar cualquier apartado. El objetivo no es proponer una implementación hipotética, sino documentar fielmente lo que está desarrollado y comprobarlo cuando sea posible.

## 1.1. Reglas obligatorias

1. **Inspecciona primero el repositorio completo.** Identifica frontend, backend, base de datos, ORM, servicios externos, scripts, pruebas, configuración de despliegue y documentación.
2. **No supongas tecnologías ni funcionalidades.** El documento del proyecto menciona React/JavaScript, PostgreSQL, Stripe, Google, arquitectura hexagonal y servicios cloud. Comprueba cuáles están realmente presentes en el código y cuáles se encuentran implementados, configurados, simulados o solamente propuestos.
3. **Contrasta tres fuentes:** memoria descriptiva del proyecto, código/configuración del repositorio y comportamiento observable de la aplicación. Registra las diferencias sin ocultarlas.
4. **No inventes resultados, métricas, porcentajes, capturas, pruebas ni configuraciones.** Si una prueba no puede ejecutarse, indícalo y explica qué falta.
5. **No alteres datos reales ni ejecutes pruebas destructivas en producción.** Utiliza un entorno local, de desarrollo o staging y datos de prueba. No realices compras reales ni cargos reales.
6. **No expongas secretos.** Nunca captures ni incluyas contraseñas, tokens, claves API, cookies, cadenas de conexión, datos personales reales o información financiera sensible. En las capturas, utiliza cuentas y datos ficticios.
7. **No cambies código ni infraestructura como parte de esta tarea**, salvo autorización expresa. El alcance principal es inspeccionar, probar de forma segura, recopilar evidencia y elaborar documentación. Si detectas un defecto, repórtalo con su ubicación y evidencia.
8. **No afirmes cumplimiento normativo por la mera presencia de una biblioteca o atributo.** La accesibilidad, seguridad y rendimiento deben evaluarse mediante comprobaciones concretas.
9. **Distingue estados:** implementado y verificado; implementado sin verificar; parcialmente implementado; no implementado; no aplica; bloqueado por falta de acceso.
10. **Conserva la terminología del informe.** Los nuevos apartados deben complementar lo ya escrito, sin repetir la explicación de arquitectura, requerimientos, UML o modelo entidad-relación.

## 1.2. Contexto funcional que debe comprobarse

El documento del proyecto describe, entre otros, estos componentes y procesos:

- Roles de Cliente y Administrador.
- Autenticación con correo y contraseña y acceso mediante Google.
- Catálogo, búsqueda, ficha de producto, carrito y checkout.
- Reserva temporal de inventario.
- Procesamiento de pagos con Stripe y confirmación mediante webhook.
- Compras a proveedores, recepción de mercadería e inventario/Kardex.
- Entregas mediante recojo en tienda o envío por Shalom.
- Seguimiento de pedidos.
- Emisión y anulación de comprobantes internos.
- Reseñas, cupones, notificaciones y auditoría.
- Criterios de accesibilidad web, incluidos teclado, contraste y lectores de pantalla.
- Arquitectura hexagonal y enfoque SaaS multi-tenant.

El agente debe comprobar cada elemento en el repositorio y en la aplicación. La lista anterior es el alcance descrito en el informe, no una afirmación de que todas las funciones estén implementadas.

---

# 2. Preparación y reconocimiento del sistema

Antes de completar los nuevos apartados, realizar este inventario.

## 2.1. Identificación del repositorio

Inspeccionar y registrar:

- Nombre del repositorio y rama analizada.
- Fecha y hora de la revisión.
- Commit o hash de la versión analizada.
- Estructura de directorios.
- Instrucciones de instalación y ejecución.
- Archivos `README`, manifiestos y documentación técnica.
- Existencia de frontend, backend, servicios auxiliares y scripts.
- Existencia de Docker y Docker Compose.
- Existencia de pipelines CI/CD, por ejemplo, GitHub Actions.
- Entornos disponibles: local, desarrollo, pruebas, staging y producción.

**Evidencia solicitada:**

- Captura de la estructura principal del proyecto en el editor o explorador de archivos.
- Captura de la rama y commit analizados en Git.
- No mostrar archivos `.env`, secretos ni valores privados.

## 2.2. Inventario de tecnologías reales

Identificar mediante archivos de configuración y código:

| Área | Qué identificar | Evidencia técnica que se debe revisar |
|---|---|---|
| Frontend | Framework, lenguaje, bundler, librerías y gestor de paquetes | `package.json`, configuración y estructura de `src` |
| Backend | Framework, lenguaje, módulos y servidor HTTP | `package.json`, configuración y estructura de módulos |
| API | Tipo de API, rutas, controladores, DTO y validaciones | Controladores, rutas, documentación OpenAPI si existe |
| Base de datos | Motor, versión y configuración | Configuración de conexión y archivos de infraestructura |
| ORM | ORM y versión | Dependencias, esquema y configuración |
| Autenticación | Estrategia, sesiones o tokens y proveedor externo | Guards, strategies, middleware y servicios |
| Pagos | Pasarela y modalidad de integración | Servicios, adaptadores, webhooks y variables requeridas |
| Almacenamiento | Archivos, imágenes y documentos | Servicios, adaptadores y configuración |
| Pruebas | Frameworks y tipos de pruebas | Archivos de configuración y directorios de tests |
| Calidad | Linter, formatter, análisis estático y tipos | Scripts y configuración |
| Contenedores | Docker y Docker Compose | `Dockerfile`, `compose.yaml` o equivalentes |
| CI/CD | Automatizaciones de integración y despliegue | `.github/workflows` u otro sistema |
| Cloud/hosting | Proveedor y servicios utilizados | Archivos IaC, paneles accesibles y documentación |

**Resultado:** elaborar una tabla con tecnología, versión comprobada, ubicación de la evidencia y estado. No inferir versiones si no se pueden confirmar.

## 2.3. Verificación inicial de ejecución

En un entorno seguro:

1. Leer las instrucciones del proyecto.
2. Instalar dependencias siguiendo el gestor de paquetes y lockfile existentes.
3. Comprobar los comandos de desarrollo y compilación.
4. Ejecutar lint, análisis de tipos y pruebas disponibles.
5. Iniciar frontend y backend según la documentación.
6. Comprobar la conexión a una base de datos de desarrollo.
7. Registrar errores, advertencias y requisitos que impidan ejecutar el sistema.

No ejecutar migraciones, seeders ni comandos que borren o sobrescriban datos sin revisar antes su efecto y contar con autorización.

**Evidencias:**

- Salida de compilación satisfactoria, si se obtiene.
- Salida de pruebas automatizadas.
- Captura de la aplicación iniciada.
- Registro de errores relevantes, ocultando rutas o valores que contengan información sensible.

---

# 3. Apartado 4.4.2. Diseño de Interfaces Accesibles

## Objetivo del análisis

Documentar cómo se diseñaron e implementaron las interfaces para facilitar el uso de la plataforma por personas con distintas capacidades, y comprobar las características de accesibilidad presentes.

Este apartado complementa los prototipos del punto 4.4.1. No debe limitarse a mostrar pantallas: debe describir los criterios observables y las comprobaciones realizadas.

## 3.1. Interfaces y componentes que se deben inspeccionar

Revisar, como mínimo, las siguientes pantallas, si existen:

- Página principal y navegación general.
- Catálogo, filtros y búsqueda.
- Ficha o detalle de producto.
- Carrito de compras.
- Checkout y formularios de entrega.
- Inicio de sesión y registro.
- Recuperación de contraseña.
- Panel del cliente y seguimiento de pedidos.
- Panel administrativo y formularios de gestión.
- Tablas de productos, inventario, compras y pedidos.
- Mensajes de validación, confirmación y error.
- Componentes de diálogo, menús, pestañas, botones y notificaciones.

## 3.2. Criterios de accesibilidad que se deben verificar

| Criterio | Qué debe analizar el agente | Cómo comprobarlo |
|---|---|---|
| Estructura semántica | Uso correcto de encabezados, regiones, listas, botones y enlaces | Inspección DOM y lector de pantalla |
| Textos alternativos | Imágenes informativas con `alt` descriptivo; imágenes decorativas correctamente tratadas | Inspección de atributos y lector de pantalla |
| Etiquetas de formularios | Cada campo tiene etiqueta accesible y asociación correcta | Navegación con lector de pantalla e inspección |
| Teclado | Todas las acciones se pueden realizar sin ratón | Recorrer la interfaz con Tab, Shift+Tab, Enter, Espacio y Escape |
| Foco visible | El elemento enfocado se distingue claramente | Navegación completa por teclado |
| Orden del foco | El recorrido sigue un orden lógico | Prueba de teclado en las pantallas principales |
| Contraste | Texto, controles e indicadores tienen contraste suficiente | Herramienta de contraste; registrar colores y ratios |
| Ampliación y zoom | La interfaz sigue siendo utilizable al ampliar el contenido | Probar zoom del navegador y revisar desbordamientos |
| Diseño adaptable | Pantallas utilizables en móvil, tablet y escritorio | Probar varios anchos de pantalla |
| Errores de formulario | Los errores se identifican y explican; no dependen solo del color | Provocar errores con datos de prueba |
| Mensajes dinámicos | Cambios relevantes se comunican a tecnologías asistivas | Revisar regiones `aria-live` cuando corresponda |
| Componentes interactivos | Menús, modales, selectores y controles tienen nombre, rol, estado y operación accesibles | Teclado, lector de pantalla e inspección |
| Idioma | Idioma principal de la página declarado correctamente | Revisar atributo `lang` |
| Contenido y legibilidad | Textos comprensibles, instrucciones claras y consistencia visual | Revisión manual |

Evaluar tomando WCAG 2.1 nivel AA como referencia, tal como plantea el proyecto. No declarar conformidad total si no se ha realizado una evaluación suficiente de todos los criterios aplicables.

## 3.3. Herramientas de evaluación

Utilizar herramientas disponibles y compatibles con el entorno, por ejemplo:

- Lighthouse (auditoría de accesibilidad).
- axe DevTools o axe-core.
- WAVE, cuando sea posible.
- Accessibility Tree o árbol de accesibilidad del navegador.
- Lector de pantalla disponible en el sistema operativo.
- Herramientas de inspección de contraste.
- DevTools del navegador para revisar DOM, roles, nombres accesibles y foco.

Las herramientas automáticas no sustituyen las pruebas manuales. Registrar nombre y versión de la herramienta, página evaluada, fecha, configuración y resultados.

## 3.4. Pruebas manuales mínimas

Realizar en un entorno de prueba:

1. Abrir la página principal y navegar solo con teclado.
2. Recorrer el menú y comprobar el orden del foco.
3. Entrar al catálogo, seleccionar un producto y utilizar los controles.
4. Añadir un producto al carrito sin utilizar el ratón.
5. Completar un formulario con datos de prueba y provocar errores de validación.
6. Comprobar que los errores se anuncian y se pueden identificar.
7. Abrir y cerrar diálogos o menús mediante teclado.
8. Revisar el contenido con un lector de pantalla, si está disponible.
9. Comprobar el zoom y la adaptación a distintos tamaños.
10. Ejecutar una auditoría automática en las páginas principales.

No completar una compra real ni iniciar un cobro real para estas pruebas.

## 3.5. Evidencias que se deben capturar

Guardar capturas legibles y sin datos personales reales:

- Página principal con la estructura de navegación.
- Catálogo o ficha de producto mostrando controles accesibles.
- Formulario con etiquetas y mensajes de validación.
- Navegación por teclado con el foco visible.
- Resultado de Lighthouse o herramienta equivalente.
- Resultado de análisis de contraste.
- Vista móvil o con zoom, si aporta evidencia.
- Árbol de accesibilidad o inspección de un componente relevante.

Cada captura debe tener un pie de figura que indique pantalla, prueba, resultado y fecha. No utilizar capturas decorativas que no demuestren el criterio evaluado.

## 3.6. Contenido que debe redactarse en el informe

- Criterios de accesibilidad incorporados al diseño.
- Pantallas y componentes evaluados.
- Herramientas y procedimientos utilizados.
- Resultados comprobados.
- Incidencias detectadas y criterios que no pudieron verificarse.
- Evidencias gráficas relacionadas.

**Entregable:** tabla de evaluación de accesibilidad con columnas: criterio, pantalla/componente, método, resultado, observación, evidencia y estado.

---

# 4. Apartado 4.5. Implementación y Desarrollo del Sistema

## Objetivo del análisis

Explicar cómo se materializó el diseño del proyecto en código: tecnologías, estructura del repositorio, capas, módulos, persistencia e integraciones. Evitar repetir la descripción conceptual de la arquitectura del punto 4.2.

## 4.5.1. Tecnologías y Herramientas de Desarrollo

Analizar:

- Framework y versión del frontend.
- Framework y versión del backend.
- Lenguaje y versión del runtime.
- Gestor de paquetes y lockfile.
- Motor y versión de la base de datos.
- ORM y versión.
- Librerías de autenticación, validación, interfaz y comunicación.
- Herramientas de desarrollo, control de versiones y colaboración.
- Herramientas de pruebas, calidad y documentación.
- Servicios externos conectados.

**Verificar:** dependencias reales, versiones y uso en el código. Diferenciar dependencias de producción y de desarrollo.

**Evidencias:** archivos de manifiesto sin secretos, estructura de carpetas, documentación de herramientas y capturas del sistema en ejecución.

## 4.5.2. Implementación de la Arquitectura Hexagonal

Comprobar si el código realmente aplica la separación descrita en el proyecto.

Analizar:

- Núcleo de dominio: entidades, objetos de valor, reglas e invariantes.
- Capa de aplicación: casos de uso, servicios de aplicación y coordinación.
- Puertos de entrada: contratos que exponen operaciones al exterior.
- Puertos de salida: contratos para persistencia y servicios externos.
- Adaptadores de entrada: controladores HTTP, resolutores u otros puntos de entrada.
- Adaptadores de salida: repositorios, pasarelas de pago, autenticación externa y otros servicios.
- Inyección de dependencias y composición de componentes.
- Dirección de dependencias entre capas.
- Acoplamiento del dominio con frameworks o infraestructura.
- Manejo de errores y transacciones.

**Comprobación:** seleccionar al menos dos flujos relevantes —por ejemplo, creación de pedido y confirmación de pago— y rastrear su recorrido desde la entrada hasta el dominio y los adaptadores.

**Evidencias:**

- Árbol de carpetas con las capas identificadas.
- Diagrama real de componentes/capas derivado del código.
- Fragmentos breves de código que demuestren interfaces, casos de uso y adaptadores.
- Trazabilidad de un flujo funcional.
- Inventario y análisis de patrones GoF realmente identificados, con diagramas explicativos y sin código fuente.

No llamar “arquitectura hexagonal implementada” a una simple separación de carpetas si no existen límites y dependencias coherentes.

## 4.5.3. Desarrollo de los Módulos Funcionales

Construir una matriz de módulos basada en el alcance del informe y verificar cada función en el código y en la interfaz.

| Módulo | Elementos que se deben comprobar |
|---|---|
| Autenticación y usuarios | Registro, inicio/cierre de sesión, recuperación, roles y permisos |
| Catálogo | Productos, categorías, marcas, imágenes, búsqueda y filtros |
| Carrito y checkout | Alta, modificación y eliminación de ítems, validaciones y totales |
| Pedidos y ventas | Creación, estados, detalles, historial y cancelación |
| Pagos | Creación de intención, confirmación, errores, reembolso si está contemplado |
| Inventario y Kardex | Stock disponible/reservado, entradas, salidas y trazabilidad |
| Compras y proveedores | Registro de proveedores, órdenes y recepción de mercadería |
| Logística | Retiro en tienda, datos de envío, seguimiento y estados |
| Comprobantes internos | Generación, correlativos, consulta y anulación |
| Reseñas y cupones | Registro, moderación, reglas de aplicación y vigencia |
| Ayuda social | Publicación y administración de equipos reacondicionados, si está implementada |
| Notificaciones y auditoría | Eventos registrados, destinatarios, trazabilidad y consulta |

Para cada módulo registrar:

- Funcionalidades previstas en el documento.
- Funcionalidades encontradas en el código.
- Rutas o endpoints relacionados.
- Componentes frontend relacionados.
- Servicios, casos de uso y repositorios.
- Tablas/modelos de datos involucrados.
- Validaciones y permisos.
- Estado real de implementación.
- Evidencia visual o técnica.

No asumir que un módulo funciona porque existe una pantalla o una ruta. Ejecutar una comprobación funcional segura cuando sea posible.

## 4.5.4. Integración de Servicios Externos

Comprobar, si corresponde:

### Google
- Flujo de autenticación utilizado.
- Configuración de callback/redirect URI.
- Validación del resultado de autenticación.
- Vinculación de identidad con la cuenta local.
- Manejo de errores y cuentas existentes.
- Protección de secretos y configuración por entorno.

### Stripe
- Modo de prueba frente a modo producción.
- Creación de intención/sesión de pago.
- Confirmación asíncrona mediante webhook.
- Validación de firma del webhook.
- Idempotencia y prevención de eventos duplicados.
- Correspondencia entre pago y pedido.
- Manejo de pagos fallidos, pendientes y reembolsos, si están implementados.

### Otros servicios
Identificar correo, almacenamiento, monitoreo, analítica u otros servicios presentes en el código.

**Evidencias:** configuración con valores secretos ocultos, flujo de prueba en sandbox, logs sanitizados y capturas de estados de prueba. Nunca efectuar pagos reales.

## 4.5.5. Implementación de la Base de Datos

Analizar:

- Esquema actual y modelos definidos.
- Correspondencia entre modelos ORM y tablas reales.
- Claves primarias y foráneas.
- Relaciones y restricciones.
- Índices y restricciones de unicidad.
- Campos obligatorios, valores por defecto y estados.
- Migraciones existentes y orden de aplicación.
- Seeders o datos iniciales.
- Transacciones para operaciones críticas.
- Estrategias de concurrencia de inventario.
- Política de borrado lógico o físico.
- Auditoría e historial de cambios.
- Separación de datos por tenant, si está implementada.

**Pruebas relevantes:**

- Crear y consultar un registro de prueba.
- Verificar restricciones de relaciones.
- Comprobar que una operación transaccional fallida no deje datos parciales.
- Revisar cómo se evita reservar o vender más unidades de las disponibles.
- Comprobar la trazabilidad de entradas, reservas y salidas de inventario.

Realizar estas pruebas exclusivamente en una base de datos desechable o de desarrollo. No ejecutar scripts destructivos sobre la base de datos que contiene información que deba conservarse.

**Evidencias:** diagrama actualizado generado desde el esquema real, migraciones relevantes, capturas de consultas con datos ficticios y resultados de pruebas.

## 4.5.6. Identificación y Análisis de Patrones de Diseño GoF

### Objetivo del análisis

Inspeccionar el código y el comportamiento del sistema para identificar qué patrones de diseño GoF (Gang of Four) se utilizan realmente, explicar cómo se aplican dentro de DataComp y qué problema resuelven. El análisis debe basarse en implementaciones existentes, no en patrones que sería conveniente agregar.

**No incluir código fuente en este subapartado.** La explicación debe ser conceptual y técnica, apoyada en diagramas, tablas, flujos y referencias a componentes o archivos del proyecto. Se pueden indicar nombres de clases, módulos, servicios, interfaces o rutas como referencias de trazabilidad, pero no pegar bloques de código ni presentar fragmentos de programación.

### 4.5.6.1. Inspección para identificar patrones

Revisar el repositorio completo, especialmente:

- Servicios y casos de uso del backend.
- Controladores, módulos y mecanismos de inyección de dependencias.
- Repositorios y adaptadores de persistencia.
- Integraciones con Stripe, Google y otros servicios externos.
- Gestión de eventos, webhooks, notificaciones y procesos asíncronos.
- Creación y configuración de objetos.
- Validaciones, reglas de negocio y manejo de estados.
- Componentes reutilizables del frontend, cuando corresponda.
- Pruebas unitarias y de integración que permitan entender las colaboraciones entre componentes.

Buscar evidencias de patrones GoF de las tres familias:

**Creacionales**
- Factory Method.
- Abstract Factory.
- Builder.
- Prototype.
- Singleton.

**Estructurales**
- Adapter.
- Bridge.
- Composite.
- Decorator.
- Facade.
- Flyweight.
- Proxy.

**De comportamiento**
- Chain of Responsibility.
- Command.
- Interpreter.
- Iterator.
- Mediator.
- Memento.
- Observer.
- State.
- Strategy.
- Template Method.
- Visitor.

La lista es una guía de inspección, no una lista de patrones que deban atribuirse al sistema. Identificar únicamente los patrones cuya estructura e intención puedan demostrarse con evidencia.

### 4.5.6.2. Criterios para confirmar un patrón

Para cada patrón candidato:

1. Identificar los componentes que participan y sus responsabilidades.
2. Describir cómo colaboran durante un flujo real del sistema.
3. Comparar esa colaboración con la intención y estructura del patrón GoF.
4. Verificar que no se esté confundiendo una característica del framework, una convención o una simple separación por capas con un patrón GoF.
5. Determinar si se trata de una aplicación explícita del patrón o de una semejanza parcial.
6. Registrar la evidencia que permite sostener la identificación.

No etiquetar automáticamente como GoF los conceptos de arquitectura hexagonal, MVC, arquitectura por capas, inyección de dependencias, repositorio o DTO. Algunos pueden relacionarse con patrones o utilizar mecanismos similares, pero debe justificarse con precisión si existe un patrón GoF concreto. Por ejemplo, un adaptador de infraestructura solo debe clasificarse como **Adapter** cuando efectivamente convierte una interfaz en otra esperada por el sistema.

### 4.5.6.3. Patrones que conviene revisar con especial atención en DataComp

Examinar especialmente, sin dar por hecho que estén implementados:

- **Adapter:** posible desacoplamiento de Stripe, Google, persistencia u otros proveedores externos respecto de los casos de uso.
- **Strategy:** posible selección intercambiable de modalidades de pago, despacho, cálculo o validación cuando existan algoritmos alternativos encapsulados.
- **Factory Method / Abstract Factory:** posible creación centralizada de adaptadores, proveedores o componentes según configuración o contexto.
- **Facade:** posible punto de acceso simplificado a operaciones que coordinan varios servicios o subsistemas.
- **Observer:** posible notificación de cambios de estado, eventos de pedidos, inventario o confirmaciones asíncronas.
- **Command:** posible encapsulamiento de operaciones administrativas o casos de uso como acciones independientes.
- **State:** posible comportamiento asociado a estados de pedido, pago o envío, si las transiciones y reglas están encapsuladas como estados.
- **Decorator:** posible incorporación dinámica de responsabilidades a servicios o componentes sin modificar su estructura base.
- **Proxy:** posible intermediación para controlar acceso, carga diferida o comunicación con un recurso.
- **Template Method:** posible definición de un flujo general con pasos especializados, si el sistema utiliza herencia y redefinición de etapas.

Estos son candidatos de revisión basados en los procesos descritos en el proyecto. El agente debe confirmar si existen, descartar los que no correspondan y detectar otros patrones que encuentre.

### 4.5.6.4. Información que se debe documentar por cada patrón identificado

Para cada patrón confirmado, redactar:

- **Nombre del patrón y familia:** creacional, estructural o de comportamiento.
- **Propósito general:** qué problema de diseño resuelve el patrón.
- **Ubicación en DataComp:** módulo, capa y componentes donde se observa.
- **Problema concreto del sistema:** necesidad que motivó o justifica su uso.
- **Aplicación en el sistema:** explicación paso a paso de cómo colaboran los componentes, sin mostrar código.
- **Responsabilidades de los participantes:** qué función cumple cada componente involucrado.
- **Motivo de utilización:** por qué resulta adecuado para ese proceso.
- **Beneficios observables:** desacoplamiento, extensibilidad, reutilización, control de dependencias, facilidad de pruebas u otros que se puedan justificar.
- **Consecuencias o limitaciones:** complejidad añadida, más componentes, indirección, mantenimiento u otros costes reales.
- **Relación con la arquitectura:** cómo se integra con las capas, puertos, adaptadores y casos de uso ya descritos.
- **Evidencia:** archivos o componentes revisados, flujo funcional, prueba o diagrama que sustente la identificación.
- **Nivel de aplicación:** completo, parcial o semejanza conceptual, con justificación.

### 4.5.6.5. Tabla de análisis de patrones GoF

Elaborar una tabla como la siguiente y completarla solo con patrones verificados:

| Patrón GoF | Familia | Módulo o proceso | Componentes participantes | Cómo se aplica en DataComp | Para qué se utiliza | Beneficios y consecuencias | Evidencia | Nivel |
|---|---|---|---|---|---|---|---|---|
| Completar con hallazgos reales | Completar | Completar | Completar | Explicar sin código | Completar | Completar | Ruta, diagrama o prueba | Completo/Parcial |

Añadir una fila por cada patrón confirmado. Si no se encuentra evidencia suficiente, no inventar una fila positiva: indicar expresamente que no se identificó o que no pudo confirmarse.

### 4.5.6.6. Diagramas y evidencias recomendadas

En lugar de incluir código, elaborar cuando aporte claridad:

- Diagrama de colaboración o UML simplificado para cada patrón importante.
- Diagrama de secuencia que muestre cómo interactúan los participantes.
- Diagrama de componentes que señale el patrón dentro del módulo.
- Flujo de negocio donde se observe el uso del patrón.
- Captura de la estructura del proyecto o del explorador de símbolos, sin mostrar código ni secretos, cuando ayude a localizar los componentes.
- Referencias precisas a archivos, clases, interfaces o métodos como evidencia técnica interna para el equipo.

Las figuras deben representar el diseño encontrado en el sistema, no una arquitectura idealizada. Identificar cada figura con título, descripción y fuente de evidencia.

### 4.5.6.7. Qué hacer si no se identifican patrones

Si no se encuentra ningún patrón GoF verificable:

- Declarar que no se identificó evidencia suficiente de patrones GoF explícitos.
- Explicar qué áreas se inspeccionaron.
- Diferenciar patrones GoF de otros estilos, principios o mecanismos arquitectónicos.
- No forzar la clasificación de componentes como patrones.
- Señalar, como observación técnica separada, oportunidades de refactorización solo si están respaldadas por problemas reales.

**Entregable:** inventario de patrones GoF efectivamente identificados, análisis individual de cada patrón, tabla comparativa y diagramas explicativos sin fragmentos de código.

## 4.5.7. Resultado del apartado

Preparar:

- Inventario de tecnologías y versiones.
- Diagrama de implementación real.
- Matriz de módulos y estado de implementación.
- Descripción de los flujos funcionales principales.
- Evidencias de código y de ejecución.
- Diferencias entre diseño documentado e implementación encontrada.

---

# 5. Apartado 4.6. Pruebas y Validación del Sistema

## Objetivo del análisis

Demostrar, mediante casos de prueba reproducibles, qué funcionalidades trabajan correctamente y cuáles presentan incidencias. No inventar porcentajes de éxito ni declarar que el sistema está validado sin ejecutar las pruebas.

## 4.6.1. Pruebas Funcionales

Preparar casos de prueba para los procesos principales.

| ID | Caso de prueba | Resultado esperado |
|---|---|---|
| PF-01 | Registro de cliente con datos válidos | Se crea la cuenta y se confirma el resultado |
| PF-02 | Inicio de sesión con credenciales válidas | Se inicia sesión con el rol correspondiente |
| PF-03 | Acceso a una función restringida como cliente | El sistema deniega el acceso no autorizado |
| PF-04 | Búsqueda y filtrado de productos | Se muestran resultados acordes con los filtros |
| PF-05 | Añadir, modificar y quitar productos del carrito | El carrito refleja correctamente los cambios |
| PF-06 | Checkout con datos válidos | Se validan datos y se crea el pedido según el flujo implementado |
| PF-07 | Checkout con stock insuficiente | Se impide continuar o se informa la indisponibilidad |
| PF-08 | Reserva de inventario | Se actualiza la cantidad reservada sin generar sobreventa |
| PF-09 | Pago de prueba aprobado | El pedido cambia al estado correspondiente tras confirmación válida |
| PF-10 | Pago de prueba rechazado | Se registra el resultado y no se confirma indebidamente el pedido |
| PF-11 | Webhook duplicado o repetido | No se duplica el efecto de la operación |
| PF-12 | Registro de compra a proveedor | Se crea la operación con sus detalles |
| PF-13 | Recepción de mercadería | Se actualiza stock y Kardex una sola vez |
| PF-14 | Preparación y despacho | Se registra la modalidad y el estado de entrega |
| PF-15 | Consulta de pedido por cliente | El cliente consulta únicamente sus pedidos |
| PF-16 | Generación de comprobante interno | Se genera el documento interno según las reglas configuradas |
| PF-17 | Cancelación de pedido | Se aplica la regla correspondiente a reserva y pago |
| PF-18 | Permisos administrativos | Solo los roles autorizados realizan operaciones administrativas |

Adaptar o retirar los casos que no correspondan a funcionalidades realmente implementadas. Añadir casos para funciones adicionales encontradas en el sistema.

Para cada caso registrar:

- ID y nombre.
- Objetivo.
- Precondiciones.
- Datos de prueba ficticios.
- Pasos exactos.
- Resultado esperado.
- Resultado obtenido.
- Estado: aprobado, fallido, bloqueado o no ejecutado.
- Evidencia.
- Incidencia asociada, si existe.

## 4.6.2. Pruebas de Integración

Comprobar la interacción entre:

- Frontend y API backend.
- Backend y PostgreSQL.
- ORM y base de datos.
- Backend y Google, si está configurado.
- Backend y Stripe en sandbox.
- Webhook y actualización de pedidos/pagos.
- Servicios de inventario y pedidos.
- Servicios de notificaciones, correo o almacenamiento, si existen.

Revisar códigos HTTP, contratos de datos, validaciones, errores, tiempos de espera y consistencia de los registros.

**Evidencias:** resultados de pruebas automatizadas, solicitudes/respuestas sin tokens ni datos privados y logs sanitizados.

## 4.6.3. Pruebas de Seguridad

Realizar pruebas controladas y no destructivas:

- Acceso a endpoints sin autenticación.
- Acceso a funciones administrativas con rol de cliente.
- Acceso a recursos pertenecientes a otro usuario.
- Validación de entradas y datos inesperados.
- Manejo de errores sin revelar información interna.
- Almacenamiento seguro de contraseñas.
- Expiración y validación de sesiones/tokens.
- CORS y configuración de cabeceras relevantes.
- Protección de secretos en repositorio y logs.
- Verificación de firma de webhooks.
- Protección frente a repetición de eventos.
- Revisión de dependencias con vulnerabilidades conocidas.

No realizar explotación, fuerza bruta, pruebas de denegación de servicio ni escaneos agresivos. Limitar la evaluación a un entorno autorizado.

## 4.6.4. Pruebas de Rendimiento

Definir primero un escenario y una carga de prueba razonable. Evaluar, cuando sea posible:

- Tiempo de respuesta de la página principal y catálogo.
- Tiempo de respuesta de endpoints de consulta.
- Tiempo de respuesta de operaciones de escritura.
- Comportamiento con concurrencia controlada.
- Consultas lentas y uso de índices.
- Uso de CPU, memoria y conexiones de base de datos.
- Comportamiento de inventario con operaciones simultáneas.

Registrar herramienta, configuración, número de usuarios virtuales, duración, entorno, resultados y limitaciones. No presentar resultados de una máquina local como si fueran métricas de producción.

## 4.6.5. Validación de Accesibilidad Web

Consolidar los resultados del apartado 4.4.2 y presentar una matriz de evaluación. Evitar duplicar todas las capturas: referenciar las evidencias del apartado de interfaz cuando sean las mismas.

## 4.6.6. Resumen de resultados de pruebas

Crear una tabla consolidada:

| Tipo de prueba | Casos ejecutados | Aprobados | Fallidos | Bloqueados | Observaciones |
|---|---:|---:|---:|---:|---|
| Funcionales | Completar | Completar | Completar | Completar | Completar |
| Integración | Completar | Completar | Completar | Completar | Completar |
| Seguridad | Completar | Completar | Completar | Completar | Completar |
| Rendimiento | Completar | Completar | Completar | Completar | Completar |
| Accesibilidad | Completar | Completar | Completar | Completar | Completar |

Los valores deben calcularse únicamente a partir de los casos registrados. Explicar qué pruebas no pudieron ejecutarse y por qué.

**Entregables del apartado:**

- Plan y matriz de casos de prueba.
- Evidencias de ejecución.
- Resumen de resultados.
- Registro de defectos y recomendaciones técnicas.
- Conclusión limitada a lo efectivamente probado.

---

# 6. Apartado 4.7. Despliegue e Implementación en la Nube

## Objetivo del análisis

Documentar cómo se prepara, publica y verifica la plataforma en el entorno cloud o de alojamiento utilizado. Distinguir entre despliegue local, entorno de pruebas y producción.

## 4.7.1. Preparación del Entorno de Producción

Inspeccionar:

- Variables de entorno requeridas por frontend y backend.
- Separación de configuración por entorno.
- URLs y orígenes permitidos.
- Configuración de CORS.
- Configuración de conexión a base de datos.
- Configuración de autenticación y callbacks.
- Configuración de pasarela de pago.
- Configuración de logs y monitoreo.
- Comandos de compilación y arranque.
- Migraciones y procedimiento de inicialización.

Crear una tabla de variables **solo con nombres y finalidad**, nunca con valores secretos.

## 4.7.2. Contenerización de la Aplicación

Comprobar si existen contenedores para los componentes:

- Frontend.
- Backend.
- Base de datos, si se ejecuta en contenedor.
- Servicios auxiliares, si existen.

Revisar:

- Dockerfile y etapas de construcción.
- Imagen base y versiones.
- Uso de usuario no privilegiado.
- Archivos excluidos mediante `.dockerignore`.
- Puertos expuestos.
- Healthchecks.
- Persistencia de datos mediante volúmenes.
- Redes y comunicación entre servicios.
- Gestión de variables y secretos.
- Configuración de Docker Compose.

Si no existe contenerización, registrar el estado como no implementado y describir qué componentes requerirían contenerización. No crearla ni afirmar que existe sin autorización.

**Evidencias:**

- Dockerfile y Compose sin credenciales.
- Resultado de construcción de imagen.
- Salida de `docker compose ps` o comando equivalente.
- Logs de inicio sanitizados.
- Captura de la aplicación funcionando en el entorno levantado.

## 4.7.3. Configuración de la Infraestructura Cloud

Identificar el proveedor y los servicios realmente utilizados:

- Hosting del frontend.
- Hosting del backend/API.
- Servicio de base de datos.
- Almacenamiento de archivos.
- Registro de imágenes de contenedor.
- Red, firewall y reglas de acceso.
- Balanceador o proxy inverso, si existe.
- Monitoreo y logs.
- Región y ubicación de los recursos.

El informe original menciona Vercel, Render y Supabase como recursos considerados. Comprobar si son los servicios efectivamente utilizados o si la infraestructura cambió. No sustituir la configuración real por una arquitectura sugerida.

Para cada recurso registrar servicio, propósito, entorno, región si se conoce, configuración relevante y evidencia. No mostrar identificadores sensibles ni datos de acceso.

## 4.7.4. Dominio y Seguridad HTTPS

Comprobar:

- Dominio configurado y resolución DNS.
- Certificado TLS vigente.
- Redirección HTTP a HTTPS.
- Configuración de dominio del frontend y API.
- Cookies seguras, si se utilizan.
- Cabeceras de seguridad relevantes.
- Ausencia de contenido mixto.
- Configuración de CORS con orígenes concretos.

No publicar dominios internos ni endpoints administrativos sensibles en el documento público.

## 4.7.5. Verificación del Despliegue

Ejecutar comprobaciones de disponibilidad:

- Página principal accesible.
- Frontend carga recursos correctamente.
- API responde en la ruta de salud, si existe.
- Backend se conecta a la base de datos.
- Inicio de sesión de prueba.
- Consulta de catálogo.
- Operaciones de prueba no destructivas.
- Integraciones en modo sandbox.
- Logs sin errores críticos.
- Persistencia de datos tras reinicio, si aplica.
- Healthchecks y monitoreo disponibles.

No realizar operaciones que generen cargos, envíos reales o modificaciones de datos de clientes.

## 4.7.6. Flujo de publicación y CI/CD

Si existe automatización, analizar:

- Disparadores del pipeline.
- Etapas de instalación, lint, pruebas y build.
- Construcción y publicación de imágenes.
- Despliegue automático o manual.
- Gestión de secretos.
- Aprobaciones y protección de ramas.
- Estrategia de rollback.
- Resultado de ejecuciones recientes.

Si no existe CI/CD, documentar el proceso manual actual y señalarlo como tal. No inventar un pipeline.

## 4.7.7. Evidencias que se deben capturar

- Vista general del servicio desplegado, ocultando identificadores sensibles.
- Estado de ejecución de frontend y backend.
- Resultado de healthcheck.
- Sitio accesible mediante HTTPS.
- Pipeline exitoso, si existe.
- Contenedores en ejecución, si aplica.
- Logs sanitizados de arranque.
- Prueba funcional realizada contra el entorno desplegado.

**Entregable:** diagrama de despliegue real, tabla de servicios cloud, procedimiento de publicación, comprobaciones y evidencias.

---

# 7. Apartado 4.8. Seguridad y Protección de la Información

## Objetivo del análisis

Describir los controles de seguridad que están implementados y comprobarlos. Este apartado debe complementar los requisitos no funcionales del punto 4.2.2, no repetirlos literalmente.

## 4.8.1. Autenticación y Autorización de Usuarios

Analizar:

- Método de autenticación local.
- Hash de contraseñas y algoritmo utilizado.
- Política de contraseñas, si existe.
- Emisión, firma, expiración y validación de tokens.
- Manejo de refresh tokens, si existen.
- Cierre de sesión e invalidación.
- Protección de rutas y endpoints.
- Separación entre Cliente y Administrador.
- Gestión de permisos y privilegios.
- Recuperación de contraseña.
- Autenticación con Google, si está activa.

**Pruebas:** acceder sin sesión, con sesión vencida, con rol incorrecto y a recursos de otro usuario, utilizando cuentas ficticias.

## 4.8.2. Protección de Datos y Credenciales

Revisar:

- Secretos y variables de entorno.
- Ausencia de credenciales en Git.
- Protección de archivos de configuración.
- Cifrado en tránsito mediante HTTPS.
- Protección de información sensible en reposo, cuando aplique.
- Datos personales incluidos en logs.
- Mensajes de error y trazas.
- Política de retención y eliminación de información.
- Exposición de datos en respuestas de API.

No copiar secretos al informe ni a las capturas. Si se encuentra una credencial expuesta, reportar ubicación y tipo sin reproducir su valor.

## 4.8.3. Control de Acceso y Gestión de Roles

Comprobar:

- Matriz de roles y permisos real.
- Autorización en backend, no solamente ocultamiento de botones en frontend.
- Protección de endpoints administrativos.
- Propiedad de pedidos, carritos y datos del cliente.
- Validación de permisos en operaciones críticas.
- Registro de operaciones administrativas.

Preparar una matriz:

| Funcionalidad | Cliente | Administrador | Resultado comprobado |
|---|---|---|---|
| Consultar catálogo | Completar | Completar | Completar |
| Gestionar productos | Completar | Completar | Completar |
| Consultar pedido propio | Completar | Completar | Completar |
| Consultar pedido ajeno | Completar | Completar | Completar |
| Gestionar inventario | Completar | Completar | Completar |
| Gestionar usuarios/roles | Completar | Completar | Completar |

Completar la matriz de acuerdo con los permisos reales, no con permisos supuestos.

## 4.8.4. Aislamiento de Información Multi-tenant

Este punto requiere especial atención porque el proyecto se presenta como SaaS multi-tenant.

Primero determinar si el sistema tiene realmente entidades o mecanismos de tenant. Buscar:

- Identificador de tenant en modelos y tablas.
- Relación entre usuarios, comercios y tenant.
- Resolución del tenant por petición, dominio o sesión.
- Filtros obligatorios en consultas.
- Restricciones de base de datos.
- Separación de archivos y recursos.
- Aislamiento en caché, colas y tareas asíncronas.
- Gestión de usuarios con acceso a uno o varios tenants.
- Pruebas automatizadas de aislamiento.

**Prueba controlada de aislamiento:**

1. Preparar dos tenants ficticios A y B en una base de datos de pruebas, si la funcionalidad existe.
2. Crear un usuario de prueba para cada tenant.
3. Registrar datos identificables y ficticios en cada tenant.
4. Autenticarse como usuario A e intentar consultar únicamente recursos de A.
5. Intentar acceder a un identificador de recurso perteneciente a B.
6. Repetir desde el usuario B.
7. Comprobar consultas, respuestas y logs.
8. Confirmar que no existe lectura ni modificación cruzada.

Si no existe soporte multi-tenant real, no ejecutar una prueba ficticia ni declarar aislamiento. Documentar que el enfoque multi-tenant está descrito en el diseño, pero no se encontró evidencia de implementación, si ese fuera el resultado.

No utilizar datos de clientes reales para esta prueba.

## 4.8.5. Respaldo y Recuperación de Datos

Inspeccionar:

- Mecanismo de backup configurado.
- Frecuencia y retención.
- Ubicación de copias.
- Cifrado y control de acceso.
- Responsable o automatización.
- Procedimiento documentado de restauración.
- Recuperación de archivos y base de datos.
- Monitoreo de fallos de backup.
- Objetivos RPO/RTO, únicamente si están definidos.

**Prueba de restauración:**

- Solo en un entorno aislado y con una copia autorizada.
- Verificar integridad y disponibilidad de los datos restaurados.
- Registrar duración y errores.
- No restaurar sobre la base de datos productiva.
- No afirmar que existe un backup probado si únicamente se encontró una configuración o una política.

## 4.8.6. Registro y Auditoría de Eventos

Comprobar:

- Eventos críticos que se registran.
- Identidad del usuario que ejecutó la acción.
- Fecha y hora.
- Entidad afectada.
- Acción realizada.
- Resultado de la operación.
- Protección contra alteración no autorizada.
- Acceso a los registros.
- Ausencia de contraseñas, tokens o datos sensibles en logs.

Revisar ejemplos de cambios de productos, inventario, pedidos, pagos y roles, si están contemplados.

## 4.8.7. Resultado del apartado

Preparar:

- Matriz de controles de seguridad.
- Matriz de permisos.
- Resultado de pruebas de acceso.
- Evaluación de aislamiento multi-tenant.
- Descripción de protección de credenciales.
- Procedimiento y evidencia de backup/restauración, si existe.
- Incidencias y controles pendientes.

---

# 8. Protocolo de capturas y gestión de evidencias

Las capturas deben demostrar que una revisión o prueba se realizó realmente. No se deben generar imágenes ficticias, editar resultados ni usar capturas de referencia como si fueran del sistema.

## 8.1. Organización de evidencias

Crear una carpeta de trabajo con esta estructura:

```text
evidencias/
├── 00_reconocimiento/
│   ├── estructura_repositorio.png
│   ├── version_commit.png
│   └── tecnologias_configuracion.png
├── 44_02_accesibilidad/
│   ├── navegacion_teclado.png
│   ├── formulario_validacion.png
│   ├── lighthouse_accesibilidad.png
│   ├── contraste.png
│   └── vista_responsive.png
├── 45_implementacion/
│   ├── arquitectura_carpetas.png
│   ├── flujo_caso_uso_codigo.png
│   ├── modulos_sistema.png
│   └── base_datos_esquema.png
├── 46_pruebas/
│   ├── pruebas_funcionales/
│   ├── pruebas_integracion/
│   ├── pruebas_seguridad/
│   ├── pruebas_rendimiento/
│   └── resultados/
├── 47_despliegue/
│   ├── contenedores_estado.png
│   ├── servicio_cloud_estado.png
│   ├── https_verificacion.png
│   └── pipeline_ci_cd.png
└── 48_seguridad/
    ├── control_roles.png
    ├── prueba_acceso_denegado.png
    ├── aislamiento_tenant.png
    └── backup_restauracion.png
```

Crear únicamente las carpetas y archivos que correspondan a evidencias realmente obtenidas. No dejar imágenes vacías ni nombres de capturas como evidencia de una prueba no ejecutada.

## 8.2. Requisitos de cada captura

Cada imagen debe:

- Ser una captura directa del sistema, herramienta o terminal utilizada.
- Ser legible y mostrar el elemento relevante.
- Corresponder a la versión y entorno indicados.
- Evitar datos reales personales y secretos.
- Tener un nombre descriptivo.
- Tener un registro asociado que explique qué demuestra.

Formato recomendado para el nombre:

`[apartado]_[prueba]_[resultado]_[AAAAMMDD].png`

Ejemplo: `46_pf05_carrito_aprobado_20261204.png`.

## 8.3. Registro maestro de evidencias

Mantener un archivo `evidencias/INDICE_EVIDENCIAS.md` con esta tabla:

| ID | Archivo | Apartado | Prueba/elemento | Entorno | Fecha | Resultado | Qué demuestra |
|---|---|---|---|---|---|---|---|
| EV-001 | Ruta de la captura | 4.4.2 | Navegación por teclado | Local | Fecha real | Aprobado/Fallido | Descripción |
| EV-002 | Ruta de la captura | 4.6.1 | Caso PF-01 | Pruebas | Fecha real | Estado | Descripción |

Añadir herramienta y versión cuando la evidencia provenga de una auditoría automatizada.

## 8.4. Cuándo no tomar una captura

No es necesario capturar cada archivo de código o cada comando. Para evidencia técnica puede ser más útil conservar:

- Nombre y ruta del archivo.
- Fragmento de código pertinente.
- Resultado del comando.
- Log sanitizado.
- Informe HTML/JSON de la herramienta.
- Referencia al commit analizado.

Las capturas se deben reservar para interfaces, resultados visuales, paneles de servicios, auditorías y pruebas cuyo resultado se comprenda mejor visualmente.

---

# 9. Entregables que debe producir el agente

Al finalizar el análisis, entregar:

1. **Informe de reconocimiento:** estructura, tecnologías, versiones, commit y entorno analizado.
2. **Matriz de implementación:** funcionalidades del documento frente a funcionalidades verificadas en el sistema.
3. **Apartado 4.4.2:** diseño y validación de interfaces accesibles.
4. **Apartado 4.5:** implementación y desarrollo del sistema, incluyendo identificación y análisis de patrones GoF sin incluir código.
5. **Apartado 4.6:** pruebas y validación con casos ejecutados y resultados reales.
6. **Apartado 4.7:** despliegue e infraestructura real.
7. **Apartado 4.8:** seguridad, permisos, multi-tenancy y respaldo.
8. **Carpeta de evidencias:** capturas, informes de herramientas y logs sanitizados.
9. **Índice de evidencias:** relación entre cada evidencia y el texto que respalda.
10. **Registro de hallazgos:** defectos, diferencias respecto al documento, funcionalidades incompletas y pruebas bloqueadas.

## 9.1. Formato de redacción para cada apartado

Cada apartado del capítulo debe tener:

1. **Descripción breve:** qué se desarrolló o evaluó.
2. **Procedimiento:** cómo se implementó o comprobó.
3. **Resultados:** qué se encontró o qué ocurrió durante la prueba.
4. **Tabla o figura:** solo cuando aporte información relevante.
5. **Evidencia:** referencia a la captura, código o resultado que respalda lo afirmado.

Redactar en lenguaje técnico claro, directo y natural. Evitar párrafos genéricos, repeticiones y afirmaciones promocionales.

## 9.2. Formato del registro de hallazgos

| ID | Apartado | Hallazgo | Evidencia | Impacto | Estado | Acción sugerida |
|---|---|---|---|---|---|---|
| H-001 | 4.5 | Describir el hallazgo real | Archivo/captura/log | Alto/Medio/Bajo | Abierto/Resuelto | Acción concreta |

No modificar el sistema para cerrar hallazgos sin autorización.

## 9.3. Criterios de aceptación

El trabajo se considera documentado cuando:

- Cada afirmación técnica relevante tiene respaldo en código, configuración, prueba o evidencia.
- Las tecnologías y versiones coinciden con el repositorio revisado.
- Se distingue lo implementado de lo propuesto.
- Los casos de prueba incluyen pasos y resultados reales.
- Las capturas son auténticas, legibles y están relacionadas con el contenido.
- No se exponen secretos ni datos personales.
- Los resultados de rendimiento y accesibilidad indican herramienta, entorno y método.
- El despliegue descrito corresponde a la infraestructura real.
- El aislamiento multi-tenant se verifica o se declara expresamente no comprobado/no implementado.
- No se altera información productiva.
- Los apartados nuevos complementan, sin duplicar, los puntos 4.1 a 4.4 existentes.

---

# 10. Instrucción final para ejecutar el trabajo

Sigue este orden:

1. Reconoce el repositorio y confirma qué versión del sistema estás analizando.
2. Contrasta la documentación del proyecto con el código y la aplicación.
3. Identifica qué funcionalidades están implementadas y cuáles no.
4. Prepara un entorno seguro de pruebas y verifica que no se utilizarán datos productivos.
5. Analiza las interfaces accesibles y desarrolla el apartado 4.4.2.
6. Documenta tecnologías, arquitectura aplicada, módulos, integraciones, base de datos y patrones GoF realmente identificados para el apartado 4.5. Explica su propósito y aplicación sin incluir código.
7. Diseña y ejecuta los casos de prueba posibles para el apartado 4.6.
8. Inspecciona la infraestructura y documenta el despliegue real para el apartado 4.7.
9. Evalúa controles de seguridad, roles, aislamiento de tenants y respaldos para el apartado 4.8.
10. Guarda capturas y resultados auténticos, y registra cada evidencia en el índice.
11. Redacta los apartados con información comprobada y referencias a sus evidencias.
12. Presenta al final un resumen de lo completado, lo no implementado, lo que no pudo verificarse y los hallazgos que requieren atención.

**Restricción final:** si el agente no tiene acceso al repositorio, al entorno de ejecución, a la base de datos de pruebas o a la infraestructura, debe solicitar el acceso necesario o marcar la actividad como bloqueada. Nunca debe completar los apartados inventando una implementación o resultados.
