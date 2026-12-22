import { useLocalSearchParams } from 'expo-router';

import { AccountForm } from '@/features/accounts/AccountForm';

export default function EditAccountScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AccountForm accountId={id} />;
}
