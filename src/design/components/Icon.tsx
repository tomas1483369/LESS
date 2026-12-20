import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';

import { useTheme } from '../theme';

export type IconName = ComponentProps<typeof Feather>['name'];

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
};

/**
 * Íconos de trazo uniforme (Feather, de la que deriva Lucide).
 * Decorativos por defecto: quien los usa pone la etiqueta accesible en el control.
 */
export function Icon({ name, size = 20, color }: IconProps) {
  const { colors } = useTheme();
  return (
    <Feather
      name={name}
      size={size}
      color={color ?? colors.ink}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
