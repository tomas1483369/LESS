# spike-compatibilidad

> Documento de feature ODD. Única autoridad de este trabajo. Memoria: nota de proyecto `odd-spike-compatibilidad` (pendiente).
> Rama: `feat/spike-compatibilidad` (sale de `develop`). Vault: [[0007 Stack tecnológico]].

## Objetivo

Crear el proyecto Expo de LESS y comprobar, en el Galaxy A56, que la base técnica de la decisión 0007 funciona antes de construir sobre ella.

## Problema

El cifrado con SQLCipher puede fallar en silencio si no está en la compilación. Además, la compatibilidad entre expo-sqlite + SQLCipher, Drizzle (con migraciones) y MMKV con la Nueva Arquitectura no está verificada en el SDK vigente. Tampoco se ha medido el rendimiento de las listas en el A56.

## Por qué

Es el mayor riesgo técnico. Si falla, cambia el stack. Si funciona, el design system y las funcionalidades se construyen sobre una base probada y sobre pantallas nativas reales.

## Alcance

- Incluye: el proyecto Expo (TypeScript estricto y Expo Router), las carpetas de 0007, una development build en el A56 con EAS, SQLCipher + Drizzle + migraciones, la clave en SecureStore, la verificación de MMKV y la medición de FlatList con unos 5 000 movimientos.
- Excluye: las funcionalidades de la versión 1, el design system, el modelo de datos definitivo (solo una tabla de prueba), iOS (va después, con una cuenta de Apple Developer) y publicar en tiendas.

## Restricciones

- Sin Android Studio: se compila con EAS en la nube y se instala con adb.
- SDK de Expo vigente: `latest` = 58.1.4 (consultado el 2026-12-19). Node v24.22.3, npm 11.19.1.
- Solo para la prueba de compatibilidad: el código de prueba se elimina o se aísla al cerrar, para no ensuciar la versión 1.

## Configuración

- TDD: **on solo para `src/domain`** (la lógica financiera); en la UI y la configuración, verificaciones funcionales. Fuente: elección del usuario (2026-12-20). Runner: Jest (se instala cuando exista `src/domain`). En esta prueba de compatibilidad no hay código de `src/domain`.
- RDD: off. Fuente: la skill odd (por defecto).
- Modo de orquestador: organic.
- Autorización de commits locales: **sí**, un commit por tarea (usuario, 2026-12-20). Push y PR requieren una petición aparte.
- Estrategia de entrega: ask-on-risk.
- chain_strategy: —
- Pronóstico de líneas de autoría: unas 300, sin contar el scaffold generado ni los lockfiles. Conteo acumulado: 0.
- Duración observada de la suite: —

## Tareas

- [x] **T1**: crear el proyecto Expo en la raíz del repositorio (SDK vigente, TypeScript estricto, Expo Router, plantilla limpia), con `.gitattributes` para los saltos de línea.
  - Aceptación: `npx tsc --noEmit` y `npx expo-doctor` pasan; el proyecto convive con `LESS-vault/`, `.claude/` y `assets/` sin romperlos.
  - Risk: none
  - Evidencia (2026-12-20): `npx tsc --noEmit` → exit 0; `npx expo-doctor` → «20/20 checks passed»; `npm run lint` → exit 0; `npx expo export --platform android` → bundle Hermes de 2,5 MB generado (y borrado después).
  - Commit: ver el log de git (`feat: scaffold Expo SDK 58 project`)
