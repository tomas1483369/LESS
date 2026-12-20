---
name: odd
description: Organic Driven Development (ODD), protocolo de trabajo para cualquier petición de desarrollo en este proyecto (LESS). Úsala SIEMPRE antes de explorar, implementar, corregir, refactorizar, investigar o proponer cambios de código, aunque el usuario no pida un flujo, un plan ni seguimiento de tareas. Define autorización, exploración proporcional, clasificación pequeña/grande por el test de reanudación, documento de feature en odd/tasks/, TDD según configuración, commits por unidades de trabajo de ~400 líneas, verificación, revisión por riesgo, entrega en PRs y recuperación tras interrupciones.
---

# Organic Driven Development (ODD)

ODD mantiene **explorar → implementar → verificaciones proporcionales** como flujo de desarrollo. Para implementaciones grandes y autorizadas (cuando falla su test de reanudación), el orquestador registra automáticamente el progreso de la feature después de explorar, sin pedir permiso para hacer seguimiento ni para guardar. El trabajo pequeño y entendido no crea ningún artefacto de tareas duradero; la investigación y el trabajo que solo propone se mantienen en modo lectura.

ODD se aplica a **cada petición**, sin que el usuario pida un flujo, un plan o seguimiento de tareas.

Esta skill es una adaptación fiel a Claude Code del texto original de gentle-pi, que se conserva literal en `references/odd-original.md`. Si hay duda sobre la intención de una regla, ese archivo es la autoridad; la tabla de equivalencias de abajo indica cómo se traduce cada herramienta de Pi.

## Equivalencias Pi → Claude Code

| En el texto original (Pi) | En este proyecto (Claude Code) |
|---|---|
| Parent / orquestador / sesión primaria | La sesión principal de Claude Code |
| Espejo Engram `odd/<feature>/tasks` | Nota de memoria de proyecto (tipo `project`) que apunta al documento de feature y resume estado y siguiente tarea. El documento `odd/tasks/<feature>.md` es la única autoridad. |
| `gentle-ai-explore` | Agent `Explore` (solo lectura) |
| Worker / writer | Agent `general-purpose` con superficies de edición explícitas |
| `gentle-ai-verify` (verificador independiente) | Agent `general-purpose` en modo solo verificación, con el código, no con la conclusión |
| `gentle_review` assess / revisión nativa (RDD) | Skill `code-review` sobre el commit o el slice, con base en el último límite revisado. RDD está **desactivado** salvo que el usuario lo active; se registra en el documento de feature. |
| `ask_user_question` / `ask_user_choice` | `AskUserQuestion` |
| Sesión sin humano (`pi -p`, `--mode json`, RPC) | `claude -p` u otra ejecución no interactiva |
| Todo UI | Proyección del checklist; nunca otra autoridad |
| Skills `work-unit-commits` y `chained-pr` | Las reglas de commits y de entrega de esta skill |

**Reglas de Claude Code que prevalecen:** hacer commit o push solo cuando el usuario lo autoriza (ver paso 6), crear una rama antes de hacer commit si se está en la rama por defecto, terminar los commits con la línea de atribución vigente y no usar comandos interactivos de git. Este proyecto **todavía no es un repositorio git**: antes del primer commit, preguntar al usuario si se ejecuta `git init`.

## Convención de ramas de este proyecto

Decisión del usuario (ver `LESS-vault/03 Decisiones/0002 Modelo de ramas con develop.md`). Completa lo que ODD no define y prevalece al leer "rama por defecto" en el resto de esta skill.

| Rama | Sale de | Se integra en | Para qué |
|---|---|---|---|
| `main` | — | — | Solo código estable/publicado. Nunca se trabaja ni se hace commit directo. |
| `develop` | `main` | `main` (al publicar una versión) | Rama de integración. Es la **rama por defecto** para ODD: destino de features y de las cadenas `stacked-to-main`. Sin commits directos de trabajo. |
| `feat/<feature>` | `develop` | `develop` | Una por feature; `<feature>` = nombre de `odd/tasks/<feature>.md`. |
| `fix/<bug>` | `develop` | `develop` | Corrección no urgente. |
| `chore/<tarea>`, `docs/<tema>` | `develop` | `develop` | Mantenimiento y documentación. |
| `hotfix/<bug>` | `main` | `main` **y** `develop` | Solo corrección urgente de lo publicado. |

