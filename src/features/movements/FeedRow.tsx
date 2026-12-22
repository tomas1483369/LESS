import { useRouter } from 'expo-router';

import { MovementRow } from '@/design/components/MovementRow';
import type { Account, Category } from '@/features/data/store';

import type { FeedEntry } from './feed';

type Props = { entry: FeedEntry; accounts: Account[]; categories: Category[] };

/** Una fila de la lista: movimiento o transferencia, tocable para editar. */
export function FeedRow({ entry, accounts, categories }: Props) {
  const router = useRouter();

  if (entry.kind === 'transfer') {
    const { t } = entry;
    const from = accounts.find((a) => a.id === t.fromAccountId);
    const to = accounts.find((a) => a.id === t.toAccountId);
    return (
      <MovementRow
        title={`${from?.name ?? 'Cuenta'} → ${to?.name ?? 'Cuenta'}`}
        categoryName={t.note || 'Transferencia'}
        categoryIcon="repeat"
        categoryTone="pizarra"
        accountName={to?.name ?? 'Cuenta'}
        accountInk={to?.ink ?? 'acero'}
        type="transfer"
        amount={t.amount}
        paid
        onPress={() => router.push({ pathname: '/transferencia/[id]', params: { id: t.id } })}
      />
    );
  }

  const { m } = entry;
  const account = accounts.find((a) => a.id === m.accountId);
  const category = categories.find((c) => c.id === m.categoryId);
  return (
    <MovementRow
      title={m.name || category?.name || 'Movimiento'}
      categoryName={category?.name ?? 'Sin categoría'}
      categoryIcon={category?.icon ?? 'circle'}
      categoryTone={category?.tone ?? 'pizarra'}
      accountName={account?.name ?? 'Cuenta'}
      accountInk={account?.ink ?? 'acero'}
      type={m.type}
      amount={m.amount}
      paid={m.paid}
      onPress={() => router.push({ pathname: '/movimiento/[id]', params: { id: m.id } })}
    />
  );
}
