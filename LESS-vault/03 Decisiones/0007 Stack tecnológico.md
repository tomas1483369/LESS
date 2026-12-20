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
| Listas | **FlatList** (confirmado por la medición en el A56); FlashList solo si una medición en release lo justifica |
| Animación y gestos | Reanimated + Gesture Handler + expo-haptics |
| Base de datos | expo-sqlite + Drizzle ORM **0.45 (estable)**, con migraciones y `useLiveQuery` |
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

## Resultados de la prueba de compatibilidad (2026-12-20)

Verificado en el **Galaxy A56** con una development build de EAS (SDK 58, RN 0.88, Nueva Arquitectura). Detalle y evidencia: `odd/tasks/spike-compatibilidad.md`.

| Punto | Resultado |
|---|---|
| EAS sin Android Studio | ✅ Build en la nube + instalación con adb + Metro por USB (`adb reverse`) |
| SQLCipher | ✅ `cipher_version` = 4.17.0 community. El archivo `less.db` en el teléfono está cifrado (cabecera aleatoria, sin texto legible) |
| Clave en SecureStore | ✅ 256 bits aleatorios; la base vuelve a abrir tras reiniciar la app |
| Drizzle + migraciones | ✅ Con **Drizzle 0.45 estable** (no la 1.0 RC); migraciones `.sql` con babel inline-import |
| MMKV 4 | ✅ Persiste entre reinicios |
| 5 000 movimientos | ✅ Inserción en 813 ms; scroll en FlatList a 120 Hz con p50 5 ms y p99 19 ms **en modo desarrollo**, sin zonas en blanco → **FlatList alcanza; FlashList no hace falta por ahora** |
| ⚠️ Hallazgo | `useLiveQuery` no se refrescó tras una inserción masiva dentro de una transacción. Resolver en la feature de movimientos (importar CSV, restaurar respaldo) |

**Conclusión:** el stack queda confirmado sin cambios de fondo.

## Cuándo entra cada cosa

- **Más adelante:** FlashList (si hace falta), gráficas (Victory Native), notificaciones y recordatorios, adjuntos (Image Picker), Maestro.
- **Solo si hace falta:** sincronización (Supabase) y versión web.

## Consecuencias

- La versión 1 funciona sin internet y sin cuenta.
- Las librerías se instalan por etapas, cuando se usan, no todas de golpe.
- Publicar en iOS requiere una cuenta de Apple Developer.
- El cifrado protege los archivos guardados, pero no protege un dispositivo comprometido ni la app mientras está abierta.
