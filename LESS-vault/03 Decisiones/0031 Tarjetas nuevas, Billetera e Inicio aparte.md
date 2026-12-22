---
tipo: decision
estado: aceptada
fecha: 2026-12-22
---

# 0031 Tarjetas nuevas, Billetera e Inicio aparte

## Contexto
Los diseños de [[0015 Diseños de tarjeta de cuenta]] no se parecían lo suficiente a las tarjetas reales, y forzar un mismo diseño en dos tamaños (tarjeta completa y franja) los limitaba. Se hicieron varias rondas de propuestas en el navegador, con las capturas de Google Wallet del autor (Nequi y Bancolombia) y la CMR como referencia. Ver [[0030 Sin foto propia de la tarjeta]].

## Decisión
- Cada cuenta elige **por separado** el diseño de la **Billetera** y el de **Inicio** (columna nueva `accounts.card_strip`, migración 0009).
- Todas las tarjetas de la Billetera llevan **chip y pago sin contacto** dibujados por LESS (genéricos); en Efectivo el chip es plateado, como la CMR.
- Selección del autor (sin logos ni marcas de red):

| Cuenta | Billetera | Inicio |
|---|---|---|
| Nequi | Como la original (ilustración en línea fucsia), Vueltiao (franja vertical), Tejido wayuu, Flores | las mismas |
| Bancolombia | Noche, Arcoíris, Trazos, Negra | Trazos, Negra |
| Nu | Moradita, Ultravioleta, Platino | las mismas |
| Davivienda | Roja, Ondas, Vino, Negra | las mismas |
| Efectivo | Verde CMR, Verde brillo, Clásica, Verde oscuro | las mismas |
| Otras cuentas | Tinta (genérico) | Tinta |

## Consecuencias
- Los diseños no elegidos se retiraron; una cuenta que tuviera uno pasa al primero de su banco.
- Código: `src/design/cardArtSvg.ts` (Billetera), `src/design/cardArtStrip.ts` (Inicio), `src/design/cardArt.tsx` (registro y valores por defecto).

## Cambio (2026-12-22): un solo diseño
Elegir aparte el de Billetera y el de Inicio era demasiado. Ahora se elige **un solo diseño** (el de la Billetera) y la pila del Inicio usa **su franja a juego** (`stripArtFor`); Bancolombia Noche va con la franja Negra y Arcoíris con Trazos. Se quitó la columna `card_strip` (nunca llegó a la app real).
