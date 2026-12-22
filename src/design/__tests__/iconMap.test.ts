import { describe, expect, it } from '@jest/globals';
import materialGlyphs from '@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialIcons.json';

import { CATEGORY_ICONS } from '@/features/categories/icons';

import { MATERIAL_EQUIVALENT } from '../iconMap';

describe('MATERIAL_EQUIVALENT', () => {
  it('cada equivalente existe en Material Icons', () => {
    const missing = Object.values(MATERIAL_EQUIVALENT).filter((m) => !(m in materialGlyphs));
    expect(missing).toEqual([]);
  });

  it('todos los íconos que se pueden elegir para una categoría tienen equivalente', () => {
    expect(CATEGORY_ICONS.filter((i) => !(i in MATERIAL_EQUIVALENT))).toEqual([]);
  });
});
