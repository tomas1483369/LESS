import { useLocalSearchParams } from 'expo-router';

import { GoalDetail } from '@/features/goals/GoalDetail';

export default function GoalRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GoalDetail goalId={id} />;
}