- Prefijo de rama = tipo del Conventional Commit.
- Antes del primer commit de una tarea, si la rama actual es `main` o `develop`, crear la rama correspondiente desde `develop` (o desde `main` si es `hotfix`).
- Estrategias de entrega con `develop`: `feature-branch-chain` → slices `feat/<feature>-N` hacia `feat/<feature>`, luego `feat/<feature>` → `develop`. `stacked-to-main` → slices en orden sobre `develop` (el token no cambia; el destino verificado es `develop`). `single-pr` → `feat/<feature>` → `develop`.
- `develop` → `main` ocurre solo cuando el usuario pide publicar una versión.
- Integración: **`git merge --no-ff`** (decisión 0008), sin squash ni rebase, para conservar los hashes que cita el documento de feature. Pendiente de decidir: protección de ramas en GitHub; versionado/etiquetas.

## El protocolo (pasos 1-7)

1. **Autorizar.** Modo lectura salvo que la implementación esté autorizada. Si la intención es ambigua, hacer una sola pregunta de aclaración.
2. **Explorar.** Leer primero el código y los requisitos existentes, en proporción a la petición.
3. **Resolver la incertidumbre.** Investigación opcional para una incertidumbre con nombre, y como máximo un cuestionamiento acotado de un supuesto, más la decisión enrutada. Si no queda ninguna decisión humana, continuar. Si queda, la pregunta la hace la herramienta compatible disponible que la representa (`AskUserQuestion`). Se usa texto solo para una aclaración genuinamente abierta o si no hay una interfaz compatible utilizable. Las decisiones ordinarias independientes se agrupan cuando la interfaz lo permite. Los consentimientos mantienen su protocolo cerrado y sin pérdida: un texto nunca equivale a su aprobación.
4. **Clasificar.** Usar solo **pequeña** o **grande**, según la sección Tamaño de tarea. Es pequeña cuando está entendida, el riesgo está contenido y el trabajo podría retomarse a partir de la petición más el `git diff`. Es grande solo cuando falla ese **test de reanudación**. Los conteos nunca clasifican. Reevaluar el descubrimiento acumulado después de cada lote: si se dispara el presupuesto de evidencia, tiene prioridad sobre el tamaño inicial, incluso en peticiones de solo lectura. La preparación de una escritura inline ya entendida sigue siendo inline; cualquier descubrimiento adicional no usa esa excepción.
5. **Registrar antes de la primera escritura.** En trabajo grande, crear automáticamente el documento de feature y su nota de memoria (el equivalente del espejo Engram), y avisar al usuario en una línea.
6. **Implementar tarea por tarea.** Enrutar cada tarea por el flujo seguro más pequeño, con el TDD configurado y las verificaciones aplicables. Hacer commit de las unidades de trabajo en slices revisables de unas 400 líneas de autoría cambiadas, en la rama de la feature (crear la rama antes si se está en la rama por defecto), con tests y docs junto al comportamiento y un mensaje Conventional Commit. Una unidad cuya línea `Risk:` nombra un ítem de alto riesgo va en su propio commit, para que la revisión pueda tomarla sola. El último slice cierra la feature. El documento de feature registra como evidencia el commit que contiene cada tarea.
   - *Adaptación:* en Claude Code los commits requieren autorización del usuario. Al crear el documento de feature, pedir una vez la autorización para los commits locales de unidades de trabajo y registrarla en `## Log`. Sin esa autorización, marcar cada límite de unidad en el documento como "commit pendiente" y continuar. Push y PR siempre requieren una petición explícita.
7. **Cerrar.** Reportar el resultado verificado, las verificaciones fallidas o pendientes y el siguiente paso. El candidato a revisión es un commit de unidad de trabajo o un slice de PR; nunca una casilla del TODO ni la rama de feature acumulada.

