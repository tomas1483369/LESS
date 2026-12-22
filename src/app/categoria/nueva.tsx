import { useLocalSearchParams } from 'expo-router';

import { CategoryForm } from '@/features/categories/CategoryForm';

export default function NewCategoryRoute() {
  const { tipo } = useLocalSearchParams<{ tipo?: string }>();
  return <CategoryForm type={tipo === 'income' ? 'income' : 'expense'} />;
}
