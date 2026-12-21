import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Dos apps en el mismo teléfono (decisión 0021):
 * - «LESS» (com.tmontoya.less): la versión independiente, con los datos reales.
 * - «LESS Dev» (com.tmontoya.less.dev): la de desarrollo, con datos de prueba aparte.
 *
 * Cada perfil de eas.json fija APP_VARIANT. Si no viene (el servidor de desarrollo en el PC),
 * se asume «development». Para publicar una actualización de la app real hay que poner
 * APP_VARIANT=preview (o production) al correr `eas update`.
 */
const variant = process.env.APP_VARIANT ?? 'development';
const IS_DEV = variant === 'development';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: IS_DEV ? 'LESS Dev' : 'LESS',
  slug: config.slug ?? 'less',
  scheme: IS_DEV ? 'less-dev' : 'less',
  ios: { ...config.ios, bundleIdentifier: IS_DEV ? 'com.tmontoya.less.dev' : 'com.tmontoya.less' },
  android: { ...config.android, package: IS_DEV ? 'com.tmontoya.less.dev' : 'com.tmontoya.less' },
});
