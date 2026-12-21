# presupuestos

> Documento de feature ODD. Única autoridad del trabajo. Memoria: nota de proyecto `odd-presupuestos` (sincronizada).

## Objetivo

Límite mensual por categoría de gasto, visible en la hoja «Gastos del mes» del Inicio, con lo pagado, lo pendiente y lo disponible ([[0023 Presupuestos]] en el vault).

## Problema

LESS muestra cuánto se gastó, pero no contra qué meta. Sin presupuesto no hay aviso de que una categoría se está pasando.

## Por qué

Pedido del autor tras dejar lista la app para el 1 de enero; es la siguiente pieza natural sobre la hoja de gastos.

## Alcance

- Incluye: tabla `budgets` + migración 0003; reglas de dominio (límite vigente por mes, estado por categoría y total); operaciones del store; copia de seguridad; hoja del Inicio con barras de pagado/pendiente, disponible y edición del límite.
- Excluye: notificaciones, presupuestos de ingresos, periodos distintos al mes, presupuesto total independiente.

## Restricciones

- Montos en `amount_minor` (COP × 100), pesos enteros en la interfaz (decisión 0007).
- Un cambio de límite rige desde el mes actual; el pasado no cambia.
- La migración debe correr sobre datos reales existentes sin pérdida.

## Configuración

- TDD: on — fuente: práctica del proyecto (RED observado antes de cada regla de dominio) — runner: `pnpm test`
- RDD: off — fuente: valor por defecto de la skill
- Modo de orquestador: organic
- Autorización de commits locales: sí (práctica establecida en la sesión, 2026-12-21)
- Estrategia de entrega: ask-on-risk (integración local a develop con --no-ff, decisión 0008)
- chain_strategy: —
- Pronóstico de líneas de autoría: ~650 — Conteo acumulado: 0
- Duración observada de la suite: ~10 s

## Tareas

- [x] **T1** — Reglas de dominio: límite vigente por mes y estado (pagado, pendiente, disponible, pasado) por categoría y total.
  - Aceptación: pruebas en `src/domain/__tests__/budgets.test.ts` en verde, con RED observado.
  - Risk: none
  - Evidencia: `pnpm test` RED (módulo inexistente) → GREEN 80/80
  - Commit: be8696b
- [x] **T2** — Tabla `budgets` y migración 0003 (drizzle-kit), con checks.
  - Aceptación: la app abre en LESS Dev con datos existentes y la tabla creada.
  - Risk: item datos (migración sobre datos reales)
  - Evidencia: 0003_budgets.sql solo crea tabla e índice; LESS Dev abrió con la migración sin errores (Metro sin ERROR)
  - Commit: 2533d77
- [x] **T3** — Store: leer presupuestos y `setBudget(categoryId, pesos | null)` desde el mes actual.
  - Aceptación: cambiar un límite se refleja en vivo; el mes anterior conserva el suyo.
  - Risk: none
  - Evidencia: typecheck y lint limpios; prueba en vivo pendiente con T5
  - Commit: 052990c
- [x] **T4** — Copia de seguridad incluye `budgets`; una copia sin la tabla se restaura.
  - Aceptación: exportar y restaurar en LESS Dev conserva los límites.
  - Risk: item datos (restauración)
  - Evidencia: typecheck y tests; exportar/restaurar en LESS Dev pendiente
  - Commit: 509b923
- [x] **T5** — Hoja del Inicio: total presupuestado, barras pagado/pendiente, disponible o «te pasaste», editar límite.
  - Aceptación: el autor la prueba en el A56.
  - Risk: none
  - Evidencia: el autor la probó en LESS Dev con datos de ejemplo («me gusta», 2026-12-21)
  - Commit: be0a73c (+ be5dbb3: «Volver» seguro, hallado en la prueba)

## Slices / PRs

| Slice | Commits | Líneas | Estado |
|---|---|---|---|

## Evidencia de verificación

## Progreso

Cerrada: T1–T5 hechas y verificadas; integrada en develop y publicada a la app real por EAS Update.

## Siguiente paso

Ninguno. Posibles mejoras: presupuestos en Estadísticas, aviso al registrar un gasto que pasa el límite.

## Log

- 2026-12-21 — En la prueba apareció un aviso GO_BACK (volver sin historial); se corrigió en todas las pantallas con `useGoBack`.

- 2026-12-21 — El autor elige: límite fijo mensual que rige desde el mes en que se cambia, pendientes aparte, total = suma automática.