**Línea de fase:** al pasar de un paso a otro en trabajo grande, decir en una línea en qué paso se está (por ejemplo, "Explorando…", "Registrando T1…", "Verificando T2…").

**Línea de reanudación:** al retomar después de una interrupción o pérdida de contexto, leer la memoria completa de la feature y el archivo real de tareas, y reconciliar requisitos, código, evidencia y conflictos antes de seguir (ver Recuperación).

## Documento de feature (uno solo)

`odd/tasks/<feature-name>.md` contiene el objetivo, el problema, el porqué, el alcance, las restricciones, un checklist accionable con IDs estables y criterios de aceptación, la evidencia de verificación, el progreso y el siguiente paso. Plantilla: `templates/feature.md`.

- La nota de memoria de proyecto (sustituto del tema Engram `odd/<feature-name>/tasks`) guarda el localizador relativo al repositorio, el estado y la siguiente tarea. Nunca reemplaza al documento.
- Aquí se guarda una justificación concisa de los cambios aceptados relevantes, no un plan aparte ni un diario exhaustivo.
- Los cambios aceptados por el usuario, la revisión o la verificación actualizan juntos la intención y las tareas. Se preserva el trabajo completado válido y se agregan tareas nuevas o se reabren ítems invalidados, con motivo.
- Los hallazgos por sí solos no autorizan ampliar el alcance ni aceptar nada.
- Las correcciones rutinarias quedan dentro de su tarea. **Marcar una tarea como hecha requiere prueba observada.**

## Recuperación

- Escribir primero el progreso local y actualizar la nota de memoria al ritmo de las transiciones de tarea. Las escrituras no son atómicas.
- Tras una confirmación explícita de guardado completo, inspeccionar las líneas locales cambiadas según haga falta, en vez de releer siempre ambas copias completas.
- Si una confirmación falta, es parcial, está truncada, falló o es incierta, comprobar qué escrituras se aplicaron antes de reintentar. Nunca repetir una escritura ya aplicada.
- Si la memoria no está disponible, dejar el espejo como pendiente de forma explícita. No inventar un éxito ni bloquear trabajo seguro no relacionado.
- Al iniciar la implementación, o al recuperar tras una interrupción o pérdida de contexto, el orquestador lee la memoria completa de la feature y el archivo real de tareas, reconcilia código y evidencia, y preserva las versiones en conflicto.
- Una continuación intacta reutiliza sus specs, la siguiente tarea, la ruta y la prueba aplicable. Si hay alcance nuevo, ediciones externas, pruebas obsoletas o falta contexto, hay que inspeccionar el estado afectado.
- Pasar a los workers el localizador y el contexto relevante. Los workers leen el documento antes de editar.
- La lista de TODOs es una proyección, no otra autoridad.

## Tamaño de tarea

- Unas **400 líneas de autoría cambiadas** (adiciones más eliminaciones) es solo una orientación: no es un tope, ni un criterio de aceptación, ni una parada automática, ni una división forzada, ni un disparador de RDD.
- Mantener el comportamiento coherente junto con sus tests y docs, explicar los excesos naturales y continuar según la política de PR existente.
- Reenviar esta instrucción a los workers. Nunca eliminar espacios, comentarios ni tests, minificar, inventar abstracciones ni dividir de forma artificial por un ahorro cosmético.
- **Ítems de alto riesgo (`Risk: item N`, N de 1 a 6):** el texto original los referencia pero no los enumera. Hasta que el usuario los defina en `references/high-risk-items.md`, tratar como alto riesgo solo lo que el usuario declare así, y preguntar si un cambio parece crítico para la seguridad o los datos.

## Límite de delegación

