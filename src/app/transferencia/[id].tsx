import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useGoBack } from '@/features/navigation/useGoBack';
import { TextButton } from '@/design/components/Buttons';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { space } from '@/design/tokens';
import { useDataStore } from '@/features/data/store';
import { TransferForm } from '@/features/transfers/TransferForm';

export default function EditTransferScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { transfers } = useDataStore();
  const goBack = useGoBack('/movimientos');
  const { colors } = useTheme();
  const transfer = transfers.find((t) => t.id === id);

  if (!transfer) {
    return (
      <View style={[styles.missing, { backgroundColor: colors.ground }]}>
        <Text variant="body">Esta transferencia ya no existe.</Text>
        <TextButton label="Volver" onPress={() => goBack()} />
      </View>
    );
  }
  return <TransferForm transfer={transfer} />;
}

const styles = StyleSheet.create({
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md },
});
