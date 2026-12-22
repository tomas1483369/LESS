---
tipo: decision
estado: aceptada
fecha: 2026-12-22
---

# 0028 Lista de deseos manual

## Contexto
[[0027 Lista de deseos]] traía la foto, el nombre y el precio al pegar un enlace. En la práctica muchas tiendas (Amazon, por ejemplo) no dejan traer la imagen, los precios podían venir en otra moneda y el autor anota el precio él mismo. Parte de [[Menos alcance, más calidad]].

## Opciones consideradas
- Mantener la vista previa automática y mejorarla.
- **Todo a mano**: foto (galería o cámara, por ejemplo una captura de la tienda), nombre, el último precio que viste (editable), enlace y nota.

## Decisión
Todo a mano. El enlace solo se guarda y se abre; LESS no se conecta a ninguna página. La lista no afecta saldos ni ninguna otra parte de la app; «Lo compré» no registra el gasto.

## Consecuencias
- Formulario más simple y predecible; sin red ni errores de páginas.
- Se borró el código de vista previa (`linkPreview`); queda `normalizeUrl` en `src/domain/links.ts`.
- Reemplaza la parte de «enlace → foto y precio» de [[0027 Lista de deseos]].

## Ajuste (2026-12-22)
- Foto **solo de la galería** (sin cámara): «Galería» y «Quitar foto».
- Acciones: **«Lo compré»** y **«Borrar»**. Se quita «Ya no lo quiero» (lo que ya no se quiere se borra).
- Pestañas: **Quiero** y **Comprados**.
