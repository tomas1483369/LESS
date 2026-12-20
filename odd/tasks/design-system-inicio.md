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
- Pronóstico de líneas de autoría: ~1 200 — Conteo acumulado: ~2 200 (1 193 + 765 + 259)
- Duración observada de la suite: — (no hay suite; verificaciones: `npm run typecheck`, `npm run lint`, `npm run doctor`, capturas en el A56)

## Tareas

- [x] **T1** — Tokens, tema claro/oscuro, fuentes y formato de COP
  - Aceptación: `src/design/tokens.ts` y `useTheme()` resuelven claro/oscuro; Geist carga antes de ocultar el splash; `formatCOP(-8500)` → `−$ 8.500`.
  - Risk: none
  - Evidencia: typecheck y lint limpios; expo-doctor 20/20 (`npx expo-doctor@latest`); Inicio renderizado en el A56 (modo claro, letra 1.15), captura `.impeccable/review/phone.png`
  - Commit: 5af46b0
  - Revisión: passive
- [x] **T2** — Componentes base y barra de pestañas
  - Aceptación: Text, Icon, AccountCard, MovementRow, BalanceHero (guilloche), botón «+»; barra con indicador de píldora; las cuatro pestañas navegan.
  - Risk: none
  - Evidencia: typecheck y lint limpios; expo-doctor 20/20 (`npx expo-doctor@latest`); Inicio renderizado en el A56 (modo claro, letra 1.15), captura `.impeccable/review/phone.png`
  - Commit: 5af46b0 + 0a20905
  - Revisión: passive
- [ ] **T3** — Inicio y pila de tarjetas
  - Aceptación: Inicio muestra saldo, cuentas y movimientos; el ícono junto a «Cuentas» alterna fila ↔ pila; en la pila, tocar una tarjeta o deslizar la del frente hacia abajo cambia la del frente.
  - Risk: none
  - Evidencia: typecheck y lint limpios; código en el commit. **Falta observar en el A56** el gesto/flujo (verificación pausada).
  - Commit: 0a20905
  - Revisión: passive
- [ ] **T4** — Registro rápido
  - Aceptación: «+» abre dos atajos (Gasto, Ingreso) y cada uno su pantalla (`/registrar/gasto`, `/registrar/ingreso`); teclado numérico, cuenta y categoría; Guardar agrega el movimiento al Inicio y actualiza saldos (en memoria).
  - Risk: none
  - Evidencia: typecheck y lint limpios; código en el commit. **Falta observar en el A56** el gesto/flujo (verificación pausada).
  - Commit: 71365a6 + d9f8f84 (atajos)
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
| 1 | 5af46b0 (base del design system) | ~1 193 | local |
| 2 | 0a20905 (shell, Inicio, pila) | ~765 | local |
| 3 | 71365a6 (registro rápido) | ~259 | local |

## Evidencia de verificación

## Progreso

## Siguiente paso

**2026-12-20 (cierre de sesión):** falta verificar en el A56 la pila, el flujo de registro, el selector de mes y el modo oscuro; nueva development build para ver el ícono; revisión final de Impeccable y DESIGN.md.

T5: capturas en el A56 (pila, registro, modo oscuro), revisión final y DESIGN.md. Requiere que el usuario deje el teléfono libre.

## Log

- 2026-12-20 — Dirección visual elegida en la ronda de Impeccable: **Billete colombiano**, con dos cambios del usuario: botón de registrar solo con «+», y cuentas agrupables como tarjetas apiladas que se mueven para traer una al frente (como Google Wallet).
- 2026-12-20 — Íconos: Feather de `@expo/vector-icons` (mismo trazo que Lucide, sin dependencia nativa) hasta que haya una build con react-native-svg.
- 2026-12-20 — Pronóstico superado (~2 200 vs ~1 200): el commit base incluye PRODUCT.md y el documento de feature. La estrategia de entrega se pregunta al publicar.
- 2026-12-20 — `npm run doctor` falla: `expo-doctor` no está instalado localmente; se usa `npx expo-doctor@latest`.
- 2026-12-20 — La verificación en el A56 se pausó: el usuario estaba usando el teléfono y una captura tomó otra app (se borró).
- 2026-12-20 — Cambio pedido por el usuario: el registro con selector Gasto/Ingreso no le gustó. Ahora «+» abre dos atajos y cada uno lleva a su propia pantalla.
- 2026-12-20 — Pantalla en blanco al volver a entrar: el A56 se había desconectado del USB (adb sin dispositivos) y la development build no podía pedir el código a Metro. Pendiente confirmarlo al reabrir.
- 2026-12-20 — Selector de mes en el Inicio («dic 2026 ▾» + hoja con 12 meses), decisión 0010. Ajustes previos del autor: pila compacta por defecto, sin fila de tarjetas ni ícono de vista, avatar a la derecha y fecha a la izquierda, sin «Disponible en N cuentas».
- 2026-12-20 — Registro rehecho tras ver Budge (decisión 0011): atajos de favoritas en el «+», lista de categorías con color, formulario categoría → valor/COP/pagado → día y hora → nombre → cuenta → nota; pagado/pendiente en cada fila. Las 3 propuestas de Impeccable fueron rechazadas.
- 2026-12-20 — Ajustes del autor: ícono de reloj para pendiente; «+» solo con Gasto/Ingreso; lista corta de 5 categorías recientes + «Otra categoría»; selector de mes también en Movimientos; formulario sin scroll con campo de fecha (calendario propio) y menú Hoy/Ayer/Mañana, nota que llena la pantalla; logo Sello del menos (decisión 0012).
- 2026-12-20 — Más ajustes del autor: fecha corta en el formulario, nota compacta, «Guardar» pegado encima del teclado; ojito para ocultar montos (MMKV), acceso a Estadísticas (pantalla de «próximamente»), «$» a la derecha del saldo grande, botón para minimizar la pila. Traspaso para la sesión de datos en `LESS-vault/02 Proyecto/Traspaso diseño a datos.md`.
