# transferencias

> Documento de feature ODD. Única autoridad de este trabajo. Memoria: `odd-transferencias`.
> Rama: `feat/transferencias` (sale de `develop` en `55a746e`). Vault: [[0016 Transferencias entre cuentas]].

## Objetivo

Registrar el paso de plata entre cuentas propias sin que cuente como gasto ni ingreso, y verlo, editarlo y eliminarlo desde las listas.

## Problema

Hoy una transferencia solo se puede registrar como un gasto y un ingreso, y eso infla los totales del mes.

## Alcance

- Incluye:
  - reglas de saldo con transferencias (TDD);
  - la tabla `transfers` con su migración, mapeos y store;
  - el formulario de transferencia (nueva y edición, con Eliminar);
  - la opción «Transferencia» en el «+»;
  - filas de transferencia en el Inicio y en Movimientos.
- Excluye: comisiones automáticas (4×1000), transferencias programadas y transferencias a terceros (eso es un gasto).

## Restricciones

- No tocar la lógica de `movements`: los totales del mes siguen saliendo solo de los movimientos.
- En `src/design`, cambios mínimos: la opción en `CaptureMenu` y la variante `transfer` en `MovementRow` (monto sin signo).

## Configuración

- TDD: on para `src/domain` y los mapeos. Runner: `npm test`.
- Commits locales: sí, por tarea. Integración: `merge --no-ff` (0008).
- Pronóstico: unas 550 líneas de autoría (más de 400: se integra como un solo PR local a develop, igual que las anteriores; sin publicar slices).

## Tareas

- [x] **T1**: dominio con TDD: saldo de una cuenta con transferencias, y validación (origen ≠ destino, monto > 0).
  - Risk: alto (cálculo de dinero) → commit propio.
  - Evidencia (2026-12-20): **RED** con 2 fallas («Expected −50000, Received 0» y «transferProblem is not a function»). Las de total y saldo inicial pasaban en RED porque ignorar los dos lados da el mismo resultado; con el código real también quedan validadas. **GREEN**: Jest 26/26. `accountBalance`, `totalBalance` y `openingBalanceFor` aceptan `transfers` (opcional, así las llamadas actuales no cambian). typecheck y lint pasan.
- [x] **T2**: tabla `transfers` + migración `0002` + mapeos (pruebas) + store (`transfers`, `addTransfer`, `updateTransfer`, `removeTransfer`; `balanceOf` las incluye).
  - Risk: none
  - Evidencia (2026-12-20):
    - Migración `0002_transfers.sql` con 2 FK y CHECK (monto > 0, origen ≠ destino, nota ≤ 300) + índice por fecha y hora.
    - Mapeos: **RED** («transferToRow / transferPatch is not a function») → **GREEN**: Jest 29/29.
    - Store: live query de transferencias. `balanceOf`, `total` y `updateAccount` (saldo inicial) las incluyen. `movementCountOf` también cuenta las transferencias, así que una cuenta con transferencias no se archiva.
    - typecheck y `eslint --no-cache --max-warnings 0` pasan.
- [x] **T3**: el formulario de transferencia + ruta + opción en el «+».
  - Risk: none
  - Evidencia (2026-12-20):
    - `src/features/transfers/TransferForm.tsx`: De · ⇄ · A (con el saldo de cada cuenta), Valor («No cuenta como gasto ni ingreso»), Fecha (`DatePickerSheet`), Nota, y el mismo dock de Guardar sobre el teclado que el registro.
    - Valida con `transferProblem`; si origen = destino, avisa «Elige dos cuentas distintas» y desactiva el botón.
    - Edición con «Eliminar transferencia» y confirmación.
    - Rutas modales `transferencia/nueva` y `transferencia/[id]`.
    - `CaptureMenu`: nueva opción «Transferencia» (ícono `repeat`); `CaptureLauncher` la abre.
    - typecheck y `eslint --no-cache --max-warnings 0` pasan.
- [x] **T4**: transferencias en las listas (Inicio y Movimientos), que se pueden tocar para editar.
  - Risk: none
  - Evidencia (2026-12-20):
    - `src/features/movements/feed.ts` (`buildFeed`) mezcla movimientos y transferencias por fecha y hora, con filtro de mes y límite: **RED** («Cannot find module '../feed'») → **GREEN**.
    - `FeedRow` dibuja cualquiera de los dos y abre su edición.
    - `MovementRow` tiene la variante `transfer`: monto sin signo, ícono `repeat` y etiqueta «transferencia».
    - Inicio y Movimientos usan el feed, y los meses con datos incluyen las transferencias.
    - Los totales del mes siguen saliendo **solo** de los movimientos.
    - Jest 31/31; typecheck, lint (0 avisos) y doctor 20/20 pasan.
- [x] **T5**: verificar en el A56.
  - Risk: none
  - Evidencia (2026-12-20): después de recargar la app desde cero, abre en el A56 sin errores nuevos en Metro (captura del Inicio con los saldos). El **usuario probó** crear, editar y eliminar una transferencia: «sí funciona». Un error que se vio en Metro durante el desarrollo vino de un fast refresh a mitad de la edición (`MovementList` ya esperaba `entries` y el Inicio aún no se los pasaba); con la recarga limpia no se repitió.

## Progreso

- 2026-12-20: se crean el documento y la rama.

## Siguiente paso

Feature cerrada; se integra en develop y se sube.

## Log

- 2026-12-20: el usuario elige las transferencias. Tabla propia en lugar de un tipo en `movements` → [[0016 Transferencias entre cuentas]].
