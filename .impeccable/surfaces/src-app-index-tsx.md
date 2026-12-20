---
version: 1
slug: "src-app-index-tsx"
primary_target: "src/app/index.tsx"
related_targets: []
---

# Inicio (LESS app shell)

- Scope: design system + tab shell + Inicio + stacked wallet + quick capture. Native Android/iOS (Expo).
- Mode: Operate.
- Audience/job: the author registering a movement right after paying, one-handed, in the street; glancing at balances.
- Constraints: Spanish, COP only; data synthetic until the data-model feature; no native deps in this feature.
- Open: haptics and Lucide icons wait for a new development build.

## Direction contract

THESIS: Each money place in your pocket is a denomination: one ink per account, carried everywhere that account appears, over calm polymer-paper neutrals. Refuses the fintech default of a single brand-blue gradient balance card and a white list.

OWN-WORLD: Polymer-paper ground (#EEF1EC light / #15171C dark), ink #2A2F3A, account inks from Colombian banknotes (violet, orange-brown, red, ochre, steel blue, teal) at contrast-safe depth; fine concentric guilloche rings as the only ornament, on the balance field and account cards; Geist with tabular figures; oversized banknote numeral for the total.

STORY: The visitor sees how much they have in total and in each account, sees what moved today, and taps "+" in thumb reach to register a payment in seconds. They can group accounts into a Wallet-style stack and swipe or tap to bring one to the front.

FIRST VIEWPORT: Status bar; balance field card with guilloche, total in a 52sp numeral, month income/expenses beneath; "Cuentas" header with a stack toggle icon and "Billetera" link; three denomination-tinted account cards in a row (or the stack); "Movimientos recientes" grouped by day; square "+" FAB bottom-right above a 4-tab nav bar with pill indicator.

FORM: Pick card "Billete colombiano", direction round position 1 of 7 (impeccable's pick; assigned was candidate 3), seed:18f1bf724df09b04. Signature move: account inks as denominations + the Wallet stack.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
