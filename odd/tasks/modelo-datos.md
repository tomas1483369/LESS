# modelo-datos

> Documento de feature ODD. Única autoridad de este trabajo. Memoria: nota de proyecto `odd-modelo-datos`.
> Rama: `feat/modelo-datos` (sale de `develop` en `abeb9c2`). Vault: [[0007 Stack tecnológico]], [[0013 Categorías y cuentas iniciales]], [[Traspaso diseño a datos]].

## Objetivo

Reemplazar los datos de ejemplo en memoria (`src/features/demo/store.tsx`) por la base de datos cifrada (SQLCipher + Drizzle), con cuentas, categorías y movimientos reales que se conservan al cerrar la app.

## Problema

Las pantallas del diseño funcionan con datos sintéticos que se pierden al cerrar la app. LESS todavía no guarda nada.

## Por qué

Es el núcleo de la versión 1 ([[0005 Alcance de la versión 1]]): registrar gastos e ingresos y ver saldos reales.

## Alcance

- Incluye:
  - reglas financieras puras en `src/domain` (con TDD);
  - el esquema con `accounts`, `categories` y `movements`, sus migraciones e índices;
  - los datos iniciales de la 0013;
  - repositorios y un store con **la misma forma** que el de ejemplo (`accounts`, `categories`, `movements`, `balanceOf`, `total`, `addMovement`, `removeMovement`, `restoreMovement`, `justAdded`, `dismissJustAdded`);
  - conectar las pantallas y quitar los datos de ejemplo;
  - verificar en el A56.
- Excluye:
  - pantallas nuevas (crear o editar cuentas y categorías, transferencias);
  - el respaldo y la exportación;
  - la importación desde Budge;
  - el bloqueo biométrico.

## Restricciones

- Reglas de 0007:
  - `amount_minor` entero en la unidad mínima ISO 4217 + `currency_code`. Para COP el exponente es 2: `amount_minor = pesos × 100`. La UI sigue trabajando en pesos enteros y la conversión ocurre en el repositorio.
  - UUID, `created_at`, `updated_at`, `deleted_at` (borrado lógico).
  - `transaction_date` separado de `created_at`.
- `src/domain` no depende de React Native.
- **Lo pendiente (`is_paid = false`) no suma al saldo ni a los totales del mes.**
- No tocar el diseño (`src/design`, el estilo de las pantallas): solo cambiar la fuente de datos.
- Al instalar en el A56: `adb shell pm clear com.tmontoya.less` antes de la primera migración real, porque la base del spike tiene una tabla de prueba.

## Configuración

- TDD: **on para `src/domain`**. Fuente: elección del usuario (2026-12-20). Runner: Jest con el preset `jest-expo` (se instala en T1).
- RDD: off.
- Modo de orquestador: organic.
- Autorización de commits locales: sí, uno por tarea (usuario, 2026-12-20).
- Estrategia de entrega: ask-on-risk. Integración con `merge --no-ff` (0008).
- Pronóstico de líneas de autoría: unas 900. Conteo acumulado: —.
- Duración observada de la suite: ~1 s (Jest, 2026-12-20).

## Tareas

- [x] **T1**: Jest + reglas de dominio con TDD: conversión pesos ↔ `amount_minor` (COP), saldo de una cuenta (solo lo pagado; el ingreso suma y el gasto resta), total, y filtro por mes.
  - Aceptación: hay RED observado antes de cada regla, y luego GREEN; `npm test` pasa.
  - Risk: alto (cálculo de dinero; el usuario no ha definido la lista de ítems de alto riesgo) → commit propio.
  - Evidencia (2026-12-20): **RED** con `npx jest`, que falla con «Cannot find module '../ledger'» (7 pruebas escritas antes del código). **GREEN** con `src/domain/ledger.ts`: 7/7 pasan en 0,7 s. REFACTOR: no hizo falta. Las reglas del mes ya existían en `src/domain/dates.ts` (`isInYearMonth`), así que no se duplicaron. **Corrección:** el commit `8a3ed3a` se hizo con el typecheck en rojo (`describe`/`it`/`expect` sin tipos; el `| tail` ocultó el código de salida). Se arregló importando de `@jest/globals` (ahora devDependency explícita) en el commit siguiente; typecheck, `eslint --no-cache` y Jest (7/7) pasan.
  - Commit: `8a3ed3a` y su arreglo.
- [x] **T2**: esquema Drizzle (`accounts`, `categories`, `movements` + índices), migración y datos iniciales de la 0013 (idempotentes).
  - Aceptación: `drizzle-kit generate` produce la migración; los datos iniciales se crean una sola vez; typecheck y lint pasan.
  - Risk: none
  - Evidencia (2026-12-20): `src/db/migrations/0000_initial_model.sql`, con 3 tablas, 3 índices (fecha+hora; cuenta; categoría+fecha+hora, para la lista corta «más usada últimamente»), 2 FK y CHECK de tipo, monto > 0 y nota ≤ 300. `PRAGMA foreign_keys = ON` en cada conexión. `seedIfEmpty` (una sola transacción, solo si no hay categorías) con 3 cuentas en $0 + 6 categorías de ingreso + 16 de gasto. Los íconos se tipan con `IconName`, así que un nombre inválido no compila. typecheck y `eslint --no-cache` pasan. La creación en el dispositivo se verifica en T5.
  - Commit: el de T2.
