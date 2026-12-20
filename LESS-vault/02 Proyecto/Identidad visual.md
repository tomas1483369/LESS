---
tipo: proyecto
estado: recibido
creado: 2026-12-19
actualizado: 2026-12-19
tags: [identidad, diseño, design-system]
---

# Identidad visual de LESS

> Punto 2 de [[Descubrimiento inicial]]. Abajo está el documento del usuario sin cambios; la síntesis y las preguntas abiertas están al final.

## Síntesis

- **Lema:** "Keep what matters". Gastar con intención, reducir gastos innecesarios y conservar dinero para lo que importa.
- **Debe transmitir:** confianza, tranquilidad, organización, inteligencia y simplicidad, con un aspecto de producto tecnológico consolidado (que no parezca una plantilla de dashboard ni una app bancaria tradicional).
- **Referencias**, como inspiración y sin copiar:
  - **Google** (Material 3 / M3 Expressive, Google Wallet): estructura, jerarquía, tarjetas, color con significado, componentes, diseño adaptativo.
  - **Apple** (Apple Wallet, iOS): tipografía, espacios en blanco, alineación, refinamiento, transiciones sutiles.
  - **Meta** (Instagram, Facebook, Messenger, WhatsApp): navegación, gestos, acciones rápidas, menús contextuales, retroalimentación inmediata.
  - Una sola personalidad propia: que ninguna pantalla parezca hecha por una de las tres empresas en particular.
- **Color:** ~~el verde como identidad~~ → **cambio del 2026-12-19 ([[0004 Paleta inicial neutra]]):** por ahora el verde **no** es el color principal. La base es una **paleta al estilo de Google: varios colores con significado sobre superficies neutras**. Se mantiene la paleta con colores principales, secundarios, neutros y semánticos, en modo claro y oscuro.
- **Tipografía:** con los principios de Apple, pero una familia propia con licencia compatible (no SF).
- **Orden de trabajo:** 1) identidad y design system → 2) arquitectura de navegación y componentes reutilizables → 3) pantallas.
- **Experiencia:** pensada primero para móvil y con una versión web posible más adelante; navegación inferior, acceso rápido para registrar movimientos, gestos con utilidad real, animaciones breves, accesibilidad, opción de deshacer y rendimiento como prioridad.

## Preguntas abiertas

- [x] ¿El verde es el color principal? → por ahora no: neutros o colores al estilo de Google.
- [x] ¿Un solo acento o varios colores con significado? → **varios colores con significado, al estilo de Google**.
- [x] ¿El verde se queda como color semántico (ingreso, ahorro o progreso)? → sí, para ingresos ([[0009 Dirección visual Billete colombiano]], 2026-12-20).
- [x] ¿Qué familia tipográfica? → **Geist** ([[0009 Dirección visual Billete colombiano]], 2026-12-20).
- [x] ¿Ya existe un logo? → hay uno provisional en `assets/brand/logo-provisional.png` (agregado el 2026-12-19): un cuadrado con esquinas redondeadas en verde con degradado y la palabra «LESS» en blanco, en una sans geométrica en negrita.
- [x] ¿El color del logo cuenta para la paleta? → **No** (2026-12-19): el verde del logo provisional no se queda y no debe influir en el design system. La [[0004 Paleta inicial neutra]] se mantiene.
- [x] El PNG tiene píxeles verdes sueltos en los bordes del fondo transparente. Para el ícono de la app hará falta una versión limpia, idealmente en SVG. → resuelto con el logo definitivo ([[0012 Logo Sello del menos]], 2026-12-20).
- [ ] ¿Qué gestos concretos tendrá la versión 1 (deslizar una transacción, interactuar con las tarjetas…)?
- [ ] ¿Qué se diseña primero en el design system: tokens (color, tipografía, espaciado) y luego componentes?

---

## Documento original

# LESS — Dirección visual y sistema de diseño

## 1. Visión general

Quiero que LESS tenga una identidad visual moderna, minimalista, limpia y atractiva, tomando como referencia la calidad de diseño y experiencia de usuario que caracteriza a empresas como Google, Apple y Meta. Mi intención no es copiar sus interfaces ni combinar componentes sin criterio, sino estudiar sus sistemas de diseño, identificar los elementos que mejor funcionan en cada uno y utilizarlos como inspiración para construir una identidad visual propia, coherente y reconocible.

Busco que LESS transmita confianza, tranquilidad, organización, inteligencia y simplicidad. Al tratarse de una aplicación de finanzas personales, la interfaz debe permitir consultar información económica, registrar movimientos y comprender el estado de las finanzas sin sentirse saturada de datos, gráficos o controles. La experiencia debe ser agradable y sencilla, pero también funcional, precisa y eficiente.

Quiero que el diseño tenga una apariencia profesional, similar a la de un producto tecnológico consolidado, evitando que parezca una plantilla genérica de dashboard o una aplicación financiera tradicional.

## 2. Referencias de diseño y qué quiero tomar de cada empresa

### Google — Estructura, organización y componentes visuales

Google será la principal referencia para la estructura general de la aplicación. Me interesa especialmente Material Design 3 y la evolución Material 3 Expressive, así como la organización visual que utiliza Google en sus productos y en Google Wallet.

