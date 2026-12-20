---
tipo: decision
estado: aceptada
fecha: 2026-12-20
---

# 0012 — Logo: Sello del menos

## Contexto

El logo provisional (cuadrado verde con «LESS») no encajaba con la [[0004 Paleta inicial neutra]] ni con la [[0009 Dirección visual Billete colombiano]]. Se compararon seis caminos: Pila de cuentas, Sello del menos, Numeral L, Cada vez menos, Esquina de billete y Monograma mínimo.

## Decisión

**Sello del menos**: un sello de billete violeta (`#5E43A3`) con anillos finos de guilloche, un círculo blanco y un signo menos. Resume «less»: gastar menos y conservar lo que importa.

- Fuente vectorial: `assets/brand/logo.svg`.
- Íconos generados con `assets/brand/generar-iconos.py`: ícono de iOS, ícono adaptativo de Android (fondo con anillos y frente con el sello), monocromo para los íconos temáticos y splash (sello blanco sobre violeta).
- Se reemplaza el ícono de plantilla de Expo (`assets/expo.icon`).

## Consecuencias

- El ícono nuevo se ve solo después de una nueva development build o build de release (son recursos nativos).
- El violeta del sello es la tinta de cuenta «violeta»; queda como color de marca. Revisar si alguna cuenta debe evitar ese color para no confundirse con la marca.
