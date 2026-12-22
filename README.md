<p align="center">
  <img src="docs/logo.svg" width="96" alt="Logo de LESS: una billetera con un signo menos" />
</p>

<h1 align="center">LESS</h1>

<p align="center"><b>Keep what matters.</b><br/>Finanzas personales tranquilas y privadas, hechas en Colombia.</p>

<p align="center">
  Android · Expo SDK 58 · React Native · TypeScript · SQLCipher
</p>

---

LESS es una app gratuita para llevar tus gastos e ingresos sin complicaciones: anotas un movimiento en segundos, ves tus cuentas como tarjetas de una billetera y entiendes en qué se te va la plata para **gastar menos en lo que no importa y conservar lo que sí**.

Todo se guarda **solo en tu teléfono y cifrado**. Sin cuentas, sin publicidad y sin analítica.

## Capturas

<!-- Reemplaza o edita las imágenes de docs/capturas/ cuando quieras; el README las toma de ahí. -->

| Inicio | Billetera | Estadísticas | Movimientos |
|:---:|:---:|:---:|:---:|
| <img src="docs/capturas/01-inicio.png" width="200" alt="Inicio con saldo total, franja de meses y tarjetas" /> | <img src="docs/capturas/02-billetera.png" width="200" alt="Billetera con las tarjetas de cada cuenta" /> | <img src="docs/capturas/03-estadisticas.png" width="200" alt="Evolución del saldo y gastos por categoría" /> | <img src="docs/capturas/04-movimientos.png" width="200" alt="Lista de movimientos con búsqueda" /> |

| Resumen del mes | Metas de ahorro | Lista de deseos | Ajustes |
|:---:|:---:|:---:|:---:|
| <img src="docs/capturas/05-resumen.png" width="200" alt="Resumen mensual comparado con el mes anterior" /> | <img src="docs/capturas/06-metas.png" width="200" alt="Metas de ahorro con su progreso" /> | <img src="docs/capturas/07-deseos.png" width="200" alt="Lista de deseos con foto y precio" /> | <img src="docs/capturas/08-mas.png" width="200" alt="Pantalla Más con apariencia, exportar y copia de seguridad" /> |

## Lo que hace

- **Registro rápido**: gasto o ingreso en pocos toques, con categorías favoritas, gastos pendientes y transferencias entre tus cuentas.
- **Billetera visual**: cada cuenta (Nequi, Bancolombia, Nu, Davivienda, efectivo…) es una tarjeta con su saldo y un diseño propio a elegir.
- **Franja de meses**: desliza entre meses pasados y futuros, como un dial.
- **Estadísticas**: evolución del saldo, gastos e ingresos por categoría (dona interactiva) y columnas de ingresos contra gastos.
- **Presupuestos** por categoría, **metas de ahorro** con aportes y **alertas** cuando gastas más de lo normal.
- **Resumen del mes y del año**: «en diciembre gastaste 22 % menos que en noviembre», en qué se fue más y lo que te quedó.
- **Lista de deseos**: lo que quieres comprar, con foto, precio y enlace, sin tocar tus saldos.
- **Privacidad**: base de datos cifrada (SQLCipher), bloqueo con huella, copia de seguridad cifrada y exportación a Excel (CSV).
- **Modo claro, oscuro o el del sistema**, vibraciones suaves y actualizaciones por internet desde la propia app.

## Instalar

LESS no está en Play Store. **[Descarga el APK de la última versión](https://github.com/tomas1483369/LESS/releases/latest/download/LESS.apk)** (o mira todas en [Releases](../../releases)) y ábrelo en tu teléfono Android: el sistema pedirá permiso para *instalar apps desconocidas*. Las actualizaciones posteriores llegan desde **Más → Actualizaciones → Buscar**.

## Desarrollo

Requisitos: Node 22+, [pnpm](https://pnpm.io) y una cuenta de [Expo](https://expo.dev) (para compilar con EAS).

```bash
pnpm install
pnpm exec expo start --dev-client      # servidor de desarrollo (requiere la app «LESS Dev» instalada)
pnpm run typecheck
pnpm exec eslint . --max-warnings 0
pnpm test
pnpm run doctor
```

Compilar el APK (en la nube, con EAS):

```bash
APP_VARIANT=preview pnpm dlx eas-cli build --profile preview --platform android
```

### Estructura

```
src/app/        rutas (Expo Router)
src/design/     tokens, componentes y diseños de tarjeta
src/domain/     reglas puras y probadas (dinero, fechas, presupuestos, resumen…)
src/features/   pantallas y lógica por funcionalidad
src/db/         esquema Drizzle, migraciones, cifrado y copia de seguridad
LESS-vault/     segundo cerebro en Obsidian: visión, ideas y decisiones numeradas
```

Las decisiones de producto y de diseño están documentadas en `LESS-vault/03 Decisiones/`.

## Licencia

Proyecto personal sin ánimo de lucro. Los diseños de tarjeta son propios de LESS y no usan logos ni arte oficial de ningún banco.
