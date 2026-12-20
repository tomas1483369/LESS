# editar-cuentas

> Documento de feature ODD. Única autoridad de este trabajo. Memoria: nota de proyecto `odd-editar-cuentas`.
> Rama: `feat/editar-cuentas` (sale de `develop` en `3f18e04`). Vault: [[0013 Categorías y cuentas iniciales]], [[0014 Editar el saldo como saldo actual]].

## Objetivo

Que el usuario ponga sus saldos reales y administre sus cuentas: editar el nombre, el tipo, el color y el saldo; crear cuentas nuevas y archivar las que no usa.

## Problema

Las cuentas arrancan en $0 (0013) y no hay forma de cambiarlas, así que los saldos que muestra LESS no son los reales.

## Por qué

Sin saldos reales, el dashboard y la billetera no sirven para decidir. Es lo que el usuario eligió como siguiente paso (2026-12-20).

## Alcance

- Incluye:
  - en Billetera, tocar una cuenta → pantalla de edición; botón «Nueva cuenta»;
  - campos: nombre, tipo (texto libre con sugerencia), color (las 6 tintas de la 0009) y **saldo actual**;
  - archivar una cuenta **solo si no tiene movimientos** (borrado lógico);
  - las reglas de dominio con TDD.
- Excluye:
  - cuentas de crédito con saldo negativo como concepto propio;
  - reordenar cuentas;
  - archivar cuentas con movimientos (requiere decidir qué pasa con su historial);
  - transferencias.

## Restricciones

- Diseño: usar los componentes y tokens existentes (`src/design`), con el mismo patrón que el formulario de registro (cajas `surface` + `hairline`, cerrar con «x», botón primario abajo). Sin estilos nuevos que no salgan de los tokens.
- Datos: el saldo inicial se guarda en `opening_balance_minor` (con signo). La UI pide el **saldo actual** y se calcula `saldo inicial = saldo actual − (ingresos pagados − gastos pagados)` (0014).
- El saldo actual que escribe el usuario es ≥ 0 (cuentas de débito y efectivo); el saldo inicial calculado puede ser negativo.

## Configuración

- TDD: on para `src/domain`. Fuente: el usuario (2026-12-20). Runner: `npm test` (Jest, jest-expo).
- RDD: off. Modo: organic.
- Commits locales: sí, por tarea. Integración: `merge --no-ff` (0008).
- Pronóstico: unas 450 líneas de autoría. Conteo: —.
- Duración de la suite: ~1 s.

## Tareas

- [x] **T1**: dominio con TDD: conversión con signo de `amount_minor`, y saldo inicial a partir del saldo actual.
  - Aceptación: hay RED observado y luego GREEN; `npm test` pasa.
  - Risk: alto (cálculo de dinero) → commit propio.
  - Evidencia (2026-12-20): **RED** con `npx jest src/domain`: 4 fallan («signedPesosToMinor / openingBalanceFor is not a function») y 8 pasan. La prueba «rechaza lo que no son pesos enteros» pasaba en RED por accidente, porque llamar a una función inexistente también lanza; con el código real valida el rango. **GREEN**: 16/16. typecheck y `eslint --no-cache --max-warnings 0` pasan.
  - Commit: el de T1.
- [x] **T2**: store: `addAccount`, `updateAccount`, `archiveAccount` (solo sin movimientos), con el mapeo del saldo inicial con signo.
  - Aceptación: typecheck, lint y Jest pasan.
  - Risk: none
  - Evidencia (2026-12-20): `AccountInput` en types. En el store: `addAccount` (saldo inicial = saldo actual, `sort_order` al final), `updateAccount` (`openingBalanceFor`), `movementCountOf` y `archiveAccount` (false si tiene movimientos; borrado lógico). El mapper lee el saldo inicial con signo: RED observado («amount_minor inválido: -20000000»), luego GREEN. Jest 17/17; typecheck y `eslint --no-cache --max-warnings 0` pasan.
  - Commit: el de T2.
- [x] **T3**: pantallas: rutas `cuenta/[id]` y `cuenta/nueva` con el formulario; filas de Billetera tocables; «Nueva cuenta».
  - Aceptación: typecheck, `eslint --no-cache --max-warnings 0` y doctor pasan.
  - Risk: none
  - Evidencia (2026-12-20): `src/features/accounts/AccountForm.tsx` usa el patrón del formulario de registro (cajas `surface`/`hairline`, «x», botón primario) y una **vista previa en vivo** con `AccountCard` (stacked). Tiene nombre, tipo, color (6 tintas como radio, 48 dp, check) y saldo actual con una aclaración. «Archivar cuenta» explica cuando no se puede. Rutas modales `cuenta/[id]` y `cuenta/nueva`. Billetera: filas tocables con chevron y «Nueva cuenta». Un saldo actual negativo se conserva mientras no se toque el campo. typecheck, `eslint --no-cache --max-warnings 0`, Jest 17/17 y doctor 20/20 pasan.
  - Commit: el de T3.
- [x] **T4**: verificar en el A56: poner un saldo real, renombrar, cambiar el color, crear una cuenta y archivarla, y comprobar que todo se conserva al reiniciar.
  - Aceptación: evidencia en este documento.
  - Risk: none
  - Evidencia (2026-12-20): el editor de Nequi en el A56 muestra la vista previa, los campos, los 6 colores, «Saldo actual −20.000», «Guardar cambios» y «Archivar cuenta» (captura + `uiautomator`). El **usuario probó** editar, crear y el resto en su teléfono: «ya probé lo que hiciste y funciona».
  - Commit: —

## Evidencia de verificación

## Progreso

- 2026-12-20: se crean el documento y la rama.

## Siguiente paso

Feature cerrada; se integra en develop (`merge --no-ff`).

## Log

- 2026-12-20: el usuario, mirando el A56, pide dos cambios en el Inicio: (1) quitar el encabezado «Movimientos recientes» + «Ver todos» (la pestaña Movimientos ya cumple esa función) para que quepan más movimientos; (2) acercar «Cuentas» al saldo total. Hechos en commits aparte (`style/feat(home)`), fuera del alcance original de esta feature. Además, los 6 colores ahora caben en una fila (44 dp + hitSlop = 48 dp).

- 2026-12-20: el usuario elige «Editar cuentas y saldo inicial» como siguiente feature.
- 2026-12-20: se edita el **saldo actual** y no el «saldo inicial», porque es el número que el usuario ve en su banco → [[0014 Editar el saldo como saldo actual]].
