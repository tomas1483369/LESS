# LESS

## Segundo cerebro: `LESS-vault/` (Obsidian)

El vault de Obsidian es el segundo cerebro del proyecto: la fuente de contexto, ideas y decisiones.

- **Antes de trabajar**, lee `LESS-vault/Inicio.md` y las notas que enlaza y que sean relevantes (visión, decisiones). Antes de decidir algo de producto, revisa si ya hay una decisión en `03 Decisiones`.
- **Cuando el usuario cuente una idea**, regístrala en `LESS-vault/00 Inbox/` (o en `01 Ideas/` si ya está desarrollada), con la plantilla `99 Plantillas/Idea.md`, en el idioma del usuario. Avisa en una línea dónde quedó.
- **Cuando se tome una decisión**, créala en `03 Decisiones/` con el siguiente número (`NNNN Titulo.md`) y la plantilla `Decision.md`, y enlázala desde `Inicio.md`.
- Usa enlaces `[[...]]` entre notas y mantén `Inicio.md` como índice.
- No borres ni reescribas notas del usuario sin pedirlo; agrega o propone cambios.
- El vault es para conocimiento; el seguimiento de implementación vive en `odd/tasks/<feature>.md`, y ambos se enlazan entre sí.

## Retomar el proyecto en otro PC

- **Memoria de Claude:** hay una copia en `LESS-vault/98 Memoria de Claude/`. Si la memoria local está vacía, cópiala a la carpeta `memory/` del proyecto en `~/.claude/projects/` (ver su `Leeme.md`).
- **Skill `odd`:** no está en el repositorio. Si falta `.claude/skills/odd/`, copiarla desde la copia del autor (`Descargas\skill-odd`).

## Desarrollo

- Todo trabajo de desarrollo sigue la skill `odd` (`.claude/skills/odd/SKILL.md`).
- Ramas: `develop` es la rama por defecto; ver la sección "Convención de ramas" de la skill y la decisión `0002`.
- Stack y reglas de datos: decisión `0007` del vault. Solo Android e iOS, **sin web**.

## Expo (SDK 58)

- Expo cambia en cada SDK: antes de tocar una API de Expo, EAS o React Native, consulta la documentación de la versión instalada (`https://docs.expo.dev/versions/v58.0.0/`, o `https://docs.expo.dev/llms.txt`). No te fíes de lo que recuerdes.
- **Gestor de paquetes: pnpm** (no npm). Instala dependencias con `pnpm expo install <paquete>` (resuelve la versión compatible con el SDK), nunca con `npm install`. Para herramientas sueltas: `pnpm dlx <herramienta>`.
- Seguridad de la cadena de suministro en `pnpm-workspace.yaml`: los scripts de instalación están bloqueados salvo los de `allowBuilds` (revisa cada paquete nuevo que los pida antes de permitirlos), `minimumReleaseAge` en 3 días y `trustPolicy: no-downgrade`.
- Antes de dar una tarea por terminada: `pnpm run typecheck`, `pnpm exec eslint --no-cache . --max-warnings 0`, `pnpm test` y `pnpm run doctor`.
- Las rutas viven en `src/app/` (Expo Router). El resto del código va fuera de `src/app/` (`src/design`, `src/features`, `src/domain`, `src/db`).
- `ios/` y `android/` se generan solos y están en `.gitignore`: nunca los edites a mano; usa `app.json` y config plugins.
- Los módulos nativos (SQLCipher, MMKV) requieren una development build (`pnpm dlx eas-cli build --profile development`), no Expo Go. Sin Android Studio: se compila con EAS y se instala en el A56 con adb.
