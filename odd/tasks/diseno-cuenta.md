# diseno-cuenta

> Documento de feature ODD. Única autoridad de este trabajo. Memoria: `odd-diseno-cuenta`.
> Rama: `feat/diseno-cuenta` (sale de `develop` en `a893625`). Vault: [[0015 Diseños de tarjeta de cuenta]], [[0014 Editar el saldo como saldo actual]].

## Objetivo

Que cada cuenta guarde qué diseño de tarjeta usa, y que el usuario lo elija en «Editar cuenta» entre los diseños de la 0015.

## Problema

Los 20 diseños existen (sesión de diseño), pero la cuenta no guarda ninguna elección: hoy cada una toma el diseño de su banco **según el nombre**.

## Alcance

- Incluye:
  - la columna `card_art` en `accounts` con su migración;
  - el mapeo y las validaciones;
  - `cardArt` en `AccountInput`, `addAccount` y `updateAccount`;
  - un selector agrupado con `cardArtFamilies` en el formulario de cuenta;
  - pasar `art` a las tarjetas (Inicio, Billetera y vista previa).
- Excluye: diseños nuevos y cambios en `src/design/cardArt*` o `AccountCard` (son de la sesión de diseño).

## Restricciones

- `card_art` **puede ser nulo**: nulo = el diseño de su banco por el nombre (`defaultArtFor`), y para cualquier otro nombre, `generico`. Así las cuentas existentes no pierden el diseño que ya muestran, y el resultado por defecto es el mismo que pide el traspaso (`generico` para cuentas sin banco reconocido).
- Una clave guardada que ya no exista en `cardArts` se lee como nula (por si se retira un diseño).
- Sin módulos nativos nuevos: no hace falta una build (react-native-svg ya está en la build instalada).

## Configuración

- TDD: on para `src/domain` (aquí no hay reglas de dominio nuevas; el mapeo lleva pruebas). Runner: `npm test`.
- Commits locales: sí, por tarea. Integración: `merge --no-ff` (0008).
- Pronóstico: unas 200 líneas de autoría.

## Tareas

- [x] **T1**: esquema + migración `0001` (`card_art` nulo) + tipos + mapeo con validación de la clave (pruebas RED→GREEN).
  - Risk: none
- [x] **T2**: store: `cardArt` en `addAccount` y `updateAccount`.
  - Risk: none
- [x] **T3**: el selector de diseño en el formulario de cuenta y `art` en las tarjetas.
  - Risk: none
  - Evidencia T1–T3 (2026-12-20):
    - **RED**: 3 pruebas de mapeo fallan (clave elegida, nulo, clave retirada). **GREEN**: 20/20.
    - Migración `0001_account_card_art.sql` (`ALTER TABLE accounts ADD card_art text`).
    - `toCardArt` valida contra `cardArts` (usa `hasOwnProperty`, no `Object.hasOwn`, por compatibilidad con Hermes).
    - `cardArt` va en `AccountInput`, `addAccount` y `updateAccount`.
    - Selector «Diseño · <nombre>» agrupado con `cardArtFamilies`: filas horizontales con miniaturas `AccountCard compact` (montos ocultos), radio accesible y borde en la elegida. «Color» solo se muestra con el diseño `generico` (el único que usa la tinta).
    - `AccountStack` pasa `art`.
    - ESLint ignora `.expo/*` (tipos generados).
    - typecheck, `eslint --no-cache --max-warnings 0`, Jest 20/20 y doctor 20/20 pasan.
- [x] **T4**: verificar en el A56: elegir un diseño, verlo en Billetera e Inicio, y que se conserve al reiniciar.
  - Risk: none
  - Evidencia (2026-12-20): después de recargar, la app abre en el A56 con la migración 0001 aplicada (sin pantalla de error) y las tarjetas muestran el diseño por nombre (captura). El **usuario eligió diseños y confirmó** que cambian y se conservan al reiniciar: «sí se conservan».

## Progreso

- 2026-12-20: se crean el documento y la rama, desde el traspaso de la sesión de diseño (0015).

## Siguiente paso

Feature cerrada; se integra en develop y se sube (pedido del usuario).

## Log

- 2026-12-20: el traspaso pedía «por defecto `generico`». Se usa **nulo → por nombre** para no cambiar las tarjetas que ya muestran el diseño de su banco; el resultado para cuentas sin banco reconocido sigue siendo `generico`.
