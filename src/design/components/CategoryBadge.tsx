import { View } from 'react-native';

import { categorySolid, radius, type CategoryTone } from '../tokens';
import { Icon, type IconName } from './Icon';

type Props = { icon: IconName; tone: CategoryTone; size?: number };

/** Círculo de categoría sólido: fondo en el color vivo de la categoría e ícono blanco. */
export function CategoryBadge({ icon, tone, size = 40 }: Props) {
  const t = categorySolid[tone];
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
