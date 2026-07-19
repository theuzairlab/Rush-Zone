import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { formatFC } from '@/lib/data/mock';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';

type WalletCardProps = {
  balance: number;
  gamertag: string;
  uid: string;
  clanTag?: string;
};

export function WalletCard({ balance, gamertag, uid, clanTag }: WalletCardProps) {
  return (
    <LinearGradient
      colors={['#FF6B2C', '#FF8F47', '#FFB347']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={styles.top}>
        <Text style={styles.brand}>RUSH ZONE FC</Text>
        <Text style={styles.uid}>•••• {uid.slice(-4)}</Text>
      </View>
      <Text style={styles.balanceLabel}>Available Balance</Text>
      <Text style={styles.balance}>{formatFC(balance)} FC</Text>
      <View style={styles.footer}>
        <Text style={styles.player}>{gamertag}</Text>
        {clanTag ? <Text style={styles.clan}>[{clanTag}]</Text> : null}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    padding: Spacing.s6,
    minHeight: 200,
    marginHorizontal: Spacing.s5,
    justifyContent: 'space-between',
    shadowColor: '#FF6B2C',
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  brand: { color: 'rgba(255,255,255,0.85)', fontSize: FontSize.xs, fontWeight: '800', letterSpacing: 1 },
  uid: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.sm, fontWeight: '600' },
  balanceLabel: { color: 'rgba(255,255,255,0.75)', fontSize: FontSize.sm, marginTop: Spacing.s6 },
  balance: { color: '#FFF', fontSize: 36, fontWeight: '900', marginTop: 4 },
  footer: { flexDirection: 'row', gap: Spacing.s2, alignItems: 'center' },
  player: { color: '#FFF', fontWeight: '800', fontSize: FontSize.md },
  clan: { color: 'rgba(255,255,255,0.75)', fontSize: FontSize.sm, fontWeight: '700' },
});
