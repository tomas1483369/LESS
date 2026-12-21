---
tipo: decision
estado: aceptada
fecha: 2026-12-21
---

# 0021 — Dos apps en el teléfono: LESS y LESS Dev

## Contexto

Para usar LESS desde el 1 de enero hace falta la versión independiente (sin PC). Si reemplazara a la de desarrollo, cada prueba nueva obligaría a reinstalar encima y los datos de prueba se mezclarían con las finanzas reales. El autor eligió tener **dos apps separadas** (2026-12-21).

## Decisión

- **«LESS»** (`com.tmontoya.less`, esquema `less`): la versión independiente con los datos reales. Perfiles `preview` y `production`.
- **«LESS Dev»** (`com.tmontoya.less.dev`, esquema `less-dev`): la de desarrollo, conectada a Metro, con sus propios datos de prueba (por ejemplo, los «Datos de ejemplo»).
- `app.config.ts` cambia nombre, paquete y esquema según `APP_VARIANT`. Cada perfil de `eas.json` lo fija; sin variable (el servidor de desarrollo en el PC) se asume `development`.
- Cada app tiene su propia base cifrada y su propia llave: nunca comparten datos.
- Para publicar una actualización a la app real ([[0020 Actualizaciones a mano]]) hay que correr `eas update` con `APP_VARIANT=preview` (o `production`), para que la huella del código nativo coincida.

## Consecuencias

- Hay que compilar las dos (una sola vez mientras no cambie el código nativo).
- La app real se instala encima de la versión de desarrollo actual (mismo paquete) y conserva sus datos: antes del 1 de enero se usa «Empezar de cero» en ella.
- Para abrir la de desarrollo desde el PC se usa `less-dev://expo-development-client/?url=…`.
