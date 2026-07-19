import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/providers/auth-provider';
import { api } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { SafeBackButton } from '@/components/ui/safe-back-button';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';

export function EditProfileScreen() {
  const router = useRouter();
  const { colors } = useRushTheme();
  const { user, refreshUser } = useAuth();
  const [gamertag, setGamertag] = useState(user?.gamertag ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateProfile({ gamertag: gamertag.trim(), bio: bio.trim() });
      await refreshUser();
      toast.success('Profile updated successfully');
      router.back();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingHorizontal: Spacing.s5 }}>
      <SafeBackButton light={false} />
      <Text style={{ color: colors.text, fontSize: FontSize.xxl, fontWeight: '900', marginBottom: Spacing.s5 }}>Edit Profile</Text>
      <Text style={{ color: colors.text3, marginBottom: Spacing.s2 }}>Gamertag</Text>
      <TextInput
        value={gamertag}
        onChangeText={setGamertag}
        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
      />
      <Text style={{ color: colors.text3, marginBottom: Spacing.s2 }}>Bio</Text>
      <TextInput
        value={bio}
        onChangeText={setBio}
        multiline
        style={[styles.input, styles.bio, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
      />
      <Pressable onPress={handleSave} disabled={saving} style={[styles.btn, { backgroundColor: colors.spark, opacity: saving ? 0.6 : 1 }]}>
        {saving ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={{ color: '#FFF', fontWeight: '800', textAlign: 'center' }}>Save Changes</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.s4, marginBottom: Spacing.s4 },
  bio: { minHeight: 100, textAlignVertical: 'top' },
  btn: { padding: Spacing.s4, borderRadius: Radius.md },
});