- El orquestador delega a un writer, en tareas registradas, solo con un motivo (unidades paralelas o falta de contexto), nunca por tamaño, número de archivos ni relación de precio. Que exista una segunda ruta directa no es motivo para negarse.
- Una unidad paralela es una pieza independiente de comportamiento (su código, sus tests y sus docs juntos) que requiere varios minutos de trabajo. Los cambios más pequeños o dependientes se quedan inline. El prompt de cada writer nombra los helpers e invariantes existentes que debe reutilizar y sus superficies de edición permitidas, que deben ser disjuntas entre writers paralelos.
- Validar las premisas importantes antes de construir, reutilizar los hallazgos relevantes de tareas hermanas, correr verificaciones enfocadas mientras se itera y la suite completa aplicable al cerrar.
- Registrar la duración observada de la suite la primera vez que corre en una sesión. Si supera unos 5 minutos, cada unidad corre solo los paquetes o archivos tocados, y la suite completa corre una vez al cerrar la feature, o en CI cuando CI la cubre.
- Nunca correr dos suites amplias a la vez en el mismo workspace o máquina: una verificación en segundo plano del orquestador espera la ejecución final del writer o la reemplaza.
- El reporte de cierre indica el costo de la suite.
- Esto es una guía de esfuerzo, no un presupuesto rígido de tokens ni de líneas.

### Disparadores de delegación

| Disparador | Comportamiento |
|---|---|
| Entender requiere más que el presupuesto de evidencia (un lote paralelo de máximo 3 llamadas, ~10k tokens) o más de 3 búsquedas | Lanzar `Explore` con una tarea de mapeo de solo lectura. Devuelve un traspaso de máximo ~2k tokens con evidencia `ruta:línea`. Nunca forzar la delegación para una pregunta pequeña y concreta. |
| Una tarea grande (registrada) | Registrarla en el documento de feature. Delegar a un writer solo con motivo (ver arriba). |
| Un cambio que toca un ítem de alto riesgo nombrado | Después de las verificaciones propias del cambio, correr un verificador independiente. Si no aplica, el test enfocado y la suite corren inline. Con RDD activo, la escalada también hace que corresponda una revisión; el verificador no la reemplaza. |
| Commit, push o PR después de cambios de código | Seguir la política del repositorio y las reglas de Claude Code (autorización explícita). |
| cwd equivocado, accidente con worktree o git, recuperación de merge, problema confuso de tests o entorno | Detenerse, preservar el alcance afectado e investigar por separado antes de continuar. |
| El contexto se acerca a su límite | Pausar y delegar la siguiente unidad acotada que requiera varios pasos (sus lecturas, ediciones y verificaciones), o detenerse y explicar el bloqueo exacto. Las ediciones pequeñas y las comprobaciones de estado se quedan inline. |

Ciclo equilibrado para un bugfix acotado:

```text
git/status del orquestador + aclarar → un worker escribe los fixes autorizados → verificación enfocada → el orquestador reporta
```

**Modo de orquestador:** `organic` por defecto (el orquestador puede implementar inline y delega cuando se dispara un disparador). `full-delegation` (el orquestador nunca implementa y toda mutación autorizada va a un writer acotado) solo si el usuario lo pide.

## Investigación

- La investigación es opcional y aborda una incertidumbre con nombre.
- Establecer el problema, el resultado buscado, las restricciones y la evidencia actual. Inspeccionar el código y adaptar la profundidad a la consecuencia, no a cuestionarios ni rondas fijas.
- El orquestador hace una sola pregunta de texto enfocada, únicamente para una aclaración genuinamente abierta o si no hay una interfaz compatible utilizable, y luego espera. Los workers devuelven los vacíos que encuentran.
- Usar las herramientas de documentación y web autorizadas disponibles, preferir fuentes primarias y atribuir cada afirmación a una URL o ubicación de código.
- Distinguir hechos, supuestos, contradicciones, vigencia y vacíos. Devolver una recomendación, compromisos, preguntas abiertas e implicaciones para la implementación.
- Reenviar estas instrucciones a un worker general nuevo.
- La falta de evidencia solo pausa las decisiones dependientes que serían inseguras.
- La investigación es de solo lectura. Solo hace falta una propuesta breve cuando hay una decisión real.

## Supuestos

