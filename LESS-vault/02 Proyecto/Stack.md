---
tipo: proyecto
estado: decidido
creado: 2026-12-19
actualizado: 2026-12-19
---

# Stack tecnológico de LESS

> Punto 3 de [[Descubrimiento inicial]]. Se decide después de la [[Vision]] y la [[Identidad visual]], porque depende de ambas.

## Referencias aportadas por el usuario (2026-12-19)

Todavía son candidatas, no decisiones:

- **React Native**: https://reactnative.dev/
- **StyleX** (la librería de estilos de Meta): https://stylexjs.com/
- **Artículo de ingeniería de Meta sobre StyleX a escala** (nov. 2025): https://engineering.fb.com/2025/11/11/web/stylex-a-styling-library-for-css-at-scale/

Por verificar en la investigación: StyleX está pensado para la web (CSS). Hay que confirmar cómo se usaría en React Native, por ejemplo con react-strict-dom de Meta, y si encaja con la meta "primero móvil, web después".

## Requisitos que condicionan el stack

Tomados de la [[Identidad visual]]:

- ✅ **Android y iPhone, con prioridad en Android. Sin versión web por ahora** (2026-12-19). No se diseña el stack pensando en la web.
- ✅ La tecnología se elige por rendimiento, utilidad y optimización, **no porque la use una de las empresas de referencia**.
- Sensación nativa: gestos, transiciones fluidas y animaciones breves; rendimiento como prioridad.
- Design system propio con tokens y componentes reutilizables, en modo claro y oscuro.
- Gráficas financieras limpias.
- Accesibilidad.

## Almacenamiento y nube

Ver [[0006 Datos locales primero]]. Ruta recomendada (2026-12-19):

| Etapa | Dónde | A favor | En contra |
|---|---|---|---|
| **Ahora** | Base de datos local + respaldo cifrado en el **Google Drive / iCloud del usuario** | Sin servidor ni costo; los datos quedan en la cuenta del usuario | Es solo respaldo, no sincroniza entre dispositivos |
| **Al sincronizar** | **Supabase** (PostgreSQL, autenticación, reglas por usuario) | Relacional (encaja con finanzas), sirve para la versión web | Pausa los proyectos inactivos en el plan gratuito; los datos quedan en un tercero |
| Alternativa | **Firebase Firestore** | Funciona sin conexión y sincroniza solo | Documental: los reportes y sumas son menos cómodos |
| Más adelante | Local-first (PowerSync, ElectricSQL) o servidor propio (PocketBase) | Máximo control | Más trabajo de montar y mantener |

- Si hay más usuarios, aplica la Ley 1581: cifrado, política de privacidad y elección de dónde se guardan los datos.
- Los límites gratuitos cambian; hay que verificarlos al elegir.

## Herramientas de diseño instaladas (2026-12-19)

- **Impeccable** (skill `impeccable` + design checks/hooks): diseñar, criticar y pulir UI y design system.
- **apple-design** (skill de Emil Kowalski): movimiento fluido, gestos, springs, tipografía. Está orientada a la web.

## Opciones evaluadas

| Capa | Opción | A favor | En contra |
|---|---|---|---|
| App | **Expo (React Native) + TypeScript** | Nativa en Android e iOS, la web es posible después, ecosistema grande, coherente con las referencias de Meta | Hay una capa intermedia sobre lo nativo |
| App | Flutter | Material 3 muy completo, rendimiento | Usa Dart, no encaja con StyleX ni con React |
| App | PWA (solo web) | Lo más simple de publicar | Gestos y sensación nativa más débiles |
| App | Kotlin + Swift nativos | Máxima sensación nativa | Dos bases de código |
| Estilos | **react-strict-dom** (API de StyleX en nativo y web) | El mismo código de estilos para móvil y web, viene de Meta | Más joven; hay que verificar su madurez |
| Estilos | StyleSheet de RN + tokens propios (o Unistyles) | Estable y simple | La web requiere más trabajo después |
| Animación y gestos | Reanimated + Gesture Handler | Springs, deslizar transacciones, 60 fps | Curva de aprendizaje |
| Navegación | Expo Router (pestañas abajo) | Estándar en Expo, sirve para la web | — |
| Datos locales | expo-sqlite + Drizzle ORM | SQL relacional, migraciones, tipado | — |

## Recomendación

**Propuesta, pendiente de aprobar:**

- **Expo + React Native + TypeScript**, con Expo Router.
- **Estilos:** tokens del design system en TypeScript. **react-strict-dom** si la verificación confirma que está maduro; si no, StyleSheet con tokens.
- **Movimiento:** Reanimated + Gesture Handler.
- **Datos:** expo-sqlite + Drizzle. Cada registro con UUID, `created_at`, `updated_at` y `deleted_at` ([[0006 Datos locales primero]]). **Montos como enteros** (pesos), nunca con decimales flotantes.
- **Respaldo:** exportar e importar un archivo cifrado con expo-file-system y la hoja de compartir.
- **Gráficas:** se eligen cuando llegue la analítica (no entra en la versión 1).
- **Pruebas:** Jest + React Native Testing Library. El modo TDD se decide al empezar a implementar.

**Dispositivos (2026-12-19):** el autor usa un **Samsung Galaxy A56** (Android), que será el dispositivo principal de desarrollo con una development build. Su familia usa **iPhone**, así que iOS importa desde el inicio. Desde Windows, iOS se prueba compilando en la nube con EAS.

**Entorno de desarrollo (2026-12-19):** ✅ **sin Android Studio**. Las development builds y las versiones de release se compilan en la nube con **EAS** y se instalan en el A56 con **adb**. adb (Platform Tools 37.0.3) está instalado en `%LOCALAPPDATA%\Android\platform-tools`, unos 17 MB.

## Decisión

✅ Decidido el 2026-12-19: [[0007 Stack tecnológico]]. La sección «Recomendación» de arriba es la propuesta anterior; la decisión vigente es la 0007.
