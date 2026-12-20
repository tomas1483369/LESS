# LESS

## Segundo cerebro: `LESS-vault/` (Obsidian)

El vault de Obsidian es el segundo cerebro del proyecto: la fuente de contexto, ideas y decisiones.

- **Antes de trabajar**, lee `LESS-vault/Inicio.md` y las notas que enlaza y que sean relevantes (visión, decisiones). Antes de decidir algo de producto, revisa si ya hay una decisión en `03 Decisiones`.
- **Cuando el usuario cuente una idea**, regístrala en `LESS-vault/00 Inbox/` (o en `01 Ideas/` si ya está desarrollada), con la plantilla `99 Plantillas/Idea.md`, en el idioma del usuario. Avisa en una línea dónde quedó.
- **Cuando se tome una decisión**, créala en `03 Decisiones/` con el siguiente número (`NNNN Titulo.md`) y la plantilla `Decision.md`, y enlázala desde `Inicio.md`.
- Usa enlaces `[[...]]` entre notas y mantén `Inicio.md` como índice.
- No borres ni reescribas notas del usuario sin pedirlo; agrega o propone cambios.
- El vault es para conocimiento; el seguimiento de implementación vive en `odd/tasks/<feature>.md`, y ambos se enlazan entre sí.

## Desarrollo

- Todo trabajo de desarrollo sigue la skill `odd` (`.claude/skills/odd/SKILL.md`).
- Ramas: `develop` es la rama por defecto; ver la sección "Convención de ramas" de la skill y la decisión `0002`.
