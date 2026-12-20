# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

> Android (priority, dev device Samsung Galaxy A56) and iPhone. No web. One shared LESS design language on both (confirmed 2026-12-20); per-OS adaptation is limited to what each OS guarantees: system Back / edge-swipe back, safe areas and insets, system font scaling, Reduce Motion / Remove animations, haptics.

## Users

- The author, a person in Colombia managing their own money (personal use; no shared accounts for now). Their family uses iPhone, so iOS matters from day one.
- Primary scene (confirmed 2026-12-20): **registering a movement right after paying**, in the street or a shop, one-handed and in a hurry. Capture speed is the job that rules the design.
- Secondary: glancing at balances and the state of their money.

## Product Purpose

Personal finance app. Motto: **"Keep what matters."** Help people spend with intention, cut unnecessary spending and keep money for what matters. Success: registering a movement takes seconds, and the user always knows how much they have and where it went, without feeling flooded with data.

## Positioning

- Ambition: better than YNAB and current personal-finance apps (the author's current app is Budge).
- Manual entry by design: no bank connection, no aggregation.
- Real privacy: data lives on the phone in an encrypted database (SQLCipher); no third-party analytics, no Facebook SDK, no advertising ID. Open export/import.
- One coherent UI system (a stated difference from Budge's mixed UI).

## Operating Context

- Accounts are real Colombian money places: e.g. Nequi, Bancolombia, cash (efectivo).
- Works fully offline; no sign-in in v1.
- Backup is a manual encrypted export through the system share sheet (to the user's Drive / iCloud).

## Capabilities and Constraints

- **Version 1 (decision 0005):** wallet with accounts and balances; manual expense and income entry; categories; basic dashboard.
- **Later:** budgets, savings goals, analytics, **Pausa** (a calm, reflective moment before a purchase that asks "¿es realmente necesario?", triggered by the user or suggested above a user-set large-expense threshold; never prohibitive or judgmental), recurring/scheduled expenses calendar, wishlist, biometric lock, CSV import (including from Budge).
- **Language and currency in v1:** Spanish only, COP only (confirmed 2026-12-20). COP shown without decimals. The data model already stores `amount_minor` + `currency_code` for later multi-currency.
- Income, expense and **transfer between accounts** are distinct types. `transaction_date` (when it happened) is separate from `created_at`.
- Stack (decision 0007): Expo SDK 58 + React Native (New Architecture), Expo Router, StyleSheet + own tokens, Reanimated + Gesture Handler + expo-haptics, expo-sqlite + Drizzle, FlatList. Icons: Material Symbols or Lucide (undecided).
- Undecided: whether green stays as a semantic color (income/savings/progress); typeface (candidates Inter, Manrope; licence must be free); exact v1 gestures; business model.

## Brand Commitments

- Name **LESS**, motto **"Keep what matters."**
- Must convey: trust, calm, organization, intelligence, simplicity, a sense of financial control; look like a mature tech product, never a dashboard template or a traditional bank app.
- Craft references (inspiration, never copied): Google (Material 3 / Wallet: structure, cards, meaningful color), Apple (Wallet / iOS: type, whitespace, refinement), Meta apps (navigation, gestures, quick actions, immediate feedback). No screen may look like it was made by one of the three.
- **Palette decision 0004 (provisional):** green is **not** the main color. Several meaningful colors over neutral surfaces. Light and dark modes.
- **The provisional logo's green does not count for the palette** (`assets/brand/logo-provisional.png`; rounded green square with "LESS" in a bold geometric sans). A clean SVG is still needed.
- Wallet accounts shown as individual cards with balance, visual identity and actions.
- Short, discreet motion; performance first; undo where it makes sense.

## Evidence on Hand

- No real user data, testimonials or metrics. Demo content must be labeled synthetic.
- Provisional logo only. Competitive analysis of Budge in `LESS-vault/00 Inbox/App de referencia - Budge.md`.

## Product Principles

1. Capture first: the most frequent act (register a movement after paying) is reachable in one tap and done in seconds.
2. Calm, not judgment: the app informs and supports intention; it never scolds.
3. Privacy is a feature: everything stays on the phone, encrypted, with no tracking.
4. Less on screen: show what matters (balances, recent movements) and hide the rest until asked.
5. One system: every screen speaks the same visual and interaction language.

## Accessibility & Inclusion

Adequate contrast, touch targets (48dp Android / 44pt iOS), system font scaling, reduced-motion support, light and dark modes (stated in the identity brief).
