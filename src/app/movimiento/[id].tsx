import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { TextButton } from '@/design/components/Buttons';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { space } from '@/design/tokens';
import { CaptureForm } from '@/features/capture/CaptureForm';
import { useDataStore } from '@/features/data/store';

export default function EditMovementScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { movements } = useDataStore();
  const router = useRouter();
  const { colors } = useTheme();
  const movement = movements.find((m) => m.id === id);

  if (!movement) {
    return (
      <View style={[styles.missing, { backgroundColor: colors.ground }]}>
        <Text variant="body">Este movimiento ya no existe.</Text>
        <TextButton label="Volver" onPress={() => router.back()} />
      </View>
    );
  }
  return <CaptureForm type={movement.type} movement={movement} />;
}

const styles = StyleSheet.create({
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md },
});
