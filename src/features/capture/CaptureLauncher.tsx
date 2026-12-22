import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { CaptureMenu, type CaptureKind } from '@/design/components/CaptureMenu';
import { Icon } from '@/design/components/Icon';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { PickerSheet } from '@/design/components/PickerSheet';
import { useDataStore } from '@/features/data/store';

type Props = { bottom: number };

/** Filas de la lista corta: las 5 categorías más usadas últimamente. */
const SHORT_LIST = 5;
const OTHER = '__otra__';

/**
 * Entrada al registro: el «+» abre Gasto o Ingreso; cada uno muestra las 5
 * categorías más usadas últimamente y «Otra categoría» para ver todas.
 */
export function CaptureLauncher({ bottom }: Props) {
  const router = useRouter();
  const { colors } = useTheme();
  const { categories, movements } = useDataStore();
  const [listFor, setListFor] = useState<CaptureKind | null>(null);
  const [showAll, setShowAll] = useState(false);

  const open = (kind: CaptureKind, categoryId: string) =>
    router.push({
      pathname: kind === 'expense' ? '/registrar/gasto' : '/registrar/ingreso',
      params: { categoria: categoryId },
    });

  // Favoritas primero (decisión 0011); luego el uso más reciente, y en empate, la cantidad de usos.
  const lastUsed = (id: string) =>
    movements
      .filter((m) => m.categoryId === id)
      .reduce((latest, m) => (`${m.date} ${m.time}` > latest ? `${m.date} ${m.time}` : latest), '');
  const uses = (id: string) => movements.filter((m) => m.categoryId === id).length;
  const ofType = categories
    .filter((c) => c.type === listFor)
    .sort(
      (a, b) =>
        Number(b.isFavorite) - Number(a.isFavorite) ||
        lastUsed(b.id).localeCompare(lastUsed(a.id)) ||
        uses(b.id) - uses(a.id),
    );
  const shown = showAll ? ofType : ofType.slice(0, SHORT_LIST);
  const hasMore = !showAll && ofType.length > SHORT_LIST;

  const close = () => {
    setListFor(null);
    setShowAll(false);
  };

  return (
    <>
      <CaptureMenu
        bottom={bottom}
        onSelect={(kind) => (kind === 'transfer' ? router.push('/transferencia/nueva') : setListFor(kind))}
      />
      <PickerSheet
        visible={listFor !== null}
        title={listFor === 'income' ? 'Nuevo ingreso' : 'Nuevo gasto'}
        keepOpenFor={OTHER}
        items={[
          ...shown.map((c) => ({
            id: c.id,
            label: c.name,
            leading: <CategoryBadge icon={c.icon} tone={c.tone} />,
          })),
          ...(hasMore
            ? [
                {
                  id: OTHER,
                  label: 'Otra categoría',
                  detail: 'Ver todas',
                  leading: (
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: radius.pill,
                        borderWidth: 1,
                        borderStyle: 'dashed',
                        borderColor: colors.inkMuted,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon name="grid" size={18} color={colors.inkMuted} />
                    </View>
                  ),
                },
              ]
            : []),
        ]}
        onSelect={(id) => {
          if (id === OTHER) return setShowAll(true);
          if (listFor) open(listFor, id);
        }}
        onClose={close}
      />
    </>
  );
}
