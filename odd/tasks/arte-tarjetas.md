# arte-tarjetas

> Documento de feature ODD. Única autoridad del trabajo. Memoria: nota de proyecto `odd-arte-tarjetas` (sincronizada).

## Objetivo

Diseños propios para las tarjetas de cuenta, elegibles por una clave de estilo: inspirados en Nequi y en Bancolombia, uno propio para Efectivo y uno genérico para cuentas nuevas. Coherentes con [[0009 Dirección visual Billete colombiano]].

## Problema

Todas las tarjetas son iguales (tinta plana + guilloche); no se reconoce cada cuenta de un vistazo como en Google Wallet. Idea: `LESS-vault/00 Inbox/Diseño real de las tarjetas de cuenta.md`.

## Por qué

El autor quiere reconocer sus cuentas como en una billetera real, con diseños propios (sin copiar arte ni logos de los bancos).

## Alcance

- Incluye: componentes de arte por clave de estilo, usables desde `AccountCard` en `compact`, `stacked` y `full`; 2-3 variantes por cuenta; una pantalla de muestra para verlas en el A56.
- Excluye: `src/db` y `src/features/data` (la sesión de datos agrega el campo de diseño a la cuenta y el selector en «Editar cuenta»). Sin logos, marcas ni ilustraciones oficiales.

## Restricciones

- Solo dependencias JS: las formas se dibujan con Views (sin react-native-svg, que pide una build nueva).
- Texto legible sobre cada arte (≥ 4.5:1).

## Configuración

- TDD: off — fuente: feature de diseño anterior y elección del usuario 2026-12-20 — runner: — (las verificaciones son typecheck, lint, doctor y revisión en el A56)
- RDD: off — fuente: default
- Modo de orquestador: organic
- Autorización de commits locales: pendiente de pedir
- Estrategia de entrega: ask-on-risk
- chain_strategy: —
- Pronóstico de líneas de autoría: ~600 — Conteo acumulado: 0
- Duración observada de la suite: —

## Tareas

- [ ] **T1** — Registro de estilos de tarjeta y variantes (Nequi ×3, Bancolombia ×3, Efectivo ×3, genérico)
  - Aceptación: `AccountCard` acepta `art` y dibuja cada variante en los tres tamaños con texto legible.
  - Risk: none
  - Evidencia:
  - Commit: pendiente
  - Revisión: passive
- [ ] **T2** — Pantalla de muestra y revisión en el A56
  - Aceptación: el autor ve todas las variantes en el teléfono y elige una por cuenta.
  - Risk: none
  - Evidencia:
  - Commit: pendiente
  - Revisión: passive
- [ ] **T3** — Fijar las elegidas como `nequi`, `bancolombia`, `efectivo`, `generico`, retirar la muestra y registrar la decisión
  - Aceptación: claves finales exportadas y documentadas para la sesión de datos.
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

- 2026-12-20 — Referencias: capturas de las tarjetas reales en Google Wallet (Nequi: berenjena con línea magenta; Bancolombia: amarillo con arcos gruesos de colores), guardadas fuera de git en `.impeccable/reference/tarjetas/`.
