import { createMMKV } from 'react-native-mmkv';

// SPIKE: MMKV solo para preferencias de UI; nunca para datos financieros (decisión 0007).
export const uiStorage = createMMKV({ id: 'less-ui' });