Como máximo un cuestionamiento independiente, acotado y de solo lectura para una premisa no probada de alta consecuencia, incluso en un cambio pequeño crítico para la seguridad. Las fallas deterministas necesitan arreglos, no debate.

## TDD

- Resolver si está activado o desactivado según la configuración existente del proyecto o de la sesión, o por elección explícita del usuario.
- Cuando existan, conservar en el documento de feature la fuente y el runner exacto, y reenviar los tres datos (modo, fuente y runner) en cada delegación de implementación, refrescándolos al reanudar.
- **Que existan tests no activa TDD.**
- Activado: exige un **RED observado** antes de implementar → GREEN → REFACTOR.
- Desactivado: siguen siendo obligatorias las verificaciones funcionales ordinarias.
- Si el modo es desconocido o contradictorio, o falta el runner, hacer solo la aclaración que afecta a la siguiente acción. Nunca inventar precedencias ni comandos.

## Verificaciones y revisión (RDD)

- Las verificaciones funcionales corren en cada tarea. Una casilla del TODO nunca dispara un ciclo de revisión.
- El candidato a revisión es un commit de unidad de trabajo o un slice de PR; nunca una casilla del TODO ni la rama de feature acumulada.
- **Con RDD activado**, evaluar el riesgo después de cada commit de unidad de trabajo, tomando como base el último límite revisado:
  - **Pasivo o bajo:** no se dice nada y el límite avanza.
  - **Alto, o evaluación no disponible o fallida:** revisar ese commit de inmediato con esa base (skill `code-review`).
  - **Medio:** se difiere al slice de PR (los commits acumulados desde el último límite revisado, acotados por el presupuesto de entrega de ~400 líneas) y se revisa al cerrar el slice.
- El primer límite es el punto de ramificación, y cada límite revisado se convierte en la siguiente base.
- Registrar por tarea el nivel evaluado y el resultado: `granted`, `declined`, `passive`, `deferred to slice` o `unavailable`.
- Nunca deducir que el riesgo es bajo a partir de una evaluación fallida. Nunca saltarse una puerta de entrega existente.
- Los resultados de la revisión son informativos; la entrega sigue la política ordinaria del repositorio.

## Entrega

- Al crear el documento de feature, pronosticar las líneas de autoría cambiadas a partir de la lista de tareas (adiciones más eliminaciones, sin contar archivos generados) y llevar un conteo acumulado a partir de los commits de unidades de trabajo.
- Elegir una estrategia de entrega por feature: `ask-on-risk` (por defecto), `auto-chain`, `single-pr` o `exception-ok`.
- Cuando el pronóstico o el conteo acumulado supere unas 400 líneas, registrar el límite del slice en el documento de feature. La estrategia elegida se aplica **solo cuando el usuario pide publicar** (push o PR), nunca antes de un commit local de unidad de trabajo. Los commits locales van separados de la publicación.
- `ask-on-risk` pregunta una vez con el menú ordenado de entrega sobredimensionada. `auto-chain` pregunta solo si falta la estrategia de cadena y divide automáticamente con la elección guardada.
- Cuando cualquiera de los caminos de cadena necesite una elección, ofrecer exactamente estos tres resultados (con `AskUserQuestion`, en el idioma del usuario, sin traducir los tokens):
  1. **Cadena sobre rama de feature/tracker:** `chain_strategy=feature-branch-chain`. Se integra la feature después de revisar los slices hijos.
  2. **Cadena sobre la rama por defecto verificada:** `chain_strategy=stacked-to-main`. Los slices se integran en orden sobre la rama por defecto del destino, verificada, no sobre un nombre supuesto.
  3. **Un solo PR (la opción menos recomendada):** `delivery_strategy=single-pr`. Se revisa todo el cambio sobredimensionado junto.
