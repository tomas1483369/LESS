---
tipo: decision
estado: aceptada
fecha: 2026-12-20
---

# 0008 — Integrar ramas con merge commit

## Contexto

La [[0002 Modelo de ramas con develop]] dejaba pendiente cómo integrar las ramas. Con ODD, cada tarea queda en su propio commit y el documento de feature (`odd/tasks/…`) cita esos commits **por su hash** como evidencia. El usuario delegó la elección («como te parezca mejor»).

## Opciones consideradas

- **Squash:** un solo commit por feature. Rompe los hashes que cita el documento de feature y mezcla las unidades de trabajo.
- **Rebase:** historia lineal, pero reescribe los hashes.
- **Merge commit (`--no-ff`):** conserva cada commit y su hash, y deja un commit que marca dónde entró la feature. ← elegida

## Decisión

- Las ramas `feat/…`, `fix/…`, `chore/…` y `docs/…` se integran en `develop` con **`git merge --no-ff`**, sin squash ni rebase.
- Antes de integrar: typecheck, lint y doctor en verde sobre el resultado.
- Por ahora la integración es **local + push de `develop`**, sin PR, porque el autor trabaja solo y `gh` no tiene sesión iniciada. Cuando haya CI en GitHub Actions (o revisores), la integración pasa a hacerse por PR con merge commit.
- `develop → main` se hace igual, solo al publicar una versión.

## Consecuencias

- La evidencia de ODD (los hashes) sigue siendo válida en `develop`.
- La historia no es lineal; se lee con `git log --first-parent develop` para ver solo las features.
