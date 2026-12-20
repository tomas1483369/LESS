---
tipo: decision
estado: aceptada
fecha: 2026-12-19
---

# 0007 — Stack tecnológico

## Contexto

LESS es una app de finanzas personales para **Android (prioridad) e iPhone**, sin versión web por ahora, con datos locales ([[0006 Datos locales primero]]). La tecnología se elige por rendimiento, utilidad y optimización, no porque la usen las empresas de referencia del diseño. Las opciones comparadas están en [[Stack]] y el análisis de la competencia en [[App de referencia - Budge]].

## Decisión

| Área | Elección |
|---|---|
| Lenguaje | TypeScript estricto |
| Framework | Expo + React Native (Nueva Arquitectura), Hermes |
| Compilación | EAS Build + development build en el Galaxy A56; sin Android Studio |
| Navegación | Expo Router |
| Estilos | StyleSheet + tokens propios |
| Listas | **FlatList al inicio**; FlashList si una medición en el A56 lo justifica |
| Animación y gestos | Reanimated + Gesture Handler + expo-haptics |
| Base de datos | expo-sqlite + Drizzle ORM, con migraciones y `useLiveQuery` |
| Cifrado | **SQLCipher**, con la clave en expo-secure-store |
| Bloqueo | expo-local-authentication |
| Estado de UI | Zustand. **MMKV es opcional**: solo para preferencias, nunca para datos financieros |
| Validación | Zod (React Hook Form se decide al construir el formulario de registro) |
| Tipografía e íconos | Inter o Manrope (por decidir); Material Symbols o Lucide |
| Pruebas | Jest + React Native Testing Library; Maestro cuando existan flujos completos |
| Calidad y CI | ESLint + Prettier + chequeo de tipos; GitHub Actions |
| Privacidad | Sin analítica de terceros, sin SDK de Facebook y sin ID de publicidad |

### Modelo de datos (reglas)

- `amount_minor`: entero en la **unidad mínima de la moneda** según ISO 4217, más `currency_code` (`COP`, `USD`…). Se formatea con `Intl.NumberFormat`. COP se muestra sin decimales.
- `transaction_date` (cuándo ocurrió) separado de `created_at` (cuándo se registró).
- Cada registro lleva UUID, `created_at`, `updated_at` y `deleted_at`.
- Ingreso, gasto y **transferencia entre cuentas** son tipos distintos.

### Arquitectura

```
app/            Pantallas y navegación (Expo Router)
src/design/     Tokens y componentes del design system
src/features/   Cuentas, movimientos, categorías, dashboard…
src/domain/     Reglas financieras puras en TS (no dependen de React Native)
src/db/         Esquema Drizzle, migraciones, repositorios
```

**Regla:** la lógica financiera (`src/domain`) no depende de React Native. Se prueba sola.

### Respaldo

- Exportar e importar un archivo cifrado que incluye la base de datos y, cuando existan, los adjuntos.
- Verificar la integridad del respaldo (checksum) antes de restaurarlo.
- El guardado en Drive es manual, a través del menú de compartir del sistema; LESS no sube nada por su cuenta.

## Primer paso técnico (antes de construir funcionalidades)

Una **prueba de compatibilidad** sobre la versión vigente del SDK de Expo:
1. expo-sqlite con SQLCipher + Drizzle + migraciones. Verificar con `PRAGMA cipher_version` que el cifrado está **realmente activo** (sin SQLCipher, el cifrado se ignora sin dar error).
2. Clave en SecureStore y apertura de la conexión.
3. MMKV con la Nueva Arquitectura (es opcional).
4. Una medición de rendimiento en el Galaxy A56: una lista de unos 5 000 movimientos con FlatList.

## Cuándo entra cada cosa

- **Más adelante:** FlashList (si hace falta), gráficas (Victory Native), notificaciones y recordatorios, adjuntos (Image Picker), Maestro.
- **Solo si hace falta:** sincronización (Supabase) y versión web.

## Consecuencias

- La versión 1 funciona sin internet y sin cuenta.
- Las librerías se instalan por etapas, cuando se usan, no todas de golpe.
- Publicar en iOS requiere una cuenta de Apple Developer.
- El cifrado protege los archivos guardados, pero no protege un dispositivo comprometido ni la app mientras está abierta.
