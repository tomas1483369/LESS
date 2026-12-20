# design-system-inicio

> Documento de feature ODD. Única autoridad del trabajo. Memoria: nota de proyecto `odd-design-system-inicio` (sincronizada).

## Objetivo

Crear el design system de LESS (tokens y componentes base) con la dirección visual **Billete colombiano** y aplicarlo a la navegación inferior, la pantalla **Inicio**, la **pila de tarjetas de cuentas** y un primer **registro rápido**.

## Problema

La app solo muestra un texto de bienvenida. No hay tokens, componentes, navegación ni una pantalla que permita ver saldos y registrar un gasto.

## Por qué

El orden acordado en [[Identidad visual]] es: 1) identidad y design system → 2) navegación y componentes → 3) pantallas. La escena principal es registrar un movimiento justo al pagar (PRODUCT.md), así que Inicio y el registro mandan.

## Alcance

- Incluye: tokens (color claro/oscuro, tipografía Geist, espaciado, radios, elevación), formato de COP, componentes base, barra de pestañas propia (Inicio, Movimientos, Billetera, Más), Inicio con saldo total, cuentas (fila ↔ pila tipo Wallet con gesto para traer una al frente), movimientos recientes, botón «+» y pantalla de registro rápido con datos de ejemplo en memoria.
- Excluye: tablas reales de la base de datos (feature del modelo de datos), presupuestos, metas, analítica, Pausa, háptica (requiere nueva development build) e íconos Lucide (requieren react-native-svg y nueva build).

## Restricciones

- Expo SDK 58; solo dependencias JS (sin nueva development build en esta feature).
- Datos de ejemplo marcados como sintéticos (`src/features/demo`).
- Un solo lenguaje visual en Android y iPhone; respetar zonas seguras, escalado de letra y reducción de movimiento.
- Dirección visual: `.impeccable/surfaces/` (contrato de dirección) y decisión 0009 del vault.

## Configuración

- TDD: off — fuente: elección del usuario 2026-12-20 («Sin TDD por ahora») — runner: — (sin Jest)
- RDD: off — fuente: default de la skill
- Modo de orquestador: organic
- Autorización de commits locales: sí (2026-12-20, «Sí, commits locales»)
- Estrategia de entrega: ask-on-risk
- chain_strategy: —
- Pronóstico de líneas de autoría: ~1 200 — Conteo acumulado: 0
- Duración observada de la suite: — (no hay suite; verificaciones: `npm run typecheck`, `npm run lint`, `npm run doctor`, capturas en el A56)

## Tareas

- [ ] **T1** — Tokens, tema claro/oscuro, fuentes y formato de COP
  - Aceptación: `src/design/tokens.ts` y `useTheme()` resuelven claro/oscuro; Geist carga antes de ocultar el splash; `formatCOP(-8500)` → `−$ 8.500`.
  - Risk: none
  - Evidencia:
  - Commit: pendiente
  - Revisión: passive
- [ ] **T2** — Componentes base y barra de pestañas
  - Aceptación: Text, Icon, AccountCard, MovementRow, BalanceHero (guilloche), botón «+»; barra con indicador de píldora; las cuatro pestañas navegan.
  - Risk: none
  - Evidencia:
  - Commit: pendiente
  - Revisión: passive
- [ ] **T3** — Inicio y pila de tarjetas
  - Aceptación: Inicio muestra saldo, cuentas y movimientos; el ícono junto a «Cuentas» alterna fila ↔ pila; en la pila, tocar una tarjeta o deslizar la del frente hacia abajo cambia la del frente.
  - Risk: none
  - Evidencia:
  - Commit: pendiente
  - Revisión: passive
- [ ] **T4** — Registro rápido
  - Aceptación: «+» abre el registro; teclado numérico, gasto/ingreso, cuenta y categoría; Guardar agrega el movimiento al Inicio y actualiza saldos (en memoria).
  - Risk: none
  - Evidencia:
  - Commit: pendiente
  - Revisión: passive
- [ ] **T5** — Verificación en el A56, revisión final y documentación
  - Aceptación: capturas claro/oscuro y letra grande sin cortes; revisión final; DESIGN.md; decisión 0009 en el vault.
  - Risk: none
  - Evidencia:
  - Commit: pendiente
  - Revisión: passive

## Slices / PRs

| Slice | Commits | Líneas | Estado |
|---|---|---|---|

## Evidencia de verificación

## Progreso

## Siguiente paso

T1.

## Log

- 2026-12-20 — Dirección visual elegida en la ronda de Impeccable: **Billete colombiano**, con dos cambios del usuario: botón de registrar solo con «+», y cuentas agrupables como tarjetas apiladas que se mueven para traer una al frente (como Google Wallet).
- 2026-12-20 — Íconos: Feather de `@expo/vector-icons` (mismo trazo que Lucide, sin dependencia nativa) hasta que haya una build con react-native-svg.
