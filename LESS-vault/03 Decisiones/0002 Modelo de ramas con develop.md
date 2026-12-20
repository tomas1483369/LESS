---
tipo: decision
estado: aceptada
fecha: 2026-12-19
---

# 0002 — Modelo de ramas con develop

## Contexto

ODD solo exige no trabajar en la rama por defecto, una rama por feature y commits por unidad de trabajo. No define una rama de integración ni nombres. El proyecto no se va a manejar solo con `main`.

## Opciones consideradas

- Solo `main` + ramas de feature.
- `main` + `develop` + ramas de trabajo. ← elegida

## Decisión

```
main ─────────────────●──────────────●──── (solo versiones estables)
  │                   ↑              ↑ hotfix/…
develop ──●────●──────●──────●───────●──── (integración)
          ↑    ↑             ↑
      feat/a  fix/b       feat/c
```

| Rama | Sale de | Se integra en |
|---|---|---|
| `main` | — | — (solo recibe versiones) |
| `develop` | `main` | `main` al publicar |
| `feat/<feature>` | `develop` | `develop` |
| `fix/<bug>` | `develop` | `develop` |
| `chore/…`, `docs/…` | `develop` | `develop` |
| `hotfix/<bug>` | `main` | `main` y `develop` |

- `develop` es la rama por defecto para ODD.
- El nombre de la rama de feature coincide con su documento `odd/tasks/<feature>.md`.

## Consecuencias

- Nunca hay commits directos en `main` ni en `develop`.
- Las features grandes en cadena integran en `develop`, no en `main`.

## Pendiente

- ~~Estrategia de integración~~ → [[0008 Integrar ramas con merge commit]].
- Protección de ramas en GitHub.
- Versionado y etiquetas.
