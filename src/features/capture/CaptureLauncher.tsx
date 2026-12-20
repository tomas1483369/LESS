import { useRouter } from 'expo-router';
import { useState } from 'react';

import { CaptureMenu, type CaptureKind, type FavoriteShortcut } from '@/design/components/CaptureMenu';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { PickerSheet } from '@/design/components/PickerSheet';
import { isInYearMonth, currentYearMonth } from '@/domain/dates';
import { useDemoStore } from '@/features/demo/store';

type Props = { bottom: number };

/**
 * Entrada al registro: el «+» con sus atajos. Gasto o Ingreso abren la lista de
 * categorías; una favorita abre el formulario directo con esa categoría.
 */
export function CaptureLauncher({ bottom }: Props) {
  const router = useRouter();
  const { categories, movements, favoriteCategoryIds } = useDemoStore();
  const [listFor, setListFor] = useState<CaptureKind | null>(null);

  const open = (kind: CaptureKind, categoryId: string) =>
    router.push({
      pathname: kind === 'expense' ? '/registrar/gasto' : '/registrar/ingreso',
      params: { categoria: categoryId },
    });

  const favorites: FavoriteShortcut[] = favoriteCategoryIds
    .map((id) => categories.find((c) => c.id === id))
    .filter((c) => c !== undefined)
    .map((c) => ({ id: c.id, label: c.name, icon: c.icon, tone: c.tone }));

  // Las más usadas este mes van primero.
  const month = currentYearMonth();
  const uses = (id: string) =>
    movements.filter((m) => m.categoryId === id && isInYearMonth(m.date, month)).length;
  const listed = categories
    .filter((c) => c.type === listFor)
    .sort((a, b) => uses(b.id) - uses(a.id));

  return (
    <>
      <CaptureMenu
        bottom={bottom}
        favorites={favorites}
        onSelect={setListFor}
        onFavorite={(id) => {
          const c = categories.find((x) => x.id === id);
          if (c) open(c.type, c.id);
        }}
      />
      <PickerSheet
        visible={listFor !== null}
        title={listFor === 'income' ? 'Nuevo ingreso' : 'Nuevo gasto'}
        items={listed.map((c) => {
          const n = uses(c.id);
          return {
            id: c.id,
            label: c.name,
            detail: n > 0 ? `${n} este mes` : undefined,
            leading: <CategoryBadge icon={c.icon} tone={c.tone} />,
          };
        })}
        onSelect={(id) => listFor && open(listFor, id)}
        onClose={() => setListFor(null)}
      />
    </>
  );
}
