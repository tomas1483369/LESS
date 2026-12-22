---
tipo: idea
estado: semilla
creado: 2026-12-19
tags: [referencia, competencia]
---

# App de referencia: Budge

El autor viene usando **Budge** en su Android. Sitio: https://www.budge-app.info/ · Google Play: `com.fin.plan`. La idea es analizarla para saber:

- En qué tecnología está construida.
- Qué vale la pena adoptar como ideas y patrones, sin copiar código, diseño ni recursos.
- Qué le molesta de ella (lo que LESS debe hacer mejor).
- Si exporta los datos (CSV), para poder importar el historial a LESS.

## Hallazgos

### Del sitio web (2026-12-19)

Fuentes: la página principal, la política de privacidad y los términos y condiciones.

- **Qué hace:** gastos e ingresos por categoría, saldos de todas las cuentas, lista de deseos y metas con progreso, análisis de gastos, **calendario mensual de gastos programados**, gráficos de tendencias y categorías personalizadas.
- **Plataformas:** solo Android. No hay iOS ni web.
- **Datos:** la política dice que la información queda en el dispositivo. No menciona exportar o importar, ni sincronización, ni conexión con bancos.
- **Terceros:** Google Analytics for Firebase, Firebase Crashlytics, **Facebook** y la **Gemini API** (no explica para qué).
- **Negocio:** suscripción o plan de por vida (sin precios publicados). Equipo pequeño de Ucrania; los nombres del titular difieren entre las páginas.
- **No dice:** método de presupuesto, precios, cifrado, idiomas ni monedas, ni el stack técnico.

### Análisis técnico del APK (2026-12-19)

Versión 4.9.10, minSdk 27 (Android 8.1), targetSdk 35. Se revisó la estructura del APK (librerías, SDKs, permisos y recursos); no se descompiló el código.

| Área | Lo que usa |
|---|---|
| Lenguaje y UI | **Kotlin nativo**. Mezcla de Views/Fragments clásicos con **Jetpack Compose** (Material 3 1.3.2); parece una migración a medias |
| Base de datos | **Room (SQLite)**, **sin cifrar** (no hay SQLCipher) |
| Arquitectura | Dagger, coroutines y RxJava2, Navigation, Paging, WorkManager (recordatorios y tareas programadas) |
| Gráficas | MPAndroidChart (librería antigua de Views) |
| Animaciones | dotLottie |
| Tipografías | Avenir Next (comercial) y Roboto |
| Cuenta y nube | Firebase Auth con inicio de sesión de Google |
| IA | **Firebase Vertex AI (Gemini)** |
| Medición | Firebase Analytics, Crashlytics, **SDK de Facebook** (muy presente) y permisos de **ID de publicidad y atribución** concedidos |
| Negocio | Google Play Billing 7 (suscripción), reseñas y actualización dentro de la app |
| Seguridad | Bloqueo con huella (biometric) y Play Integrity |
| Datos | **Importa CSV** (`budge_import_example.csv`, cabecera `Format version, Period, User ID`). Falta confirmar si exporta |

**Lectura:** es una app nativa, pero con deuda técnica (dos sistemas de UI, dos librerías de asincronía) y con un perfil de rastreo fuerte (Facebook, ID de publicidad) pese a decir que los datos quedan en el dispositivo. Su base de datos no está cifrada.

### Ideas para LESS

- **Adoptar:** calendario de gastos programados o recurrentes; metas o lista de deseos (encaja con Pausa: "¿es necesario?" → mejor agregarlo a la lista de deseos).
- **Adoptar también:** bloqueo con huella o rostro; recordatorios programados; importar CSV.
- **Diferenciarse:** iOS desde el inicio (la familia usa iPhone); privacidad real, sin SDK de Facebook, sin ID de publicidad y sin analítica de terceros por defecto; **base de datos cifrada**; exportar e importar abierto; un solo sistema de UI coherente; **importar el historial desde Budge** para que el autor migre sin perder nada.

### Pendiente

- Confirmar si Budge exporta a CSV (para la migración del autor).
- Qué le gusta y qué le molesta al autor de Budge.

## Relacionado

- [[Vision]] · [[Stack]]
