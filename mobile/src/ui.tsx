import { type ComponentProps, type ReactNode } from 'react';
import { ActionSheetIOS, ActivityIndicator, Alert, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { initials } from './core.ts';
import type { Loaded } from './session.tsx';
import { useSession } from './session.tsx';
import { useTheme } from './theme.ts';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export function Icon({ name, size = 22, color }: { name: IconName; size?: number; color?: string }) {
  const c = useTheme();
  return <Ionicons name={name} size={size} color={color ?? c.sub} accessible={false} />;
}
/** Text sizes grow with the iPhone's text size setting (up to a point where rows still work). */
export function Txt({ children, size = 17, weight = '400', color, style, lines, role }: { children: ReactNode; size?: number; weight?: TextStyle['fontWeight']; color?: string; style?: TextStyle; lines?: number; role?: 'header' }) {
  const c = useTheme();
  return (
    <Text maxFontSizeMultiplier={1.8} numberOfLines={lines} accessibilityRole={role} style={[{ fontSize: size, lineHeight: Math.round(size * 1.35), fontWeight: weight, color: color ?? c.text }, style]}>
      {children}
    </Text>
  );
}
export const Sub = (p: Omit<ComponentProps<typeof Txt>, 'color'>) => {
  const c = useTheme();
  return <Txt size={15} {...p} color={c.sub} />;
};

export function Button({ label, onPress, kind = 'main', busy, disabled, icon, style }: { label: string; onPress: () => void; kind?: 'main' | 'soft' | 'danger'; busy?: boolean; disabled?: boolean; icon?: IconName; style?: ViewStyle }) {
  const c = useTheme();
  const fg = kind === 'main' ? c.onBrand : kind === 'danger' ? c.red : c.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [s.button, { backgroundColor: kind === 'main' ? c.brand : c.fill, opacity: disabled ? 0.45 : pressed ? 0.75 : 1 }, style]}
    >
      {busy ? <ActivityIndicator color={fg} /> : <>{icon && <Icon name={icon} size={19} color={fg} />}<Txt weight="600" color={fg}>{label}</Txt></>}
    </Pressable>
  );
}
export function IconButton({ name, label, onPress, color }: { name: IconName; label: string; onPress: () => void; color?: string }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} style={({ pressed }) => [s.iconButton, { opacity: pressed ? 0.5 : 1 }]}>
      <Icon name={name} size={25} color={color ?? c.tint} />
    </Pressable>
  );
}
export function Field({ label, style, ...p }: TextInputProps & { label: string }) {
  const c = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Sub>{label}</Sub>
      <TextInput accessibilityLabel={label} placeholderTextColor={c.sub} maxFontSizeMultiplier={1.8} {...p} style={[s.input, { backgroundColor: c.card, borderColor: c.line, color: c.text }, p.multiline && { minHeight: 96, textAlignVertical: 'top' }, style]} />
    </View>
  );
}
export function Card({ children, title }: { children: ReactNode; title?: string }) {
  const c = useTheme();
  return (
    <View style={{ gap: 8 }}>
      {title && <Txt size={15} weight="600" color={c.sub} role="header" style={{ paddingHorizontal: 4 }}>{title}</Txt>}
      <View style={[s.card, { backgroundColor: c.card }]}>{children}</View>
    </View>
  );
}
export function Row({ title, sub, subLines = 2, left, right, onPress, label, last }: { title: ReactNode; sub?: ReactNode; subLines?: number; left?: ReactNode; right?: ReactNode; onPress?: () => void; label?: string; last?: boolean }) {
  const c = useTheme();
  const inner = (
    <>
      {left}
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        {typeof title === 'string' ? <Txt lines={2}>{title}</Txt> : title}
        {typeof sub === 'string' ? <Sub lines={subLines}>{sub}</Sub> : sub}
      </View>
      {right}
    </>
  );
  const line = [s.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line }];
  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [line, pressed && { backgroundColor: c.fill }]}>
      {inner}
    </Pressable>
  ) : (
    <View style={line}>{inner}</View>
  );
}
export const Chevron = () => <Icon name="chevron-forward" size={18} />;
export function Avatar({ name }: { name: string }) {
  const c = useTheme();
  return (
    <View style={[s.avatar, { backgroundColor: c.fill }]}>
      <Text allowFontScaling={false} style={{ fontSize: 15, fontWeight: '600', color: c.text }}>{initials(name)}</Text>
    </View>
  );
}
export function Tag({ children, tone = 'sub' }: { children: string; tone?: 'sub' | 'red' | 'green' | 'amber' }) {
  const c = useTheme();
  return <Txt size={13} weight="600" color={c[tone]}>{children}</Txt>;
}
/** Small switch between two or three lists. */
export function Segments<K extends string>({ options, value, onChange }: { options: [K, string][]; value: K; onChange: (k: K) => void }) {
  const c = useTheme();
  return (
    <View style={[s.segments, { backgroundColor: c.fill }]} accessibilityRole="tablist">
      {options.map(([k, l]) => (
        <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: k === value }} onPress={() => onChange(k)} style={[s.segment, k === value && { backgroundColor: c.dark ? '#636366' : c.card }]}>
          <Txt size={15} weight={k === value ? '600' : '400'} lines={1}>{l}</Txt>
        </Pressable>
      ))}
    </View>
  );
}
/** One screen of content: pull to refresh, error and offline notes, centred on an iPad. */
export function Screen({ children, loads = [], footer }: { children: ReactNode; loads?: Loaded<any>[]; footer?: ReactNode }) {
  const c = useTheme();
  const { t } = useSession();
  const error = loads.find((l) => l.error && !l.data)?.error;
  const first = loads.some((l) => !l.data && !l.error);
  const reload = () => void Promise.all(loads.map((l) => l.reload()));
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={s.content}
        refreshControl={loads.length ? <RefreshControl refreshing={!first && loads.some((l) => l.loading)} onRefresh={reload} tintColor={c.sub} /> : undefined}
      >
        {loads.some((l) => l.stale) && <Txt size={15} color={c.amber}>{t('stale')}</Txt>}
        {error ? (
          <View style={s.center}>
            <Sub style={{ textAlign: 'center' }}>{error}</Sub>
            <Button kind="soft" label={t('retry')} onPress={reload} />
          </View>
        ) : first ? (
          <View style={s.center}><ActivityIndicator color={c.sub} /></View>
        ) : (
          children
        )}
      </ScrollView>
      {footer}
    </View>
  );
}
export const Empty = ({ children }: { children: string }) => (
  <View style={s.center}><Sub style={{ textAlign: 'center' }}>{children}</Sub></View>
);

