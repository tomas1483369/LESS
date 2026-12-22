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
  // LESS Dev lleva el mismo ícono en gris, para distinguirla de la app real en el teléfono.
  icon: IS_DEV ? './assets/images/icon-dev.png' : config.icon,
  ios: {
    ...config.ios,
    bundleIdentifier: IS_DEV ? 'com.tmontoya.less.dev' : 'com.tmontoya.less',
    icon: IS_DEV ? './assets/images/icon-dev.png' : config.ios?.icon,
  },
  android: {
    ...config.android,
    package: IS_DEV ? 'com.tmontoya.less.dev' : 'com.tmontoya.less',
    adaptiveIcon: IS_DEV
      ? {
          ...config.android?.adaptiveIcon,
          backgroundColor: '#3C4043',
          foregroundImage: './assets/images/android-icon-foreground-dev.png',
          backgroundImage: './assets/images/android-icon-background-dev.png',
        }
      : config.android?.adaptiveIcon,
  },
});
