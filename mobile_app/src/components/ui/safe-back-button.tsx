import { Pressable, Text, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { Spacing, FontSize } from '@/constants/rush-theme';

type Props = {
  label?: string;
  light?: boolean;
  onPress?: () => void;
};

/** Safe-area-aware back button for detail screens with gradient banners. */
export function SafeBackButton({ label = 'Back', light = true, onPress }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const color = light ? '#FFF' : '#FF6B2C';

  return (
    <View style={{ paddingTop: Math.max(insets.top, 44) }}>
      <Pressable
        onPress={onPress ?? (() => router.back())}
        hitSlop={16}
        style={styles.btn}
      >
        <ArrowLeft size={20} color={color} />
        <Text style={[styles.label, { color }]}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: Spacing.s3,
    paddingHorizontal: Spacing.s1,
    minHeight: 44,
    alignSelf: 'flex-start',
  },
  label: { fontWeight: '700', fontSize: FontSize.md },
});
