import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '@/providers/auth-provider';
import { toast } from '@/lib/notify';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';

export function LoginScreen() {
  const router = useRouter();
  const { login, register } = useAuth();
  const { colors } = useRushTheme();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gamertag, setGamertag] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (isRegister) {
        await register(email, password, gamertag || 'Player');
        toast.success('Account created! Welcome to Rush Zone.');
      } else {
        await login(email, password);
        toast.success('Welcome back!');
      }
      router.replace('/(tabs)/home');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Login failed');
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
      <LinearGradient colors={['rgba(255,107,44,0.15)', 'transparent']} style={StyleSheet.absoluteFill} />
      <Text style={[styles.logo, { color: colors.spark }]}>RUSH ZONE</Text>
      <Text style={{ color: colors.text2, marginBottom: Spacing.s6 }}>The Ultimate Esports Arena</Text>

      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{isRegister ? 'Create Account' : 'Welcome Back'}</Text>

        {isRegister && (
          <TextInput
            placeholder="Gamertag"
            placeholderTextColor={colors.text3}
            value={gamertag}
            onChangeText={setGamertag}
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
          />
        )}
        <TextInput
          placeholder="Email"
          placeholderTextColor={colors.text3}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor={colors.text3}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
        />

        <Pressable onPress={handleSubmit} disabled={loading} style={[styles.btn, { backgroundColor: colors.spark, opacity: loading ? 0.7 : 1 }]}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.btnText}>{isRegister ? 'Sign Up & Play' : 'Login & Play'}</Text>
          )}
        </Pressable>

        <Pressable onPress={() => setIsRegister(!isRegister)} style={{ marginTop: Spacing.s4 }}>
          <Text style={{ color: colors.spark, textAlign: 'center', fontWeight: '700' }}>
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Sign up"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: Spacing.s5 },
  logo: { fontSize: 32, fontWeight: '900', textAlign: 'center', letterSpacing: 2 },
  card: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.s6 },
  cardTitle: { fontSize: FontSize.xl, fontWeight: '800', textAlign: 'center', marginBottom: Spacing.s5 },
  input: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.s4, marginBottom: Spacing.s3, fontSize: FontSize.md },
  btn: { padding: Spacing.s4, borderRadius: Radius.md, marginTop: Spacing.s2 },
  btnText: { color: '#FFF', textAlign: 'center', fontWeight: '800', textTransform: 'uppercase' },
});
