---
tipo: proyecto
estado: vigente
creado: 2026-12-20
tags: [traspaso, modelo-de-datos, diseño]
---

# Traspaso: diseño → modelo de datos

> Para la sesión que construye el modelo de datos (`src/db`, migraciones, repositorios). La sesión de diseño no toca `src/db`.

## Dónde está el diseño

- Rama **`feat/design-system-inicio`** (sale de `develop`, commits locales, **aún sin integrar en `develop`**). Documento: `odd/tasks/design-system-inicio.md`.
- Decisiones: [[0009 Dirección visual Billete colombiano]], [[0010 Navegar movimientos por mes]], [[0011 Flujo de registro con categorías primero]], [[0012 Logo Sello del menos]].

## El punto de unión

Las pantallas leen **solo** `src/features/demo/store.tsx` (datos de ejemplo en memoria). Para conectar la base real, se reemplaza ese store por los repositorios de Drizzle **manteniendo la misma forma**, y las pantallas casi no cambian:

| Store | Uso en las pantallas |
|---|---|
| `accounts`, `categories`, `movements` | Listas |
| `balanceOf(accountId)`, `total` | Saldos (solo movimientos **pagados**) |
| `addMovement`, `removeMovement`, `restoreMovement` | Registrar y «Deshacer» |
| `justAdded`, `dismissJustAdded` | Aviso «Gasto registrado · Deshacer» |

## Lo que el diseño necesita del modelo

**Movimiento** (además de las reglas de la [[0007 Stack tecnológico]]: UUID, `amount_minor` + `currency_code`, `created_at`, `updated_at`, `deleted_at`):

- `type`: gasto o ingreso (la transferencia entre cuentas aún no tiene pantalla).
- `account_id`, `category_id`.
- `name`: qué fue exactamente («Almuerzo corrientazo»). Si está vacío, la app muestra el nombre de la categoría.
- `note`: nota opcional (hasta 300 caracteres).
- `is_paid`: pagado/recibido o pendiente. **Lo pendiente no suma al saldo ni a los totales del mes.**
- `transaction_date` y la **hora** (`HH:mm`). Puede ser una **fecha futura** (atajo «Mañana» y calendario).

**Categoría:**

- `name`, `icon` (nombre de ícono Feather), `type` (gasto/ingreso).
- `tone`: color por defecto. Valores: `lila`, `durazno`, `cielo`, `arena`, `rosa`, `menta`, `hoja`, `pizarra` (definidos en `src/design/tokens.ts`).
- La lista corta del «+» ordena por **uso más reciente** (fecha + hora del último movimiento) y luego por cantidad de usos: conviene una consulta o un índice para eso.

**Cuenta:** `name`, `kind` («Billetera digital», «Cuenta de ahorros»…), `ink` (`violeta`, `naranja`, `rojo`, `ocre`, `acero`, `turquesa`) y saldo inicial.

**Consultas por mes:** el Inicio y Movimientos filtran por mes del calendario y marcan qué meses tienen movimientos.

**Preferencias (no son datos financieros):** `prefs.hideBalances` (el ojito) ya vive en MMKV.

## Datos de ejemplo

Los datos actuales son sintéticos (Nequi, Bancolombia, Efectivo; categorías de ejemplo). Al conectar la base real hay que quitarlos y quitar la línea «Por ahora las cuentas y los movimientos son de ejemplo» de la pantalla Más.
