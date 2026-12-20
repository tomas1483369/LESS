import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../theme';
import { radius, space } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

const icons: Record<string, IconName> = {
  index: 'home',
  movimientos: 'list',
  billetera: 'credit-card',
  mas: 'more-horizontal',
};

/** Alto de la barra sin el inset inferior del sistema. */
export const TAB_BAR_HEIGHT = 72;

/** Barra inferior: cuatro destinos, píldora en el activo. */
export function TabBar({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: colors.surface, borderTopColor: colors.hairline, paddingBottom: insets.bottom },
      ]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const options = descriptors[route.key]?.options;
        const label = options?.title ?? route.name;
        return (
          <Pressable
            key={route.key}
            onPress={() => navigateToTab(route.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={styles.item}
          >
            <View style={[styles.pill, focused && { backgroundColor: colors.selected }]}>
              <Icon
                name={icons[route.name] ?? 'circle'}
                size={20}
                color={focused ? colors.onSelected : colors.inkMuted}
              />
            </View>
            <Text variant="caption" weight={focused ? 'bold' : 'medium'} tone={focused ? 'ink' : 'muted'}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  item: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },
  pill: {
    width: 60,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
