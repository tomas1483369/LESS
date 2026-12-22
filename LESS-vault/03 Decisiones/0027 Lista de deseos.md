---
tipo: decision
estado: aceptada
fecha: 2026-12-21
---

# 0027 — Lista de deseos con foto o enlace

## Contexto

La idea original de «Pausa» incluía pensar antes de comprar («¿es necesario?»), y Budge tiene lista de deseos. El autor la pidió para hoy, con **foto** o **enlace** («que al poner el link tome la foto»), para empezar a usar la versión real antes de enero (2026-12-21).

## Decisión

- Cada deseo tiene nombre, precio opcional, enlace opcional, **foto opcional** y nota; estado **Quiero / Lo compré / Ya no lo quiero**. Se muestra hace cuántos días lo agregaste (la pausa para pensarlo).
- **Foto:** de la cámara o la galería (`expo-image-picker`), guardada **dentro de la base cifrada** (así viaja en la copia de seguridad y no queda suelta en el teléfono).
- **Enlace:** al pegarlo, LESS abre **solo esa página** para leer la foto, el nombre y el precio que publica (Open Graph). Es la única conexión a internet de esta función y la inicia el autor; no se envía ningún dato suyo.
- Marcar «Lo compré» no registra el gasto solo: el gasto se registra como siempre.
- Tabla `wishes` en la base cifrada; entra en la copia de seguridad.

## Consecuencias

- Requiere compilación nativa (cámara y galería), junto con las vibraciones.
- Algunas tiendas no publican foto o precio en su página: entonces se completan a mano.