Quiero estudiar y adaptar:

- La organización de la información y la jerarquía de los diferentes apartados.
- El uso de tarjetas (cards) para representar cuentas, saldos, presupuestos, objetivos y resúmenes.
- La utilización del color para diferenciar categorías, estados, acciones y tipos de información.
- Los componentes visuales, como botones, campos de entrada, menús, selectores, diálogos, pestañas y barras de navegación.
- La distribución del contenido mediante superficies, contenedores y agrupaciones visuales.
- Los principios de diseño adaptativo y la organización de interfaces para diferentes tamaños de pantalla.
- La utilización de iconografía consistente y reconocible.
- Los patrones de navegación y la manera de presentar información sin sobrecargar la pantalla.
- El uso de formas, bordes redondeados, elevaciones y contrastes para establecer una jerarquía visual.
- Los estados de los componentes y la retroalimentación visual ante las acciones del usuario.

Me gusta especialmente la manera en que Google Wallet presenta tarjetas y elementos independientes de forma visual, organizada y fácil de identificar. Quiero aplicar ese concepto a la billetera de LESS, donde cada cuenta, como Nequi, Bancolombia o efectivo, pueda representarse mediante una tarjeta con su respectivo saldo, identificación visual y acciones disponibles.

### Apple — Tipografía, espacios, jerarquía y refinamiento

De Apple quiero tomar principalmente la atención al detalle, la limpieza visual y la sensación de calidad que transmiten sus interfaces, especialmente en Apple Wallet y las aplicaciones nativas de iOS.

Quiero estudiar y adaptar:

- El uso de una tipografía moderna, legible y bien equilibrada.
- La jerarquía tipográfica entre títulos, subtítulos, cantidades, descripciones y datos secundarios.
- El uso generoso y coherente de los espacios en blanco.
- La alineación precisa de los elementos y la distribución del contenido.
- La simplicidad de los componentes y la eliminación de elementos visuales innecesarios.
- La presentación de información importante sin recurrir a demasiados colores o decoraciones.
- Las transiciones suaves entre pantallas y estados.
- Las animaciones sutiles que acompañan las interacciones y aportan continuidad.
- Los detalles visuales de botones, menús, tarjetas, iconos y elementos interactivos.
- La consistencia entre las diferentes secciones de la aplicación.

Quiero que LESS tenga esa sensación de refinamiento y cuidado visual, donde cada elemento tenga una razón para estar presente. La tipografía y los espacios deben ayudar a que los saldos, cantidades y datos financieros sean fáciles de leer y tengan una jerarquía clara.

No es necesario utilizar literalmente la tipografía propietaria de Apple. Podemos tomar sus principios tipográficos como referencia y seleccionar una familia tipográfica adecuada para LESS, que tenga buena legibilidad y licencias compatibles con el proyecto.

### Meta — Navegación, gestos e interacciones

De Meta me interesa estudiar principalmente la experiencia de interacción de sus aplicaciones, como Instagram, Facebook, Messenger y WhatsApp. Quiero observar cómo resuelven la navegación entre secciones, las acciones rápidas y las interacciones táctiles.

Quiero estudiar y adaptar:

- Los patrones de navegación entre diferentes apartados.
- La facilidad para acceder rápidamente a las acciones más utilizadas.
- Los gestos táctiles y las interacciones mediante deslizamientos.
- Las animaciones que acompañan los cambios de estado.
- La manera de presentar menús contextuales y acciones secundarias.
- Las interacciones sobre tarjetas, listas y elementos individuales.
- La retroalimentación visual cuando se ejecuta una acción.
- La continuidad entre diferentes pantallas y flujos de navegación.
- La presentación de contenido mediante listas, secciones y elementos dinámicos.
- La optimización de las interacciones para que sean rápidas, naturales y fluidas.

Quiero que LESS se sienta como una aplicación nativa y cómoda de utilizar, aprovechando gestos e interacciones cuando realmente aporten valor. Por ejemplo, poder deslizar una transacción para acceder a acciones rápidas, interactuar con las tarjetas de cuentas o navegar entre elementos sin tener que abrir constantemente menús adicionales.

Meta no debe ser interpretada como una única plantilla visual que debamos copiar. Quiero estudiar sus productos y patrones de interacción, además de sus recursos públicos de ingeniería y componentes.

## 3. Identidad visual propia de LESS

A partir de estas referencias quiero construir un sistema visual independiente.

La identidad debe partir del nombre LESS y de su filosofía: "Keep what matters". La aplicación busca ayudar a las personas a gastar con mayor intención, reducir gastos innecesarios y conservar dinero para aquello que realmente importa.

La identidad visual debe transmitir:

- Minimalismo sin sacrificar funcionalidad.
- Modernidad y personalidad tecnológica.
- Confianza y tranquilidad.
- Organización y claridad.
- Sensación de control financiero.
- Una experiencia agradable y sin fricciones.
- Consistencia en todas las pantallas.

