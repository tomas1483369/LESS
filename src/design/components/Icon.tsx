import Feather from '@expo/vector-icons/Feather';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';

import { MATERIAL_EQUIVALENT } from '../iconMap';
import { useTheme } from '../theme';

/**
 * Nombres de ícono de LESS: los de Feather (también guardados en las categorías) más algunos
 * propios que solo existen en la familia de Google (por ejemplo, los cubiertos).
 */
export type IconName = ComponentProps<typeof Feather>['name'] | 'restaurant';

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
};

/**
 * Íconos de Google (Material Icons, rellenos y redondeados). Se nombran como en Feather y se
 * dibujan con su equivalente de Google; si no hay equivalente, se ve el de Feather.
 * Decorativos por defecto: quien los usa pone la etiqueta accesible en el control.
 */
export function Icon({ name, size = 20, color }: IconProps) {
  const { colors } = useTheme();
  const tint = color ?? colors.ink;
  const material = MATERIAL_EQUIVALENT[name];
  const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
  return material ? (
    <MaterialIcons name={material} size={size} color={tint} {...hidden} />
  ) : (
    <Feather name={name as ComponentProps<typeof Feather>['name']} size={size} color={tint} {...hidden} />
  );
}