- [x] **T3**: repositorios + `DataStoreProvider` con la misma forma que el store de ejemplo, lecturas con `useLiveQuery` y escrituras con conversión a `amount_minor`; borrado lógico para «Deshacer».
  - Aceptación: las pantallas compilan cambiando solo el import; las pruebas de los mapeos pasan.
  - Risk: none
  - Evidencia (2026-12-20): `src/features/data/` con `types.ts` (misma forma que el demo, más `isFavorite`), `mappers.ts` y `store.tsx`. **RED** con `npx jest src/features`, que falla al no existir `../mappers` (4 pruebas antes del código). **GREEN**: 11/11 pasan. Flujo: clave → `openEncryptedDatabase` → `useMigrations` → `seedIfEmpty` → `useLiveQuery` × 3 (sin borrados, movimientos por fecha+hora desc). Quitar = borrado lógico; Deshacer = `deleted_at = null`. Si la base no abre, se muestra un error y no se ve ningún dato. `localISODate` pasó a `src/domain/dates.ts`. typecheck, `eslint --no-cache` y Jest pasan.
  - Commit: el de T3.
- [x] **T4**: conectar las pantallas, quitar los datos de ejemplo y la línea «son de ejemplo» de Más.
  - Aceptación: typecheck, lint (sin caché) y doctor pasan; no queda ninguna referencia a `features/demo`.
  - Risk: none
  - Evidencia (2026-12-20): 9 archivos de pantallas cambian solo el import (`useDemoStore` → `useDataStore`), más `_layout` (la pantalla de inicio se oculta cuando hay fuentes **y** datos). Se borró `src/features/demo/store.tsx`; `grep features/demo` no da resultados. Se quitó «son de ejemplo» en Más. typecheck, `eslint --no-cache --max-warnings 0`, Jest 11/11, doctor 20/20 y `expo export --platform android` pasan.
  - Commit: el de T4.
- [x] **T5**: verificar en el A56 (build `17a5c393…` con el logo nuevo): registrar un gasto y un ingreso, Deshacer, el pendiente no suma, los datos persisten al reiniciar, y el ícono nuevo.
  - Aceptación: capturas y evidencia en este documento.
  - Risk: none
  - Evidencia (2026-12-20, A56, build `17a5c393`, después de `pm clear`). Se automatizó con `adb shell input` + `uiautomator dump`:
    - El dev launcher muestra el ícono nuevo (el «Sello del menos» morado).
    - Primer arranque: Billetera «$ 0 en 3 cuentas» (Nequi, Bancolombia, Efectivo), así que el seed funcionó.
    - + → Gasto: lista corta con las categorías de la 0013 (Supermercado, Ropa, Casa, Entretenimiento, Transporte, «Otra categoría»). En «Ver todas» aparece Comida.
    - Gasto Comida $15.000 «Almuerzo», pagado, Nequi → Nequi −$15.000, Gastos del mes $15.000, Saldo total −$15.000.
    - Ingreso Salario $100.000 en Bancolombia **con Recibido apagado** → la fila dice «pendiente»; Bancolombia sigue en $0 e Ingresos del mes en $0. **Lo pendiente no suma.**
    - Lista corta después de usar Comida: Comida sale primera (orden por uso reciente).
    - Deshacer: el aviso «Gasto de $ 7.000 registrado · Deshacer» → tras tocarlo, Gastos del mes no cambia y la fila no aparece. (Un primer intento falló porque el toque llegó después de los 5 s del aviso; fue un error de la prueba, no de la app.)
    - **Persistencia:** con `am force-stop` + reabrir se conservan los mismos saldos y movimientos.
  - Commit: el de cierre.

## Slices / PRs

| Slice | Commits | Líneas | Estado |
|---|---|---|---|

## Evidencia de verificación

## Progreso

- 2026-12-20: se crea el documento y la rama.
- 2026-12-20: T1 a T5 hechas. Feature lista para integrar. Se lanzó la build `17a5c393-27ba-4ec2-8682-53af0aa1e90c` (develop con el logo «Sello del menos»).

## Siguiente paso

Feature lista para integrar (`merge --no-ff` a develop, 0008). En el A56 quedaron movimientos de prueba (Almuerzo $15.000, Salario pendiente $100.000, Supermercado $5.000): preguntar al usuario si los borra con `pm clear` antes de empezar a usar la app de verdad.

## Cierre (2026-12-20)

- **Resultado verificado:** LESS guarda cuentas, categorías y movimientos en la base cifrada. Registrar, pendiente, Deshacer y persistencia comprobados en el A56.
- **Pendiente o fuera de alcance:**
  - pantallas para crear o editar cuentas y categorías (los saldos iniciales están en $0);
  - usar `is_favorite` en el «+»;
  - transferencias;
  - el refresco de `useLiveQuery` tras inserciones masivas en transacción (afecta a la importación y la restauración, todavía no existen);
  - los íconos de categoría son provisionales.
- **Costo de verificación:** Jest 11 pruebas en ~1 s; typecheck + lint + doctor < 1 min; 1 build de EAS para el ícono.

## Log

- 2026-12-20, T1: **verificar siempre con `set -o pipefail` o sin `| tail`**; un pipe ocultó un typecheck fallido.

- 2026-12-20: el usuario define las categorías (6 de ingreso y 16 de gasto), «nombre + nota» sin descripción, las cuentas Nequi/Bancolombia/Efectivo en $0 y las favoritas Comida/Transporte/Supermercado → [[0013 Categorías y cuentas iniciales]]. Pide subir develop (hecho: `abeb9c2`).
- 2026-12-20: el diseño final ya no muestra las favoritas en el «+» (lista corta por uso reciente, `CaptureLauncher`). Se guarda `is_favorite` en la categoría porque la 0011 y el usuario las piden; usarlo en la UI es trabajo de diseño.
- 2026-12-20: **conflicto de unidades.** El diseño trabaja en pesos enteros y la 0007 pide `amount_minor` en la unidad ISO (COP = centavos). Se respeta la 0007 en la base y se convierte en el repositorio (`pesos × 100`), sin tocar la UI.
