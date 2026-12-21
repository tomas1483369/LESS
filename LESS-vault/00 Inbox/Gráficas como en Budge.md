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
