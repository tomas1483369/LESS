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
- Autorización de commits locales: sí (2026-12-20, «Sí, commits locales»)
- Estrategia de entrega: ask-on-risk
- chain_strategy: —
- Pronóstico de líneas de autoría: ~600 — Conteo acumulado: ~656
- Duración observada de la suite: —

## Tareas

- [x] **T1** — Registro de diseños de tarjeta por clave (Nequi ×2, Bancolombia ×2, Nu ×2, Davivienda ×2, Efectivo ×3, genérico)
  - Aceptación: `AccountCard` acepta `art` y dibuja cada variante en los tres tamaños con texto legible.
  - Risk: none
  - Evidencia: typecheck y lint limpios; vistas en el A56 en la pantalla less://tarjetas (capturas en `.impeccable/review/tarjetas-*.png`, fuera de git)
  - Commit: 950222e
  - Revisión: passive
- [x] **T2** — Revisión y elección de los diseños
  - Aceptación: el autor ve todas las variantes en el teléfono y elige una por cuenta.
  - Risk: none
  - Evidencia: el autor eligió los 20 diseños en el navegador (página SVG a tamaño real) tras varias rondas; decisión 0015
  - Commit: 4238c1b
  - Revisión: passive
- [x] **T3** — Fijar los diseños elegidos por clave, retirar la muestra y registrar la decisión
  - Aceptación: claves finales exportadas y documentadas para la sesión de datos.
  - Risk: none
  - Evidencia: build con react-native-svg instalada en el A56 (adb install -r); diseños vistos en el Inicio con el diseño por defecto según el nombre; typecheck, lint y expo-doctor 20/20; pantalla less://tarjetas retirada
  - Commit: 4238c1b, c0d1086 y el de retiro de la muestra
  - Revisión: passive

## Slices / PRs

| Slice | Commits | Líneas | Estado |
|---|---|---|---|

## Evidencia de verificación

## Progreso

## Siguiente paso

Feature cerrada. Siguiente en diseño: versiones de franja para el Inicio (`LESS-vault/00 Inbox/Versión de franja de las tarjetas.md`). En datos: campo de diseño en la cuenta y selector en «Editar cuenta» (decisión 0015).

## Log

- 2026-12-20 — Referencias: capturas de las tarjetas reales en Google Wallet (Nequi: berenjena con línea magenta; Bancolombia: amarillo con arcos gruesos de colores), guardadas fuera de git en `.impeccable/reference/tarjetas/`.
- 2026-12-20 — Primera ronda en el A56: el autor quiere al menos 2 diseños por cuenta. Nequi: Noche magenta se parecía a los arcos de Bancolombia → se cambia por palmas de cera; se queda Teleférico. Bancolombia: Arcos y Noche. Efectivo: diseños inspirados en el país (Cocora, Caño Cristales, arriero) en vez de billete/monedas/fajo. Se agregan Nu y Davivienda. Los arcos en tamaños pequeños tapaban el texto → zona de dibujo reservada.
- 2026-12-20 — Los diseños con Views no alcanzaron la calidad buscada; se instaló react-native-svg (22d0bfb), se hizo una development build en EAS y se diseñó en SVG en el navegador. Elegidos 20 diseños (4 por cuenta). Residuos de propuestas, capturas de referencia (Budge, Google Wallet) y scripts temporales borrados a pedido del autor.
- 2026-12-20 — En la franja de la pila los diseños ilustrados casi solo muestran el color; el autor propone una versión por tamaño. Se registra como idea aparte; la feature se cierra para que la sesión de datos use las claves.
- 2026-12-20 — Diseño por defecto según el nombre de la cuenta mientras no exista el campo en datos (c0d1086).
