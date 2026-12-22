---
tipo: decision
estado: aceptada
fecha: 2026-12-20
---

# 0009 — Dirección visual: Billete colombiano

## Contexto

La [[Identidad visual]] pedía primero un design system propio. La [[0004 Paleta inicial neutra]] fijó varios colores con significado sobre superficies neutras, sin el verde del logo provisional. Con la skill Impeccable se compararon tres direcciones para la pantalla de Inicio: «Zócalos de Guatapé» (la del sorteo), «Billete colombiano» y «Lo usual» (app de finanzas blanca con un azul de acento).

## Decisión

**Billete colombiano**: cada cuenta tiene una tinta propia, como las denominaciones de los billetes, sobre neutros de papel polímero.

- **Color:** fondo `#EEF1EC` (claro) / `#15171C` (oscuro), tinta `#2A2F3A`. Tintas de cuenta: violeta, naranja, rojo, ocre, acero y turquesa, todas con contraste ≥ 4.5:1 para texto blanco. Una tinta significa una cuenta y nada más.
- **Ingresos en verde** (`#2B7555`); **los gastos van en la tinta normal, no en rojo**: LESS informa, no regaña. Esto responde por ahora la pregunta abierta del verde como color semántico.
- **Tipografía: Geist** (licencia OFL), con cifras tabulares. El saldo total se lee como el numeral de un billete.
- **Único ornamento:** anillos finos de guilloche en el campo del saldo y en las tarjetas.
- **Íconos:** Feather (el mismo trazo que Lucide) mientras no haya una build con react-native-svg.
- **Un solo lenguaje visual** en Android y en iPhone.

Cambios pedidos por el usuario al elegir:
1. El botón de registrar lleva **solo el símbolo «+»**.
2. Un ícono junto a «Cuentas» **agrupa las tarjetas en una pila** tipo Google Wallet; tocar una de atrás la trae al frente y deslizar la del frente hacia abajo la manda al fondo.

## Consecuencias

- Tokens en `src/design/tokens.ts`; sistema documentado en `DESIGN.md` y `PRODUCT.md` en la raíz.
- Implementación: `odd/tasks/design-system-inicio.md`.
- Pendiente: háptica (expo-haptics) e íconos Lucide requieren una nueva development build.
