import { useLocalSearchParams } from 'expo-router';

import { CategoryForm } from '@/features/categories/CategoryForm';

export default function EditCategoryRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CategoryForm categoryId={id} />;
}