El color verde será uno de los principales elementos de identidad, asociado visualmente con el ahorro, el crecimiento y la estabilidad financiera. Quiero utilizar una paleta cuidadosamente seleccionada que incluya colores principales, secundarios, neutros y colores semánticos para estados positivos, advertencias y errores.

El verde no debe utilizarse indiscriminadamente en todos los componentes. Debe existir un equilibrio con fondos neutros, superficies, textos y colores secundarios.

## 4. Sistema de diseño que quiero construir

Quiero que antes de desarrollar las diferentes pantallas se establezca un Design System propio para LESS, que sirva como base para toda la aplicación.

Este sistema debe definir:

- Paleta de colores y sus variantes para modo claro y oscuro.
- Tipografía y escalas tipográficas.
- Escala de espaciados y márgenes.
- Bordes, radios y formas de los componentes.
- Elevaciones, sombras y superficies.
- Iconografía y reglas de utilización.
- Estilos de botones y estados interactivos.
- Campos de entrada y formularios.
- Tarjetas y contenedores.
- Barras y patrones de navegación.
- Menús, diálogos, ventanas emergentes y selectores.
- Listas, tablas y elementos de información.
- Gráficas, indicadores y visualizaciones financieras.
- Animaciones, transiciones y estados de carga.
- Estados vacíos, errores, confirmaciones y notificaciones.

Los componentes deben ser reutilizables y mantener un comportamiento consistente en toda la aplicación. Quiero evitar que cada pantalla termine utilizando estilos, colores, tamaños o componentes diferentes.

## 5. Aplicación del diseño a las funcionalidades de LESS

El diseño debe adaptarse a las necesidades específicas de la aplicación y no al contrario.

La billetera visual será uno de los elementos principales. Quiero tarjetas para representar las diferentes cuentas y medios de pago, con una presentación atractiva de sus saldos, nombres e identificadores visuales.

El dashboard debe mostrar la información financiera más importante mediante una jerarquía clara: saldo total, cuentas, ingresos, gastos, presupuestos disponibles, objetivos de ahorro y movimientos recientes.

El registro de transacciones debe ser rápido, intuitivo y accesible. Agregar un gasto o ingreso no debería requerir navegar por demasiadas pantallas. Los campos deben estar organizados de manera lógica y aprovechar sugerencias, categorías recurrentes y transacciones favoritas.

La sección de presupuestos debe utilizar tarjetas, indicadores de progreso y visualizaciones claras para mostrar cuánto dinero se ha asignado, cuánto se ha utilizado y cuánto queda disponible.

Los objetivos de ahorro deben tener una representación visual atractiva, mostrando el progreso, el dinero acumulado y la cantidad restante para alcanzar cada meta.

La sección de analítica debe priorizar la claridad de los datos. Quiero gráficas limpias, comparaciones visuales, indicadores y filtros que permitan comprender los patrones de consumo sin convertir la interfaz en un dashboard corporativo saturado.

La funcionalidad Pausa debe tener una experiencia diferente, tranquila y reflexiva, que ayude al usuario a pensar antes de realizar una compra sin transmitir una sensación de prohibición o juicio.

## 6. Experiencia de usuario y comportamiento

La experiencia debe diseñarse pensando principalmente en dispositivos móviles, pero sin cerrar la posibilidad de adaptar posteriormente el producto a una versión web.

Quiero que las acciones frecuentes estén siempre al alcance del usuario. El registro de movimientos, la consulta de saldos y la revisión de presupuestos deben ser procesos rápidos.

También quiero considerar:

- Navegación inferior clara y sencilla.
- Acciones principales fácilmente identificables.
- Accesos rápidos para registrar movimientos.
- Gestos táctiles que tengan una utilidad real.
- Transiciones suaves y consistentes.
- Animaciones breves y discretas.
- Modo claro y oscuro.
- Diseño adaptable a diferentes tamaños de pantalla.
- Accesibilidad, contraste y tamaños de interacción adecuados.
- Estados de carga y respuestas visuales inmediatas.
- Posibilidad de deshacer acciones cuando corresponda.

No quiero animaciones excesivas ni efectos visuales que afecten el rendimiento. La prioridad es que la aplicación sea fluida, ligera y agradable.

## 7. Instrucciones para el proceso de diseño

Antes de implementar las pantallas, estudia los sistemas de diseño y referencias proporcionadas. Identifica los patrones que pueden ser útiles para LESS y establece una propuesta visual coherente.

No copies directamente interfaces, logotipos, recursos gráficos ni componentes propietarios. Utiliza las referencias como inspiración y construye componentes originales que respondan a las necesidades del producto.

Primero define la identidad visual y el sistema de diseño. Después establece la arquitectura de navegación y los componentes reutilizables. Finalmente, aplica ese sistema a las pantallas y funcionalidades de la aplicación.

Quiero que todas las decisiones visuales tengan coherencia entre sí. No quiero que una pantalla parezca diseñada por Google, otra por Apple y otra por Meta. Quiero que LESS tenga una personalidad propia que combine la organización de Google, el refinamiento de Apple y la naturalidad de las interacciones de Meta.

El resultado debe sentirse como un producto tecnológico real, profesional, moderno y cuidadosamente diseñado.

**LESS — Keep what matters.**