- En una sesión donde nadie puede responder (`claude -p`), `ask-on-risk` no pregunta: usar `feature-branch-chain`, registrar la elección en `## Log` del documento de feature y continuar.
- La tercera opción anula el camino de cadena pendiente: se descarta la elección de cadena por no aplicar y se suprimen las preguntas de cadena posteriores. `single-pr` no es un token de `chain_strategy`. No seleccionar `exception-ok` automáticamente.
- "Menos recomendada" aplica solo al menú de entrega sobredimensionada: los PR únicos grandes aumentan la carga del revisor, ralentizan el feedback y acoplan el rollback. Un PR único enfocado de ≤400 líneas sigue siendo razonable.
- Seguir la política de contribución y tamaño documentada del repositorio destino. No pedir ni agregar etiquetas como `size:exception` salvo que esa política las use.
- Un PR único no requiere tracker, diagrama de dependencias de hijos ni Chain Context.
- **Elegir la forma no autoriza** push, creación de PR, merge ni cambios de modo de revisión o de consentimiento.
- Guardar ambas elecciones y registrar en el documento de feature los límites de cada slice (qué commits contiene cada PR) en el caso de cadenas, o el alcance completo del PR en el caso de un PR único.

## Diagrama

```mermaid
flowchart TD
    A[Petición] --> B{¿Implementación autorizada?}
    B -->|No| C[Exploración de solo lectura; sin artefactos de tareas]
    B -->|Sí| D[Explorar código y requisitos existentes]
    D --> E{¿Incertidumbre con nombre e investigación elegida?}
    E -->|Sí| F[Investigación adaptativa de solo lectura con workers]
    E -->|No| G[Resolver solo decisiones de producto reales]
    F --> G
    G --> H{¿Premisa no probada de alta consecuencia?}
    H -->|Sí| I[Un cuestionamiento independiente del supuesto]
    H -->|No| J{¿Trabajo sustancial?}
    I --> J
    J -->|Sí| K[Un documento de feature y su nota de memoria]
    J -->|No| L[Trabajo pequeño sin tareas duraderas]
    K --> TC[Resolver TDD configurado, fuente y runner]
    L --> TC
    TC --> M[Implementar la siguiente tarea autorizada]
    M --> N[Verificaciones funcionales aplicables]
    N --> O[Registrar resultados veraces; actualizar intención, tareas y memoria]
    O --> OC[Commit en el límite del slice; una unidad de alto riesgo sola]
    OC --> P{¿Queda trabajo autorizado?}
    P -->|Sí| M
    P -->|No| Q{¿RDD activado en el límite del commit?}
    Q -->|No| R[Verificaciones y política ordinarias]
    Q -->|Sí| S{Riesgo del candidato por commit}
    S -->|Pasivo o bajo| T[Verificaciones estructurales silenciosas; el límite avanza]
    S -->|Medio| U{¿Consentimiento para el slice de PR?}
    S -->|Alto o no disponible| V[Revisar el commit ahora con esa base]
    U -->|Concedido| W[Plan de revisión]
    U -->|Rechazado| R
    V --> X[Puertas de entrega existentes]
    W --> X
    T --> X
    R --> X
    X --> AG{¿Líneas acumuladas > 400?}
    AG -->|Sí| AH{Aplicar la estrategia de entrega elegida}
    AG -->|No| Y[Entregar]
    AH -->|Cadena| CH[Slice de PR encadenado]
    AH -->|PR único| SP[PR único; sin artefactos de cadena]
    CH --> DP[Política del destino y puertas de autorización]
    SP --> DP
    DP --> Y
    Z[Reanudar] --> AA[Memoria completa de la feature y archivo real de tareas]
    AA --> AB[Reconciliar requisitos, código, pruebas y conflictos]
    AB --> TC
```

Esto es una guía que funciona con las herramientas existentes; no es un CLI, una fase, un motor de estados ni un arnés de ejecución nuevo.

## Principios

- Control humano por encima del impulso del agente.
- Conceptos antes que código.
- Artefactos por encima del contexto flotante del chat.
- ODD para el trabajo de desarrollo, con progreso recuperable para los cambios grandes.
- TDD según el modo configurado o la elección explícita, no por la presencia de tests.
- Un orquestador principal y subagentes enfocados.
- Cambios revisables por encima de diffs gigantes.