/** The iPhone's own choice sheet. `danger` marks the one that can't be taken back lightly. */
export function choose(options: { label: string; danger?: boolean; run: () => void }[], cancel: string, title?: string) {
  if (Platform.OS === 'ios')
    ActionSheetIOS.showActionSheetWithOptions(
      { title, options: [...options.map((o) => o.label), cancel], cancelButtonIndex: options.length, destructiveButtonIndex: options.map((o, i) => (o.danger ? i : -1)).filter((i) => i >= 0) },
      (i) => options[i]?.run(),
    );
  else Alert.alert(title ?? '', undefined, [...options.map((o) => ({ text: o.label, onPress: o.run })), { text: cancel, style: 'cancel' as const }]);
}
export const say = (title: string, text?: string) => (Platform.OS === 'web' ? console.warn(title, text ?? '') : Alert.alert(title, text));

const s = StyleSheet.create({
  button: { minHeight: 50, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 10, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  iconButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17, minHeight: 48 },
  card: { borderRadius: 14, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 11, minHeight: 52 },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  segments: { flexDirection: 'row', borderRadius: 10, padding: 2 },
  segment: { flex: 1, minHeight: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  content: { padding: 16, paddingBottom: 32, gap: 18, width: '100%', maxWidth: 720, alignSelf: 'center' },
  center: { paddingVertical: 48, alignItems: 'center', gap: 16 },
});
