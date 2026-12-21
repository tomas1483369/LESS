import { useLocalSearchParams } from 'expo-router';

import { GoalForm } from '@/features/goals/GoalForm';

export default function EditGoalRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GoalForm goalId={id} />;
}
