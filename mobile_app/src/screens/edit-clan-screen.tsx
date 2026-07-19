import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { SafeBackButton } from '@/components/ui/safe-back-button';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';

export function EditClanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useRushTheme();
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    api
      .clan(id)
      .then((c) => {
        setName(c.name);
        setTag(c.tag);
        setDescription(c.description ?? '');
      })
      .catch(() => toast.error('Clan not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!id || !name.trim() || !tag.trim()) {
      toast.error('Name and tag are required');
      return;
    }
    setSaving(true);
    try {
      await api.updateClan(id, {
        name: name.trim(),
        tag: tag.trim().toUpperCase(),
        description: description.trim(),
      });
      toast.success('Clan updated');
      router.back();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.spark} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingHorizontal: Spacing.s5 }}>
      <SafeBackButton light={false} />
      <Text style={{ color: colors.text, fontSize: FontSize.xxl, fontWeight: '900', marginBottom: Spacing.s5 }}>
        Edit Clan
      </Text>
      <Text style={{ color: colors.text3, marginBottom: Spacing.s2 }}>Name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
      />
      <Text style={{ color: colors.text3, marginBottom: Spacing.s2 }}>Tag</Text>
      <TextInput
        value={tag}
        onChangeText={setTag}
        maxLength={6}
        autoCapitalize="characters"
        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
      />
      <Text style={{ color: colors.text3, marginBottom: Spacing.s2 }}>Description</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        multiline
        style={[styles.input, styles.bio, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
      />
      <Pressable
        onPress={handleSave}
        disabled={saving}
        style={[styles.btn, { backgroundColor: colors.spark, opacity: saving ? 0.6 : 1 }]}
      >
        {saving ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={{ color: '#FFF', fontWeight: '800', textAlign: 'center' }}>Save Clan</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.s4, marginBottom: Spacing.s4 },
  bio: { minHeight: 100, textAlignVertical: 'top' },
  btn: { padding: Spacing.s4, borderRadius: Radius.md, alignItems: 'center' },
});
