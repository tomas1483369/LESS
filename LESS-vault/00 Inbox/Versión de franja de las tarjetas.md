---
tipo: idea
estado: hecha
creado: 2026-12-20
tags: [diseño, tarjetas, inicio]
---

# Versión de franja de las tarjetas

## La idea

Los diseños ilustrados de [[0015 Diseños de tarjeta de cuenta]] están hechos para la tarjeta grande (Billetera). En la franja de la pila del Inicio (96 dp) casi solo se ve el color. Cada diseño tendría **dos versiones**: la ilustración completa para la Billetera y una **versión de franja** para el Inicio, con el mismo fondo y un motivo pequeño y claro a la derecha (la trenza del vueltiao, un sombrero, una cabina, una esmeralda…).

## Por qué importa

Reconocer cada cuenta en la pila del Inicio, que es lo que más se ve.

## Cómo podría funcionar

- La cuenta sigue guardando **una sola clave de diseño**; solo cambia el dibujo según el tamaño (`full` → ilustración; `stacked`/`compact` → versión de franja).
- Se diseña en el navegador a tamaño real de franja y se pasa a `cardArtSvg.ts`.

## Resultado (2026-12-20)

Hecha: cada diseño tiene su versión de franja en `src/design/cardArtStrip.ts` (viewBox 380 × 96). Arriba asoma una pista del diseño bajo la línea del nombre (el zigzag del vueltiao, el cable del teleférico, la curva de los arcos, la copa del sombrero, las vetas de la roca…) para distinguir las cuentas oscuras en la pila minimizada; abajo a la derecha va el motivo en pequeño. Verificado en el A56. El autor puede volver a cambiarlas más adelante.

## Dudas / riesgos

- 20 diseños × 1 versión de franja: conviene hacerlo por familias.

## Relacionado

- `odd/tasks/arte-tarjetas.md` · [[0015 Diseños de tarjeta de cuenta]]
