import { useRouter, type Href } from 'expo-router';

/**
 * «Volver» que nunca se queda sin destino: si hay pantalla anterior, regresa; si no (por ejemplo,
 * la app se abrió o se recargó directo en esta pantalla), va a `fallback`.
 */
export function useGoBack(fallback: Href = '/'): () => void {
  const router = useRouter();
  return () => {
    if (router.canGoBack()) router.back();
    else router.replace(fallback);
  };
}
