---
tipo: decision
estado: aceptada
fecha: 2026-12-20
---

# 0015 — Diseños de tarjeta de cuenta

## Contexto

El autor quería reconocer sus cuentas de un vistazo, como en Google Wallet, pero con **diseños propios** y no con el arte de los bancos ([[Diseño real de las tarjetas de cuenta]]). Los primeros diseños, dibujados solo con Views, se quedaron cortos; por eso se instaló `react-native-svg` y los diseños pasaron a SVG.

## Decisión

Cuatro diseños por cuenta, dos por color, con elementos colombianos. Ninguno usa logos, billetes reales ni arte oficial de los bancos.

| Cuenta | Diseños (clave) |
|---|---|
| Nequi (noche berenjena) | Vueltiao (`nequi-vueltiao`), Teleférico (`nequi-teleferico`), Flores (`nequi-flores`), Tejido wayuu (`nequi-wayuu`) |
| Bancolombia (amarillo y negro) | Arcos (`bancolombia-arcos`), Café (`bancolombia-cafe`), Noche (`bancolombia-noche`), Vueltiao (`bancolombia-vueltiao`) |
| Nu (morado) | Morado (`nu-morado`), Degradado (`nu-degradado`), Metal (`nu-metal`), Formas (`nu-formas`) |
| Davivienda (rojo) | Rojo liso (`davivienda-rojo`), Rojo degradado (`davivienda-degradado`), Metal vino (`davivienda-metal`), Portal (`davivienda-portal`) |
| Efectivo (verde) | Verde liso (`efectivo-verde`), Verde degradado (`efectivo-degradado`), Metal verde (`efectivo-metal`), Billete (`efectivo-billete`) |
| Cuentas nuevas | Tinta con guilloche (`generico`) |

- Código: `src/design/cardArtSvg.ts` (diseños completos, para la Billetera), `src/design/cardArtStrip.ts` (versión de franja, para la pila del Inicio; agregada el 2026-12-20) y `src/design/cardArt.tsx` (registro, `cardArtFamilies` para el selector).
- `AccountCard` recibe `art` (la clave) y dibuja el diseño en los tamaños `full`, `stacked` y `compact`.

## Consecuencias

- **Para la sesión de datos:** agregar a la cuenta un campo con la clave del diseño (por defecto `generico`) y el selector en «Editar cuenta» agrupado con `cardArtFamilies`.
- Los diseños se ven solo con una build que incluya `react-native-svg`.
- Si LESS se publica en tiendas, revisar que ningún diseño se confunda con la marca de un banco.

## Cambio (2026-12-20): Davivienda y Efectivo minimalistas

Nequi, Bancolombia y Nu quedaron como estaban. Davivienda y Efectivo se rehicieron en la línea sobria de esas tres: Davivienda siempre en rojo (sin versión blanca) con tonos metálicos; Efectivo siempre en verde, en tono normal y metálico. Las claves anteriores (balcones, colonial, acordeón, zócalos, ruana, esmeraldas, chiva, mono) se retiraron: una cuenta que tuviera una guardada vuelve al diseño de su banco por el nombre (`davivienda-rojo`, `efectivo-verde`).
