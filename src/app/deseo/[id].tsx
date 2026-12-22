import { useLocalSearchParams } from 'expo-router';

import { WishForm } from '@/features/wishes/WishForm';

export default function WishRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <WishForm wishId={id} />;
}
