import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getGradientColors } from '@/constants/rush-theme';
import { FontSize } from '@/constants/rush-theme';

type AvatarProps = {
  label: string;
  gradientCss?: string;
  size?: 'md' | 'lg' | 'xl';
  imageUri?: string;
};

const SIZES = { md: 36, lg: 52, xl: 80 };

export function Avatar({ label, gradientCss, size = 'md' }: AvatarProps) {
  const dim = SIZES[size];
  const colors = getGradientColors(gradientCss ?? 'linear-gradient(135deg, #FF6B2C, #FF8F47)');
  return (
    <LinearGradient colors={colors} style={[styles.avatar, { width: dim, height: dim, borderRadius: dim / 2 }]}>
      <Text style={[styles.text, { fontSize: size === 'xl' ? FontSize.xxl : FontSize.lg }]}>
        {label.charAt(0)}
      </Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  text: { color: '#FFF', fontWeight: '900' },
});
