import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Keyboard, Linking, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, PrimaryButton, TextButton } from '@/design/components/Buttons';
import { ConfirmSheet } from '@/design/components/ConfirmSheet';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { hapticSuccess, hapticWarning } from '@/design/haptics';
import { useTheme } from '@/design/theme';
import { fontFamily, radius, space, typeScale } from '@/design/tokens';
import { normalizeUrl } from '@/domain/linkPreview';
import { formatCOPDigits } from '@/domain/money';
import { useDataStore, type Wish } from '@/features/data/store';
import { useGoBack } from '@/features/navigation/useGoBack';

import { fetchLinkPreview, photosAvailable, pickPhoto } from './media';

const MAX_DIGITS = 12;

type Fetching = { kind: 'idle' } | { kind: 'busy' } | { kind: 'done'; text: string } | { kind: 'error'; text: string };

/** Agregar o editar un deseo: enlace (trae foto, nombre y precio), foto, nombre, precio y nota. */
export function WishForm({ wishId }: { wishId?: string }) {
  const goBack = useGoBack('/deseos');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { wishes, addWish, updateWish, setWishStatus, removeWish } = useDataStore();
  const existing = wishId ? wishes.find((w) => w.id === wishId) : undefined;

  const [url, setUrl] = useState(existing?.url ?? '');
  const [name, setName] = useState(existing?.name ?? '');
  const [digits, setDigits] = useState(existing?.price ? String(existing.price) : '');
  const [image, setImage] = useState<string | null>(existing?.image ?? null);
  const [note, setNote] = useState(existing?.note ?? '');
  const [fetching, setFetching] = useState<Fetching>({ kind: 'idle' });
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [touched, setTouched] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const fetchedFor = useRef<string | null>(existing?.url ?? null);

  // Al pegar o escribir un enlace, LESS abre esa página y trae lo que encuentre (sin pisar lo ya escrito).
  const normalized = normalizeUrl(url);
  useEffect(() => {
    if (!normalized || normalized === fetchedFor.current) return;
    const timer = setTimeout(() => {
      fetchedFor.current = normalized;
      setFetching({ kind: 'busy' });
      fetchLinkPreview(normalized)
        .then((p) => {
          // Si mientras tanto se pegó otro enlace, esta respuesta ya no vale.
          if (fetchedFor.current !== normalized) return;
          if (p.title) setName((n) => (n.trim() ? n : p.title!.slice(0, 80)));
          if (p.price) setDigits((d) => (d ? d : String(p.price).slice(0, MAX_DIGITS)));
          if (p.image) setImage((i) => i ?? p.image);
          const found = [p.image && 'la foto', p.title && 'el nombre', p.price && 'el precio'].filter(Boolean) as string[];
          setFetching(
            found.length
              ? { kind: 'done', text: `Trajimos ${found.join(', ').replace(/, ([^,]*)$/, ' y $1')} de la página.` }
              : { kind: 'error', text: 'Esa página no publica foto ni precio. Complétalos a mano.' },
          );
        })
        .catch(() => fetchedFor.current === normalized && setFetching({ kind: 'error', text: 'No pudimos abrir esa página. Revisa el enlace o tu conexión, o completa a mano.' }));
    }, 700);
    return () => clearTimeout(timer);
  }, [normalized]);

  if (wishId && !existing) {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: colors.ground }]}>
        <Text variant="body">Este deseo ya no existe.</Text>
        <TextButton label="Volver" onPress={() => goBack()} />
      </View>
    );
  }

  const price = digits ? Number(digits) : null;
  const problem = !name.trim() ? 'Ponle un nombre (o pega el enlace de la tienda)' : null;

  const choosePhoto = async (source: 'library' | 'camera') => {
    setPhotoNote(null);
    try {
      const picked = await pickPhoto(source);
      if (picked) setImage(picked);
    } catch (e) {
      setPhotoNote(
        e instanceof Error && e.message === 'photo-too-big'
          ? 'Esa foto es muy pesada. Prueba recortarla más o elige otra.'
          : 'Sin permiso de cámara. Puedes darlo en Ajustes → Aplicaciones → LESS → Permisos.',
      );
    }
  };

  const close = () => {
    Keyboard.dismiss();
    goBack();
  };
  const save = () => {
    setTouched(true);
    if (problem) return;
    const input = { name, price, url: normalized, image, note };
    try {
      if (existing) updateWish(existing.id, input);
      else addWish(input);
    } catch {
      setSaveError('No se pudo guardar. Revisa el nombre y el precio e intenta de nuevo.');
      return;
    }
    hapticSuccess();
    close();
  };
  const decide = (status: Wish['status']) => {
    if (!existing) return;
    setWishStatus(existing.id, status);
    hapticSuccess();
    close();
  };
  const field = { backgroundColor: colors.surface, borderColor: colors.hairline };

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="x" label="Cerrar sin guardar" onPress={close} />
        <Text variant="heading" accessibilityRole="header">
          {existing ? 'Deseo' : 'Nuevo deseo'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]} keyboardShouldPersistTaps="handled">
        <View style={[styles.photo, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          {image ? (
            <Image source={{ uri: image }} style={styles.photoImg} accessibilityLabel="Foto del deseo" accessibilityIgnoresInvertColors />
          ) : (
            <View style={styles.photoEmpty}>
              <Icon name="gift" size={40} color={colors.inkMuted} />
              <Text variant="caption" tone="muted" align="center">
                {photosAvailable ? 'Pega un enlace o elige una foto' : 'Pega el enlace de la tienda para traer la foto'}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.photoActions}>
          {photosAvailable ? (
            <>
              <TextButton label="Galería" onPress={() => void choosePhoto('library')} />
              <TextButton label="Cámara" onPress={() => void choosePhoto('camera')} />
            </>
          ) : null}
          {image ? <TextButton label="Quitar foto" onPress={() => setImage(null)} /> : null}
        </View>
        {photoNote ? (
          <Text variant="caption" tone="error">
            {photoNote}
          </Text>
        ) : null}

        <View style={[styles.box, styles.textBox, field]}>
          <Text variant="caption" tone="muted">
            Enlace de la tienda (opcional)
          </Text>
          <View style={styles.inline}>
            <TextInput
              value={url}
              onChangeText={setUrl}
              placeholder="Pega aquí el enlace"
              placeholderTextColor={colors.inkMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              accessibilityLabel="Enlace de la tienda"
              style={[styles.input, styles.flex, { color: colors.ink }]}
            />
            {fetching.kind === 'busy' ? <ActivityIndicator color={colors.ink} /> : null}
            {normalized ? <IconButton icon="external-link" label="Abrir el enlace" onPress={() => void Linking.openURL(normalized)} /> : null}
          </View>
        </View>
        {fetching.kind === 'done' || fetching.kind === 'error' ? (
          <Text variant="caption" tone={fetching.kind === 'error' ? 'error' : 'income'} accessibilityLiveRegion="polite">
            {fetching.text}
          </Text>
        ) : fetching.kind === 'busy' ? (
          <Text variant="caption" tone="muted">
            Buscando la foto, el nombre y el precio…
          </Text>
        ) : null}

        <View style={[styles.box, styles.textBox, field]}>
          <Text variant="caption" tone="muted">
            Nombre
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Ej.: Audífonos, Zapatillas para correr"
            placeholderTextColor={colors.inkMuted}
            maxLength={80}
            accessibilityLabel="Nombre del deseo"
            style={[styles.input, { color: colors.ink }]}
          />
        </View>

        <View style={[styles.box, styles.textBox, field]}>
          <Text variant="caption" tone="muted">
            Precio (opcional)
          </Text>
          <View style={styles.inline}>
            <Text variant="title" tone="muted">
              $
            </Text>
            <TextInput
              value={digits ? formatCOPDigits(Number(digits)) : ''}
              onChangeText={(t) => setDigits(t.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_DIGITS))}
              placeholder="0"
              placeholderTextColor={colors.inkMuted}
              keyboardType="number-pad"
              accessibilityLabel="Precio en pesos"
              style={[styles.amountInput, { color: colors.ink }]}
            />
          </View>
        </View>

        <View style={[styles.box, styles.textBox, field]}>
          <Text variant="caption" tone="muted">
            Nota (opcional)
          </Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="¿Por qué lo quieres? ¿Para cuándo?"
            placeholderTextColor={colors.inkMuted}
            maxLength={300}
            multiline
            accessibilityLabel="Nota"
            style={[styles.input, { color: colors.ink }]}
          />
        </View>

        {(touched && problem) || saveError ? (
          <Text variant="caption" tone="error" accessibilityLiveRegion="polite">
            {touched && problem ? problem : saveError}
          </Text>
        ) : null}
        <PrimaryButton label={existing ? 'Guardar cambios' : 'Agregar a mi lista'} onPress={save} />

        {existing ? (
          <View style={styles.decide}>
            {existing.status === 'wanted' ? (
              <>
                <TextButton label="Lo compré" onPress={() => decide('bought')} />
                <TextButton label="Ya no lo quiero" onPress={() => decide('dropped')} />
              </>
            ) : (
              <TextButton label="Lo quiero otra vez" onPress={() => decide('wanted')} />
            )}
            <TextButton label="Borrar" onPress={() => setConfirmDelete(true)} />
          </View>
        ) : null}
        {existing?.status === 'wanted' ? (
          <Text variant="caption" tone="muted" align="center">
            «Lo compré» no registra el gasto: regístralo con + como siempre.
          </Text>
        ) : null}
      </ScrollView>

      <ConfirmSheet
        visible={confirmDelete}
        title="¿Borrar este deseo?"
        message="Se borra de tu lista junto con su foto."
        confirmLabel="Borrar"
        destructive
        onConfirm={() => {
          if (existing) removeWish(existing.id);
          setConfirmDelete(false);
          hapticWarning();
          close();
        }}
        onClose={() => setConfirmDelete(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', gap: space.md },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.md, minHeight: 48 },
  headerSpacer: { width: 40 },
  body: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.md },
  photo: { alignSelf: 'center', width: 220, height: 220, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  photoImg: { width: '100%', height: '100%' },
  photoEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.sm, padding: space.lg },
  photoActions: { flexDirection: 'row', justifyContent: 'center', gap: space.lg },
  box: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth },
  textBox: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xs },
  inline: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  input: { fontFamily: fontFamily.medium, fontSize: typeScale.body.fontSize, minHeight: 40, paddingVertical: space.xs },
  amountInput: {
    flex: 1,
    fontFamily: fontFamily.extrabold,
    fontSize: typeScale.amount.fontSize,
    fontVariant: ['tabular-nums'],
    paddingVertical: space.xs,
  },
  decide: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: space.lg, paddingTop: space.sm },
});
