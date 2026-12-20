import { View } from 'react-native';

import { useTheme } from '../theme';
import { categoryTones, radius, type CategoryTone } from '../tokens';
import { Icon, type IconName } from './Icon';

type Props = { icon: IconName; tone: CategoryTone; size?: number };

/** Círculo de categoría: fondo suave e ícono oscuro del mismo tono. */
export function CategoryBadge({ icon, tone, size = 40 }: Props) {
  const { scheme } = useTheme();
  const t = categoryTones[tone][scheme];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius.pill,
        backgroundColor: t.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} size={Math.round(size * 0.45)} color={t.fg} />
    </View>
  );
}
