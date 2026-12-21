---
tipo: idea
estado: semilla
creado: 2026-12-21
tags: [estadisticas, graficas, referencia]
---

# Gráficas como en Budge

## La idea

El autor mostró dos capturas de Budge (2026-12-21) como referencia de estilo, para inspirarse y no copiar:

1. **Ingresos y Gastos en dona**: un anillo por tipo, con el total arriba, la porción y el porcentaje de cada categoría con su etiqueta, y debajo una lista de tarjetas con el anillo de porcentaje y el monto. Quiere que la dona **se pueda mover/tocar**.
2. **Ingresos contra gastos en columnas verticales** (en lugar de barras horizontales).
3. **Una opción en el Inicio para ver los gastos**: en Budge es una hoja «Budget» con cada categoría como una fila con relleno de progreso, porcentaje y monto.

## Cómo podría funcionar en LESS

- La dona en SVG (react-native-svg ya está instalado), con los tonos de categoría de LESS. Al tocar o arrastrar se resalta la porción y en el centro se muestran su nombre, monto y %.
- Columnas por mes con Views (ingresos y gastos lado a lado).
- En el Inicio, tocar «Gastos del mes» abre una hoja con las categorías y su barra de progreso. Más adelante sirve de base para los **presupuestos** (asignado / usado / disponible).

## Relacionado

- [[App de referencia - Budge]] · [[Identidad visual]]

## Cómo se comporta la dona de Budge (probado en el A56, 2026-12-21)

- **Arrastrar gira el anillo completo**, y las etiquetas con sus líneas guía siguen a cada porción. Al soltar queda en esa posición (no vuelve).
- **Tocar una porción la hace crecer hacia afuera** y queda resaltada; las demás no se atenúan.
- Cada porción lleva su % dentro del anillo y el nombre afuera con una línea guía. Con muchas porciones pequeñas, las etiquetas se enciman y se cortan.
- Un botón redondo a la derecha del título **oculta o muestra la gráfica** (queda solo la lista).
- Hay filtros **All / Paid / Unpaid** y la lista debajo con un anillo de % por categoría.
- Arriba, Analytics tiene una gráfica de área del saldo día a día con rangos 1M…5Y (idea para «Evolución del saldo»).

## Estado (2026-12-21)

- **Hecho** e integrado en develop (3fe70ea): dona giratoria con nombres afuera y % adentro, toque que hace sobresalir la porción, tarjetas por categoría, botón para ocultar la gráfica por sección, y columnas de ingresos contra gastos. El autor lo probó en el A56 («me gusta»).
- **Pendiente:** la opción en el Inicio para ver los gastos por categoría (base para los presupuestos).
