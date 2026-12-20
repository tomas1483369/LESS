# editar-movimientos

> Documento de feature ODD. Única autoridad de este trabajo. Memoria: `odd-editar-movimientos`.
> Rama: `feat/editar-movimientos` (sale de `develop` en `17e232b`). Vault: [[0011 Flujo de registro con categorías primero]], [[0007 Stack tecnológico]].

## Objetivo

Corregir o eliminar un movimiento ya registrado: tocarlo en el Inicio o en Movimientos, cambiar cualquier dato (monto, categoría, cuenta, pagado, fecha, nombre o nota) o eliminarlo.

## Problema

Hoy un error solo se puede deshacer en los 5 segundos del aviso. Después, el movimiento queda mal para siempre.

## Por qué

El usuario delegó la elección («con lo que te parezca adecuado»). Corregir es básico para confiar en los saldos, y va antes que las transferencias o que editar categorías.

## Alcance

- Incluye:
  - filas de movimiento tocables (Inicio y Movimientos);
  - el mismo formulario de registro en modo edición (ruta `movimiento/[id]`), con los datos precargados;
  - «Eliminar movimiento» con confirmación (borrado lógico);
  - `updateMovement` en el store.
- Excluye:
  - cambiar el tipo (gasto ↔ ingreso): se elimina y se registra de nuevo;
  - editar varios a la vez;
  - el historial de cambios.

## Restricciones

- Reutilizar `CaptureForm`; no duplicar el formulario.
- En `src/design` solo se agrega una prop opcional `onPress` a `MovementRow`, sin cambiar su aspecto.
- Al editar se conservan `id` y `created_at`; cambia `updated_at`. La hora original se conserva.

## Configuración

- TDD: on para `src/domain` y los mapeos. Runner: `npm test`.
- Commits locales: sí, por tarea. Integración: `merge --no-ff` (0008).
- Pronóstico: unas 250 líneas de autoría.

## Tareas

- [x] **T1**: mapeo `movementPatch` (pruebas RED → GREEN) + `updateMovement` en el store.
  - Risk: none
  - Evidencia (2026-12-20): **RED** con «movementPatch is not a function» (1 falla; la prueba de monto 0 pasaba por accidente en RED). **GREEN**: Jest 22/22. typecheck y `eslint --no-cache --max-warnings 0` pasan.
- [x] **T2**: formulario en modo edición + ruta `movimiento/[id]` + Eliminar con confirmación.
  - Risk: none
- [x] **T3**: filas tocables en el Inicio y en Movimientos.
  - Risk: none
  - Evidencia T2–T3 (2026-12-20):
    - `CaptureForm` recibe `movement?`: precarga categoría, cuenta, monto, pagado, fecha (local), hora original, nombre y nota. Títulos «Editar gasto/ingreso» y «Guardar cambios». En edición no hay autoFocus en el monto.
    - «Eliminar movimiento» con `Alert` de confirmación → borrado lógico → volver.
    - Ruta modal `movimiento/[id]` (si el movimiento ya no existe, lo dice).
    - `MovementRow.onPress` opcional: se envuelve en `Pressable` con ripple y la etiqueta «… Editar»; sin `onPress`, se ve igual que antes.
    - Filas tocables en Inicio (`MovementList`) y en Movimientos.
    - typecheck, `eslint --no-cache --max-warnings 0`, Jest 22/22 y doctor 20/20 pasan.
- [x] **T4**: verificar en el A56: editar un monto (cambia el saldo), cambiar de pagado a pendiente, eliminar, y que se conserve al reiniciar.
  - Risk: none
  - Evidencia (2026-12-20): el **usuario probó** en el A56 editar, recibir el pendiente, eliminar y reiniciar: «sí, sí funcionan». (Mi captura automática salió negra porque la pantalla del teléfono estaba apagada; no se forzó a encenderla.)

## Progreso

- 2026-12-20: se crean el documento y la rama.

## Siguiente paso

Feature cerrada; se integra en develop y se sube.

## Log

- 2026-12-20: elegida por el agente (el usuario delegó): corregir movimientos es más básico que las transferencias o editar categorías.
