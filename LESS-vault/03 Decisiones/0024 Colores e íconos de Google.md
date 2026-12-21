---
tipo: decision
estado: aceptada
fecha: 2026-12-21
---

# 0024 — Colores e íconos de Google

## Contexto

La paleta «Billete colombiano» usaba neutros pastel con tinte verdoso y tonos de categoría apagados que tiraban a ámbar. El autor comparó propuestas en el navegador (paletas, familias de íconos y estilos de fondo) y eligió lo de Google por ser más vivo (2026-12-21).

## Decisión

- **Paleta Google Material:** fondo blanco, grises fríos (`#202124`, `#5F6368`), azul como color de acción y selección (`#0B57D0` / `#D3E3FD`), verde de ingresos y rojo de error de Material; modo oscuro equivalente.
- **Íconos Google (Material Icons, licencia Apache 2.0)**, rellenos. LESS sigue guardando los nombres de Feather y los dibuja con su equivalente de Google; nombres propios solo de Google cuando hace falta (por ejemplo `restaurant`).
- **Círculos de categoría sólidos:** fondo en color vivo e ícono blanco (oscuro sobre amarillo y lima).
- **16 colores de categoría** con significado (Supermercado verde, Salud rojo, Transporte azul…); ninguna categoría inicial repite color. Las migraciones 0004–0006 recolorean e iconizan las categorías iniciales solo si conservan el valor de fábrica.
- **Tintas de cuenta** en tonos 700 de Google (ocre pasa a verde, acero a azul; las claves se conservan).
- Se mantiene: los diseños de marca de las tarjetas y la regla de que los gastos van en el color del texto, no en rojo.
- El ícono de la app y la pantalla de carga se quedan como están por ahora: el autor piensa rediseñar el ícono (2026-12-21). Cuando lo tenga, se cambian juntos en una compilación nativa.

## Consecuencias

- Reemplaza la parte de color de [[Identidad visual]]; la dirección «billete» queda en las tarjetas.
- Llega a la app real por actualización (sin reinstalar).
