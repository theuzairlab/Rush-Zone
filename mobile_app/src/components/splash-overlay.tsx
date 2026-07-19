import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Spacing } from '@/constants/rush-theme';

type Props = { onFinish: () => void };

export function SplashOverlay({ onFinish }: Props) {
  const { colors } = useRushTheme();
  const [visible, setVisible] = useState(true);
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.8);
  const progress = useSharedValue(0);
  const [bootText, setBootText] = useState('INITIALIZING ENGINE...');

  useEffect(() => {
    const t1 = setTimeout(() => setBootText('CONNECTING TO CORE SERVICES...'), 800);
    const t2 = setTimeout(() => setBootText('LOADING PLAYER INTERFACE...'), 1500);
    const t3 = setTimeout(() => setBootText('SECURE LEDGER AUTHORIZED...'), 2200);
    const t4 = setTimeout(() => setBootText('WELCOME TO RUSH ZONE!'), 2900);
    const t5 = setTimeout(() => {
      logoOpacity.value = withTiming(1, { duration: 400 });
      logoScale.value = withTiming(1, { duration: 500 });
      progress.value = withTiming(100, { duration: 2800 });
    }, 500);
    const t6 = setTimeout(() => {
      logoOpacity.value = withSequence(withTiming(0, { duration: 400 }));
      runOnJS(finish)();
    }, 3400);
    return () => [t1, t2, t3, t4, t5, t6].forEach(clearTimeout);
  }, []);

  const finish = () => {
    setVisible(false);
    onFinish();
  };

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  if (!visible) return null;

  return (
    <Modal visible animationType="none" statusBarTranslucent>
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <LinearGradient
          colors={['rgba(255,107,44,0.15)', 'transparent']}
          style={styles.glow}
        />
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <Text style={styles.logo}>
            RUSH <Text style={{ color: colors.spark }}>ZONE</Text>
          </Text>
        </Animated.View>
        <View style={styles.loaderWrap}>
          <Text style={[styles.bootText, { color: colors.text3 }]}>{bootText}</Text>
          <View style={[styles.barTrack, { backgroundColor: colors.bgInset }]}>
            <Animated.View style={[styles.barFill, barStyle]}>
              <LinearGradient colors={['#FF6B2C', '#FF8F47']} style={StyleSheet.absoluteFill} />
            </Animated.View>
          </View>
        </View>
        <Text style={[styles.tagline, { color: colors.text3 }]}>
          POWERED BY SPINNERS TECHNOLOGIES
        </Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.s6 },
  glow: { ...StyleSheet.absoluteFill },
  logoWrap: { marginBottom: Spacing.s8 },
  logo: { fontSize: 32, fontWeight: '900', letterSpacing: 4, color: '#FFF' },
  loaderWrap: { width: '80%', maxWidth: 320 },
  bootText: { fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 1, marginBottom: Spacing.s3, textAlign: 'center' },
  barTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  barFill: { height: '100%' },
  tagline: { position: 'absolute', bottom: 48, fontSize: FontSize.xs, letterSpacing: 2, fontWeight: '600' },
});
