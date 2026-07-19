import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { SafeBackButton } from '@/components/ui/safe-back-button';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';

export function CreateClanScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useRushTheme();
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!name.trim() || tag.trim().length < 2) {
      toast.error('Enter a clan name and tag (2–4 chars)');
      return;
    }
    setSaving(true);
    try {
      const clan = await api.createClan(name.trim(), tag.trim().slice(0, 4).toUpperCase(), description.trim());
      toast.success(`${clan.name} created!`);
      router.replace(`/clan/${clan.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not create clan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingHorizontal: Spacing.s5, paddingBottom: insets.bottom + Spacing.s5 }}>
      <SafeBackButton light={false} />
      <Text style={{ color: colors.text, fontSize: FontSize.xxl, fontWeight: '900', marginBottom: Spacing.s5, marginTop: Spacing.s3 }}>Create Clan</Text>
      <TextInput
        placeholder="Clan Name"
        placeholderTextColor={colors.text3}
        value={name}
        onChangeText={setName}
        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
      />
      <TextInput
        placeholder="Tag (2-4 chars)"
        placeholderTextColor={colors.text3}
        value={tag}
        onChangeText={(t) => setTag(t.toUpperCase().slice(0, 4))}
        autoCapitalize="characters"
        maxLength={4}
        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
      />
      <TextInput
        placeholder="Description (optional)"
        placeholderTextColor={colors.text3}
        value={description}
        onChangeText={setDescription}
        multiline
        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset, minHeight: 80 }]}
      />
      <Pressable
        onPress={handleCreate}
        disabled={saving}
        style={[styles.btn, { backgroundColor: colors.spark, opacity: saving ? 0.6 : 1 }]}
      >
        {saving ? <ActivityIndicator color="#FFF" /> : <Text style={{ color: '#FFF', fontWeight: '800', textAlign: 'center' }}>Create Clan</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.s4, marginBottom: Spacing.s3 },
  btn: { padding: Spacing.s4, borderRadius: Radius.md, marginTop: Spacing.s2 },
});
