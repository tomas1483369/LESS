import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { hapticTap } from '@/design/haptics';
import { currentYearMonth, isAfterYearMonth, shiftMonth, type YearMonth } from '@/domain/dates';

const SWIPE_DISTANCE = 70;

/**
 * Deslizar de lado cambia de mes: a la derecha, el anterior; a la izquierda, el siguiente (sin pasar
 * del mes actual). El desplazamiento vertical de la lista sigue funcionando.
 */
export function MonthSwipe({ month, onChange, children }: { month: YearMonth; onChange: (m: YearMonth) => void; children: ReactNode }) {
  const go = (dx: number) => {
    const next = shiftMonth(month, dx > 0 ? -1 : 1);
    if (isAfterYearMonth(next, currentYearMonth())) return;
    hapticTap();
    onChange(next);
  };
  const pan = usePanGesture({
    activeOffsetX: [-25, 25],
    failOffsetY: [-12, 12],
    onDeactivate: (e) => {
      'worklet';
      if (Math.abs(e.translationX) > SWIPE_DISTANCE && Math.abs(e.translationX) > Math.abs(e.translationY) * 1.5) {
        scheduleOnRN(go, e.translationX);
      }
    },
  });
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={styles.fill} collapsable={false}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
