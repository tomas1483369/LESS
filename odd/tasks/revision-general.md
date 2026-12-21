# revision-general

> Documento de feature ODD. Punto 4 de [[Hoja de ruta 2027]]. Rama: `fix/revision-general` (sale de `chore/pnpm`).

## Objetivo

Encontrar y corregir errores antes de usar LESS con plata real el 1 de enero.

## Cómo se revisó

Un revisor independiente (subagente, sin conocer mis conclusiones) leyó el dominio, la base, el store, los formularios, el respaldo y el bloqueo. Confirmó que están bien: la aritmética en centavos, los pendientes, las transferencias, `openingBalanceFor`, las fechas locales, el orden de la lista, las comillas del ATTACH y la transacción de restaurar. Reportó 7 hallazgos.

## Hallazgos y arreglos

- [x] **1 (media-alta)** Al cambiar de teléfono, Android respaldaba `less.db` pero no la clave, y la app quedaba inservible para siempre.
  - Arreglo: `android.allowBackup: false` (requiere build). `openEncryptedDatabase` comprueba la clave leyendo `sqlite_master` (lanza `DatabaseKeyMismatchError`).
  - La pantalla de error ofrece **«Apartar y empezar de cero»**: mueve `less.db` (y `-wal`/`-shm`) a `less.db.no-abre-<fecha>`, sin borrarlos, y reabre una base nueva para restaurar la copia.
- [x] **2 (media)** Guardar sin una cuenta válida cerraba la app.
  - `transferProblem` rechaza ids vacíos (TDD: RED 1 falla → GREEN 50/50).
  - El registro deshabilita Guardar sin cuenta y lo explica.
  - Los dos formularios atrapan el error al guardar y muestran un mensaje.
- [x] **3 (media)** El bloqueo no tapaba las hojas ni las pantallas modales.
  - `LockGate` muestra el bloqueo como un `<Modal>` propio, que queda encima de todo.
  - Al pasar a segundo plano tapa los montos (vista de apps recientes).
- [x] **4 (baja)** Un saldo negativo se veía positivo en Transferir → ahora usa `formatCOP`.
- [x] **5 (baja)** Archivar una cuenta con saldo bajaba el total en silencio → `archiveAccount` exige saldo $0 y lo explica.
- [x] **6 (baja)** Una fila con centavos sueltos (de una copia) cerraba la app → dentro de la transacción de restaurar se verifican los montos y, si hay alguno así, se hace rollback.
- [x] **7 (baja)** Restaurar remontaba el bloqueo y la navegación → `LockGate` pasa por encima de `DataStoreProvider`.

- [x] **8 (pedido del usuario al probar)** Una transferencia o un gasto podía dejar una cuenta en negativo sin aviso → **aviso en rojo, se puede guardar igual** ([[0019 Aviso de saldo negativo]]). `balanceAfter` con TDD: RED «is not a function» → GREEN 54/54.

**Nota a futuro (del revisor):** las migraciones nuevas deben ser nulas o tener DEFAULT, para que las copias viejas se sigan restaurando.

## Evidencia

typecheck, `eslint --no-cache --max-warnings 0`, Jest 54/54 y doctor 20/20 pasan con pnpm (2026-12-20).

En el A56:
- La build `4f133d78` (la primera **compilada con pnpm** en EAS) terminó `FINISHED` y se instaló.
- `dumpsys package` ya no muestra `ALLOW_BACKUP`.
- Metro arma 2 238 módulos desde `node_modules/.pnpm`, sin errores.
- El usuario probó la app con estos cambios y pidió el aviso de saldo negativo (punto 8), que también probó antes de pedir la instalación.
