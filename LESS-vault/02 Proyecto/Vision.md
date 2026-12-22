---
tipo: proyecto
estado: casi cerrado
creado: 2026-12-19
actualizado: 2026-12-19
---

# Visión de LESS

> Punto 1 de [[Descubrimiento inicial]]. Lo marcado con *(inferido)* sale del documento de [[Identidad visual]] y todavía hay que confirmarlo. Lo marcado con ✅ lo confirmó el usuario.

## Qué es

*(inferido)* Una aplicación de finanzas personales, pensada primero para móvil.

**Lema:** "Keep what matters".

## Para quién

*(inferido)* Personas en Colombia: se mencionan cuentas como Nequi, Bancolombia y efectivo.

✅ **Uso personal** al inicio: una persona y sus finanzas, sin cuentas compartidas por ahora.

## Problema que resuelve

*(inferido)* Ayudar a gastar con más intención, reducir los gastos innecesarios y conservar dinero para lo que importa.

## Funcionalidades mencionadas

*(inferido)*

- **Billetera visual:** tarjetas por cuenta o medio de pago, con su saldo.
- **Dashboard:** saldo total, cuentas, ingresos, gastos, presupuestos, objetivos y movimientos recientes.
- **Registro rápido de transacciones:** sugerencias, categorías recurrentes y favoritas.
- **Presupuestos:** cuánto se asignó, cuánto se usó y cuánto queda.
- **Objetivos de ahorro:** progreso, dinero acumulado y lo que falta.
- **Analítica:** patrones de consumo, comparaciones y filtros.
- **Pausa:** una experiencia reflexiva antes de comprar, sin prohibir ni juzgar.
  - ✅ Se activa de dos formas: **la activa el usuario**, o **la app la sugiere ante un gasto grande**.
  - ✅ **Cada usuario configura** qué cuenta como gasto grande (su propio umbral).
  - ✅ Durante la Pausa, la app hace **una pregunta: ¿es realmente necesario?**

## Cómo funciona

- ✅ **Los movimientos se registran a mano.** No hay conexión con bancos ni billeteras.

## Alcance de la versión 1

- ✅ **Meta: una versión sólida para empezar a usar LESS el 1 de enero de 2027**, desde cero (sin importar el historial de Budge) (2026-12-20).

- ✅ Una parte de la UI y las funcionalidades más básicas. El producto crecerá por iteraciones ([[0005 Alcance de la versión 1]]).
  - **Entra:** billetera con cuentas, registro manual de gastos e ingresos, categorías y dashboard básico.
  - **Después:** presupuestos, objetivos de ahorro, analítica y Pausa.

## Datos

- ✅ Al inicio se **guardan en el teléfono**, porque solo los usará el autor ([[0006 Datos locales primero]]).
- La nube queda abierta: se evaluará si aparece una buena propuesta.

## Ambición

- ✅ Hacer algo **mejor que YNAB** y que las apps de finanzas personales que ya existen.
- ✅ El diseño **combina lo mejor de Google, Apple y Meta**, que no tienen apps de finanzas personales: se toman sus principios, no sus tecnologías.

## Qué NO es

- ✅ **No hay versión web por ahora.** Es una app para Android y iPhone, con prioridad en Android.

- ✅ No es un agregador bancario: no se conecta a los bancos (por ahora).
- ✅ No es una app compartida (por ahora).

## Preguntas abiertas

- [x] ¿Cómo entra la información? → registro manual.
- [x] ¿Quién activa **Pausa**? → el usuario, o la app ante un gasto grande.
- [x] ¿Uso individual o compartido? → personal al inicio.
- [x] ¿Qué es un "gasto grande"? → lo configura cada usuario.
- [x] ¿Qué hace la app durante una Pausa? → pregunta si es realmente necesario.
- [x] ¿Qué entra en la versión 1? → billetera, registro manual, categorías y dashboard básico.
- [x] ¿Dónde se guardan los datos? → en el teléfono al inicio (la nube sigue abierta).
- [ ] ¿Copia de seguridad o sincronización? Ver la propuesta en [[0006 Datos locales primero]].
- [ ] ¿Cuál es el modelo de negocio?
