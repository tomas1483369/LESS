---
tipo: decision
estado: aceptada
fecha: 2026-12-21
---

# 0023 — Presupuestos por categoría

## Contexto

Los presupuestos quedaron para después de la versión 1 ([[0005 Alcance de la versión 1]]). Con la app lista para el 1 de enero, el autor pidió seguir con ellos, sobre la hoja «Gastos del mes» del Inicio (inspirada en la hoja «Budget» de Budge, ver [[Gráficas como en Budge]]). El autor eligió las tres opciones recomendadas (2026-12-21).

## Decisión

- **Límite fijo cada mes por categoría de gasto.** Se define una vez y se repite todos los meses. Si se cambia, aplica **desde el mes actual**; los meses anteriores conservan el límite que tenían (se guarda desde qué mes rige cada valor).
- **Los pendientes cuentan aparte:** la barra muestra lo pagado y, en un tono más claro, lo pendiente; «disponible» = límite − pagado − pendiente.
- **Total del mes = suma automática** de los límites; no se define aparte.
- Quitar un límite = guardar «sin límite» desde el mes actual.
- Los presupuestos se guardan en la base cifrada (tabla `budgets`, montos en unidad mínima ISO 4217) y entran en la copia de seguridad. Una copia anterior sin presupuestos se restaura sin ellos.
- Solo avisos visuales (rojo al pasarse); LESS no envía notificaciones.

## Consecuencias

- Migración 0003 de la base (llega también por actualización, sin reinstalar).
- La hoja del Inicio pasa a ser la de presupuestos; las categorías sin límite siguen apareciendo con su gasto.
