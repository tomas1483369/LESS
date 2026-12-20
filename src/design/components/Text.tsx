import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { useTheme } from '../theme';
import { fontFamily, typeScale, type FontWeightName, type TypeRole } from '../tokens';

export type TextTone = 'ink' | 'muted' | 'income' | 'error' | 'onAction' | 'onInk';

export type TextProps = RNTextProps & {
  variant?: TypeRole;
  tone?: TextTone;
  weight?: FontWeightName;
  /** Cifras tabulares, para que las columnas de pesos queden alineadas. */
  tabular?: boolean;
  align?: TextStyle['textAlign'];
  color?: string;
};

/** Texto de LESS: siempre un rol de la escala, siempre Geist. */
export function Text({
  variant = 'body',
  tone = 'ink',
  weight,
  tabular,
  align,
  color,
  style,
  ...rest
}: TextProps) {
  const { colors } = useTheme();
  const t = typeScale[variant];
  const toneColor = {
    ink: colors.ink,
    muted: colors.inkMuted,
    income: colors.income,
    error: colors.error,
    onAction: colors.onAction,
    onInk: '#FFFFFF',
  }[tone];

  return (
    <RNText
      {...rest}
      style={[
        {
          fontFamily: fontFamily[weight ?? t.weight],
          fontSize: t.fontSize,
          lineHeight: t.lineHeight,
          letterSpacing: t.letterSpacing,
          color: color ?? toneColor,
          textAlign: align,
          fontVariant: tabular ? ['tabular-nums'] : undefined,
        },
        style,
      ]}
    />
  );
}
