---
tipo: idea
estado: decidida
creado: 2026-12-20
tags: [diseño, movimientos, navegación]
---

# Navegar movimientos por fecha

## La idea

Ver los movimientos de otras fechas sin depender solo del scroll. Opciones que planteó el autor:

1. Tocar la fecha de arriba para elegir otra.
2. Una fila tipo «brújula» que se desliza a izquierda o derecha hasta la fecha buscada.
3. Lo más minimalista: arriba el mes abreviado y el año (por ejemplo «dic 2026») con un botón desplegable al lado.

## Por qué importa

Con el registro manual, revisar «qué pasó en noviembre» es tan frecuente como registrar. Con el scroll, cada mes más atrás cuesta más.

## Cómo podría funcionar

Propuesta (pendiente de decidir):

- **Mes como unidad**, con el selector «dic 2026 ▾» arriba en Inicio, en el lugar de la fecha larga. En finanzas personales la gente piensa por mes, y el saldo ya muestra los ingresos y gastos del mes.
- Al cambiar el mes, cambian los **ingresos y gastos del mes** y la **lista de movimientos**. El **saldo total** no cambia: es lo que hay hoy.
- **Desplegable:** una hoja inferior con los 12 meses del año en una cuadrícula y flechas para cambiar de año. Los meses con movimientos se marcan, y los meses futuros se desactivan.
- **Gesto de atajo:** deslizar la lista a izquierda o derecha pasa al mes anterior o al siguiente. Es la idea de la «brújula», pero por mes y sin ocupar espacio.
- Si el mes elegido no es el actual, aparece «Volver a hoy».

Descartes y por qué:

- **Tocar la fecha larga:** nadie adivina que la fecha es un botón. Con «▾» la acción se ve.
- **Brújula de días:** 365 días en una fila no se pueden elegir con precisión con el dedo, la mayoría estarían vacíos y ocupa alto en el Inicio.

## Dudas / riesgos

- ¿Va en Inicio, en Movimientos o en las dos? Si va en Inicio, el Inicio pasa a ser «mi mes».
- En español el mes se abrevia «dic», no «dec».
- ¿Se necesita también un rango personalizado, por ejemplo del 15 al 15 del mes siguiente si el salario llega el 15?

## Relacionado

- Decisión: [[0010 Navegar movimientos por mes]]
- [[0009 Dirección visual Billete colombiano]] · [[Vision]]
- `odd/tasks/design-system-inicio.md`
