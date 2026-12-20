import { useEffect, useState, type ComponentRef, type RefObject } from 'react';
import { Keyboard, Platform, type View } from 'react-native';

/**
 * Si el teclado está visible y cuántos puntos del borde inferior de una vista tapa
 * (0 si el sistema ya encogió la ventana).
 * Mide de verdad en vez de suponer: con edge-to-edge en Android la ventana no se
 * encoge, y en otros casos sí; así no se cuenta dos veces.
 */
export function useKeyboardOverlap(ref: RefObject<ComponentRef<typeof View> | null>): { visible: boolean; overlap: number } {
  const [visible, setVisible] = useState(false);
  const [overlap, setOverlap] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const show = Keyboard.addListener(showEvent, (e) => {
      setVisible(true);
      const keyboardTop = e.endCoordinates.screenY;
      ref.current?.measureInWindow((_x, y, _w, h) => {
        setOverlap(Math.max(0, Math.round(y + h - keyboardTop)));
      });
    });
    const hide = Keyboard.addListener(hideEvent, () => {
      setVisible(false);
      setOverlap(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [ref]);

  return { visible, overlap };
}