- [x] **T2**: vincular el proyecto a Expo (EAS), con una development build para Android instalada en el A56 con adb.
  - Aceptación: la app abre en el A56 y se conecta al servidor de desarrollo.
  - Risk: none
  - Hecho (2026-12-20): sesión de EAS iniciada (cuenta `tmontoya`); proyecto vinculado (ID `431401c2-5c1b-4ca9-b3b8-4566279e1566`, owner `tmontoyas-team`); `expo-dev-client` instalado; `eas.json` con los perfiles development, preview y production; identificador `com.tmontoya.less` (Android e iOS). Primera build de desarrollo lanzada: `424adb76-02e5-4cba-9ad7-b6f314f84ce8` (https://expo.dev/accounts/tmontoyas-team/projects/less/builds/424adb76-02e5-4cba-9ad7-b6f314f84ce8). EAS genera y guarda el keystore.
  - Evidencia (2026-12-20): la build `424adb76` terminó `FINISHED` (APK de desarrollo de 254 MB); `adb install -r` → `Success` en el SM-A566E; `adb reverse tcp:8081` + `npx expo start --dev-client --localhost`; la app se abrió con el deep link `less://expo-development-client/?url=http://localhost:8081`; Metro: «Android Bundled 3913ms (1288 modules)». Una captura del A56 muestra «LESS / Keep what matters.».
  - Commit: `4e03b13` (configuración); evidencia en este documento.
- [x] **T3**: expo-sqlite con SQLCipher + Drizzle + una migración, con la clave en SecureStore.
  - Aceptación: en el A56, `PRAGMA cipher_version` devuelve una versión (no vacío); la migración se aplica; se escribe y se lee una fila; el archivo de la base de datos no se puede leer como SQLite plano.
  - Risk: none (de prueba; el esquema definitivo irá en su propia feature)
  - Evidencia (2026-12-20, build `03dc4a99`): la pantalla del spike en el A56 muestra `cipher_version` = **4.17.0 community**, migraciones «aplicadas» y filas = 1. Con `adb exec-out run-as com.tmontoya.less head -c 16 files/SQLite/less.db`, la cabecera son bytes aleatorios (`+ 357 324 ~ …`), no «SQLite format 3»; `grep "Movimiento de prueba"` sobre el archivo da 0 coincidencias. Tras `am force-stop` y reabrir, filas = 1: la clave de SecureStore se reutiliza y la base vuelve a abrir.
  - Commit: `899b23d` (código) y el commit de evidencia de este documento.
- [x] **T4**: MMKV con la Nueva Arquitectura.
  - Aceptación: una preferencia se conserva al reiniciar la app en el A56.
  - Risk: none
  - Evidencia (2026-12-20): el contador `spike.launches` de MMKV muestra 1 en la primera apertura y **2** tras `am force-stop` y reabrir.
  - Commit: `899b23d`.
- [x] **T5**: medir FlatList con unos 5 000 movimientos leídos de la base cifrada con `useLiveQuery`.
  - Aceptación: un scroll fluido medido en el A56 (monitor de rendimiento o captura de FPS); queda anotado si hace falta FlashList.
  - Risk: none
  - Evidencia (2026-12-20, en **modo desarrollo**, que es el peor caso: JS sin optimizar y con herramientas de depuración): siembra de 4 999 filas en una transacción (`withTransactionSync`, lotes de 500) en **813 ms**. Lista de 5 000 movimientos (FlatList con `getItemLayout`, filas memoizadas, `useLiveQuery` ordenada por fecha). Scroll con 25 flings rápidos + 10 swipes (`adb shell input swipe`) y `dumpsys gfxinfo` sobre 2 556 frames a **120 Hz**: p50 **5 ms**, p90 11 ms, p95 13 ms, p99 19 ms; janky 7,47 %; missed vsync 0. Una captura en pleno fling no muestra zonas en blanco.
  - Conclusión: **FlatList alcanza; FlashList no hace falta por ahora**. Medir de nuevo en una build de release cuando exista la lista real.
  - **Hallazgo:** tras la inserción masiva dentro de `withTransactionSync`, `useLiveQuery` **no se refrescó** (la UI siguió mostrando 1 fila hasta reabrir la app; los datos sí quedaron confirmados: 5 000 al reabrir). Con un insert suelto (T3) sí se refrescaba. Investigarlo en la feature de movimientos (cómo emite eventos el change listener dentro de transacciones) o refrescar a mano tras las operaciones masivas (importar CSV, restaurar respaldo).
  - Commit: el de T5.
- [x] **T6**: cerrar la prueba de compatibilidad y registrar los resultados en el vault (decisión 0007 o una nota nueva).
  - Aceptación: cada punto queda con una conclusión (funciona / no funciona / alternativa) y el código de prueba queda eliminado o aislado.
  - Risk: none
  - Evidencia (2026-12-20): resultados en la sección «Resultados de la prueba de compatibilidad» de `LESS-vault/03 Decisiones/0007 Stack tecnológico.md`. Se **eliminó** el código de prueba (`src/spike/`, la tabla `spike_movements` y su migración; quedan en el historial, commit `20fff33`). **Se conservan** `src/db/client.ts` (apertura cifrada con verificación de `cipher_version`) y `src/db/key.ts` (clave en SecureStore), que son de producción. `npm run typecheck`, `npm run lint` y `npm run doctor` (20/20) pasan.
  - Nota: el A56 conserva un `less.db` con la tabla de prueba. Antes de la primera migración real: `adb shell pm clear com.tmontoya.less`.
  - Commit: el de cierre.

## Slices / PRs

| Slice | Commits | Líneas | Estado |
|---|---|---|---|

## Evidencia de verificación

## Progreso

- 2026-12-19: se crea el documento y la rama.
- 2026-12-20: T1 hecha. T2 a medias: la build de desarrollo quedó corriendo en EAS; el usuario apagó el PC por la noche.
- 2026-12-20: T2 hecha. LESS abre en el A56 conectado a Metro.
- 2026-12-20: T6 hecha. **Feature cerrada.**
- 2026-12-20: T5 hecha (FlatList alcanza; hallazgo sobre useLiveQuery y transacciones).
- 2026-12-20: T3 y T4 hechas y verificadas en el A56. Código de T3 y T4 en el commit `899b23d`. Build de desarrollo nueva `03dc4a99-9b66-4d73-a7f0-b53012bc69a8` (con SQLCipher y MMKV) en curso; falta verificar en el A56.

## Siguiente paso

Feature cerrada. Siguiente: el design system con Impeccable (chat nuevo), sobre este proyecto. Después, la feature del modelo de datos (cuentas, movimientos, categorías). Antes de su primera migración, limpiar los datos de la app en el A56.

## Cierre (2026-12-20)

- **Resultado verificado:** el stack de la 0007 funciona en el A56 (ver la tabla en la 0007).
- **Verificaciones pendientes o fallidas:** ninguna fallida. Pendiente: medir de nuevo en una build de release, e investigar el refresco de `useLiveQuery` tras las transacciones.
- **Costo de verificación:** no hay suite de tests todavía. Los chequeos (`tsc`, `lint`, `expo-doctor`) toman menos de 1 minuto. Se hicieron 2 builds de EAS (~15 min cada una).
- **Líneas de autoría:** ~650 en total (pronóstico: 300); el código de prueba es casi todo eso y ya se eliminó. La entrega queda como un PR único `feat/spike-compatibilidad → develop` cuando el usuario lo pida.

## Log

- 2026-12-20, cierre: al integrar, `expo lint` sin caché marcó `import/namespace` (el `import * as schema` sobre un schema vacío); el lint anterior había pasado por la caché. Se quita el schema de `drizzle()` hasta que existan las tablas reales. **Correr `npx eslint --no-cache .` antes de integrar.**

- 2026-12-20, T3: Metro fallaba con «Cannot find module 'babel-preset-expo'» al tener `babel.config.js` propio: el preset venía anidado dentro de `expo`. Se agregó `babel-preset-expo` (~58.0.0) como devDependency.

- 2026-12-20, T3: **Drizzle 0.45.4 / drizzle-kit 0.31.11 (estables)**, no la 1.0.0-rc.6 que usa la documentación de Drizzle: para una app financiera se prefiere la línea estable; se revisa cuando la 1.0 salga estable. Clave: 32 bytes con `expo-crypto.getRandomBytes` en hex (raw key `PRAGMA key = "x'…'"`), guardada en SecureStore (`less.db.key.v1`). `openEncryptedDatabase` **lanza un error si `PRAGMA cipher_version` viene vacío** (la doc de Expo avisa que sin SQLCipher el `PRAGMA key` se ignora en silencio). Migraciones en `src/db/migrations` (babel inline-import + Metro `sql`). npm 11 bloquea los postinstall de esbuild (de drizzle-kit); `drizzle-kit generate` funcionó igual, así que no se aprobaron.
- 2026-12-20, T3 y T4: los módulos nativos de T3 y T4 van **en una sola build** para no compilar dos veces. MMKV 4 (`createMMKV`, Nitro Modules) solo para UI.

- 2026-12-20, T2: el login interactivo (`! eas login`) falla porque no hay TTY; se usó `eas login --device` (aprobación en el navegador + código). `npx expo install` sí funciona desde PowerShell; el fallo es solo de Git Bash. El identificador `com.tmontoya.less` lo eligió el usuario («aunque de momento no publicaré nada en Play Store»).

- 2026-12-20, T1: plantilla `default` de create-expo-app (SDK 58.1.4, RN 0.88.2, React 19.3.0, TS 6.0). Se quitaron los ejemplos y las dependencias de web y de demo (`@expo/ui`, expo-device, expo-glass-effect, expo-symbols, expo-web-browser, expo-image, react-native-web) y la sección `web` de app.json. **`react-dom` se mantiene en 19.3.0**: es peer de dependencias de expo-router; sin él, npm intenta instalar react-dom 19.3.1, que choca con react 19.3.0. No se copiaron la LICENSE (MIT de Expo), el README, `.vscode` ni el `.claude/settings.json` de la plantilla. Las reglas útiles de su AGENTS.md se pasaron a CLAUDE.md.
- 2026-12-20, T1: **las rutas viven en `src/app/`**, la convención de la plantilla del SDK 58, en lugar del `app/` en la raíz que dice la 0007. El resto de la arquitectura no cambia.
- 2026-12-20, T1: `npx expo install` falla en Git Bash (no puede lanzar npm). Por ahora se agrega la dependencia con la versión que propone Expo y se instala con `npm install`. Revisar desde PowerShell.
- 2026-12-20, T1: ESLint 9 + eslint-config-expo (flat config) en `eslint.config.js`, ignorando `.claude/` y `LESS-vault/`.

- 2026-12-20: el usuario autoriza commits locales por tarea y elige TDD solo para `src/domain`.

- 2026-12-19: la prueba de compatibilidad va antes del design system (riesgo técnico primero; da al design system pantallas nativas reales). El usuario lo aprobó.
- 2026-12-19: el usuario está creando el proyecto en expo.dev (nombre «LESS», slug `less`).
