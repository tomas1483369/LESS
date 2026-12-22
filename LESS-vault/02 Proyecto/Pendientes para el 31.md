---
tipo: proyecto
creado: 2026-12-21
tags: [hoja-de-ruta, pendientes]
---

# Pendientes para la versión sólida (antes del 31 de diciembre)

Revisión del vault del 2026-12-21: lo que piden [[Vision]], [[Identidad visual]] y las ideas del Inbox, contra lo que LESS ya tiene. Ver también [[Hoja de ruta 2027]].

## Ya está

Billetera con tarjetas y diseños, registro rápido con favoritas, movimientos con búsqueda, transferencias, categorías, estadísticas (dona, columnas, evolución), presupuestos, metas de ahorro, alertas y recordatorio, copia cifrada, bloqueo, actualizaciones a mano, ícono nuevo.

## Falta (pedido en los documentos)

| # | Qué | De dónde sale | Esfuerzo | ¿Compilar? |
|---|---|---|---|---|
| 1 | **Revisión general de calidad** (un revisor independiente busca fallos en todo lo nuevo: presupuestos, metas, alertas, migraciones) | Meta de una versión sólida | Medio | No |
| 2 | **Modo oscuro** revisado con la paleta de Google y selector Sistema/Claro/Oscuro | Identidad visual §6 · [[Modo oscuro]] | Medio | No |
| 3 | **Inicio como dashboard**: presupuesto disponible y metas en el Inicio | Visión (dashboard) · Identidad §5 | Medio | No |
| 4 | **Resumen mensual** («este mes gastaste menos…») con tarjeta y notificación el día 1 | [[Resumen mensual]] | Medio | No |
| 5 | **Sugerencias al registrar**: al escribir el nombre, proponer los que ya usaste con su categoría, cuenta y monto | Visión (registro rápido) · Identidad §5 | Bajo | No |
| 6 | **Deslizar entre meses** en Movimientos e Inicio, y «Volver a hoy» | [[Navegar movimientos por fecha]] · Identidad §6 (gestos útiles) | Bajo | No |
| 7 | **Recordatorio de copia de seguridad** (por ejemplo, el día 1 de cada mes) | Datos solo en el teléfono ([[0006 Datos locales primero]]) | Bajo | No |
| 8 | **Exportar a CSV/Excel** los movimientos, para revisarlos en el PC | Diferenciarse de Budge (exportar abierto) | Bajo | No |
| 9 | **Vibración suave** al guardar, borrar y cambiar de mes | Identidad §6 (respuestas inmediatas) | Bajo | **Sí** (expo-haptics) |
| 10 | **Lista de deseos** («¿es necesario?» → guardarlo para después) | Pausa original · Budge | Medio | No |

## Fuera por ahora

- iPhone ([[0022 Sin iPhone por ahora]]), importar de Budge (descartado), movimientos recurrentes y Pausa ([[0025 Alertas en lugar de Pausa]]), nube.

## Elección del autor (2026-12-21)

- **Sí:** 1 revisión de calidad, 2 modo oscuro, 4 resumen **mensual y anual**, 6 deslizar entre meses, 7 recordatorio de copia **cada 3 meses o más**, 8 exportar, 9 vibraciones, 10 lista de deseos.
- **No:** 3 Inicio como dashboard («el Inicio ya está bien») y 5 sugerencias al registrar.
- **Hoy:** la **lista de deseos**, con **foto** (cámara o galería) o **enlace** (al pegar el enlace, LESS trae la foto, el nombre y el precio), para empezar a usar la versión real antes de enero. Y limpiar caché y archivos residuales en la carpeta, el PC y el teléfono.
- Fotos y vibraciones necesitan módulos nativos: van juntas en una compilación.

## Estado (2026-12-21, noche) — rama `feat/deseos`

Todo lo elegido está hecho; falta probarlo en el teléfono y hacer **una sola compilación** para el autor y sus amigos (APK).

- [x] 1 Revisión de calidad — 3 fallos reales corregidos (metas en negativo, presupuestos de categorías archivadas, alertas antes de guardar).
- [x] 2 Modo oscuro — selector Sistema/Claro/Oscuro en Más; porcentajes de la dona legibles en oscuro.
- [x] 4 Resumen mensual y anual — pantalla «Resumen», tarjeta en Inicio la primera semana del mes, avisos el día 1 y el 1 de enero.
- [x] 6 Deslizar entre meses — Inicio y Movimientos, con «Volver a hoy».
- [x] 7 Copia de seguridad — aviso a los 90 días de la última (o a los 14 días de uso si nunca hubo); «Más tarde» pospone 14 días.
- [x] 8 Exportar a Excel — CSV con «;» y tildes correctas, desde Más.
- [x] 9 Vibraciones — guardar, borrar, aportar a una meta, cambiar de mes.
- [x] 10 Lista de deseos — ver [[0027 Lista de deseos]].
- [x] Limpieza — `dist/` y archivos de propuestas borrados; en el teléfono no había residuos de LESS.
