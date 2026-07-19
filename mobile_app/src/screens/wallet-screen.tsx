import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  TextInput,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { formatFC } from '@/lib/data/mock';
import { api, Transaction } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { subscribeToTable } from '@/lib/realtime';
import { WalletCard } from '@/components/wallet-card';
import { Screen } from '@/components/ui/screen';
import { useBalance } from '@/providers/balance-provider';
import { useAuth } from '@/providers/auth-provider';
import { useRushTheme } from '@/providers/theme-provider';
import { BANK_DETAILS } from '@/constants/wallet-config';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';
import { Plus, ArrowDown, Send, X, Copy, Smartphone, CreditCard } from 'lucide-react-native';

type ModalType = 'deposit' | 'withdraw' | 'send' | null;

const STATUS_COLOR: Record<string, string> = {
  pending: '#F39C12',
  approved: '#2ECC71',
  rejected: '#E74C3C',
};

export function WalletScreen() {
  const { colors } = useRushTheme();
  const { balance, refreshBalance } = useBalance();
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [modal, setModal] = useState<ModalType>(null);
  const [amount, setAmount] = useState('');
  const [tid, setTid] = useState('');
  const [phone, setPhone] = useState('');
  const [recipient, setRecipient] = useState('');
  const [method, setMethod] = useState<'easypaisa' | 'jazzcash'>('easypaisa');
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadTx = () => api.walletTransactions().then(setTransactions).catch(() => {});

  useEffect(() => { loadTx(); }, [balance]);

  // Live updates: poll + realtime transaction status changes
  useEffect(() => {
    const interval = setInterval(async () => {
      await refreshBalance();
      loadTx();
    }, 8000);

    let unsubscribe = () => {};
    subscribeToTable(`wallet-tx-${user?.id ?? 'anon'}`, 'transactions', {
      event: '*',
      onChange: async () => {
        await refreshBalance();
        loadTx();
      },
    }).then((fn) => {
      unsubscribe = fn;
    });

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [user?.id]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshBalance();
    await loadTx();
    setRefreshing(false);
  };

  const resetForm = () => {
    setAmount('');
    setTid('');
    setPhone('');
    setRecipient('');
    setModal(null);
  };

  const handleDeposit = async () => {
    const val = parseInt(amount, 10);
    if (!val || val <= 0) { toast.error('Enter a valid amount'); return; }
    if (!tid.trim()) { toast.error('Enter your Transaction ID (TID)'); return; }
    setSubmitting(true);
    try {
      await api.deposit(val, tid.trim());
      toast.success('Deposit submitted — pending admin verification');
      await refreshBalance();
      loadTx();
      resetForm();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Deposit failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async () => {
    const val = parseInt(amount, 10);
    if (!val || val <= 0) { toast.error('Enter a valid amount'); return; }
    if (!phone.trim()) { toast.error('Enter your Easypaisa/JazzCash number'); return; }
    if (val > balance) { toast.error('Insufficient FC balance'); return; }
    setSubmitting(true);
    try {
      await api.withdraw(val, phone.trim());
      toast.success('Withdrawal requested — pending admin approval');
      await refreshBalance();
      loadTx();
      resetForm();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Withdrawal failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSend = async () => {
    const val = parseInt(amount, 10);
    if (!val || val <= 0) { toast.error('Enter a valid amount'); return; }
    if (!recipient.trim()) { toast.error('Enter recipient gamertag or UID'); return; }
    if (val > balance) { toast.error('Insufficient FC balance'); return; }
    setSubmitting(true);
    try {
      const target = await api.userByGamertag(recipient.trim());
      await api.transfer(target.id, val);
      toast.success(`Sent ${val} FC to ${target.gamertag}`);
      await refreshBalance();
      loadTx();
      resetForm();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Transfer failed — check gamertag');
    } finally {
      setSubmitting(false);
    }
  };

  const gamertag = user?.gamertag ?? 'Player';
  const uid = user?.uid ?? '—';

  return (
    <>
      <Screen refreshing={refreshing} onRefresh={onRefresh}>
        <Text style={[styles.title, { color: colors.text }]}>FC Wallet</Text>
        <WalletCard balance={balance} gamertag={gamertag} uid={uid} clanTag="" />

        <View style={styles.actions}>
          {[
            { id: 'deposit' as const, label: 'Add FC', Icon: Plus, bg: colors.greenBg, color: colors.green },
            { id: 'withdraw' as const, label: 'Withdraw', Icon: ArrowDown, bg: colors.blueBg, color: colors.blue },
            { id: 'send' as const, label: 'Send', Icon: Send, bg: colors.purpleBg, color: colors.purple },
          ].map(({ id, label, Icon, bg, color }) => (
            <Pressable key={id} style={styles.actionBtn} onPress={() => setModal(id)}>
              <View style={[styles.actionIcon, { backgroundColor: bg }]}>
                <Icon size={22} color={color} />
              </View>
              <Text style={[styles.actionLabel, { color: colors.text2 }]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Deposit Methods</Text>
        <View style={styles.methods}>
          {[
            { id: 'easypaisa' as const, label: 'EasyPaisa', Icon: Smartphone },
            { id: 'jazzcash' as const, label: 'JazzCash', Icon: CreditCard },
          ].map(({ id, label, Icon }) => (
            <Pressable
              key={id}
              style={[styles.methodCard, { backgroundColor: colors.bgInset, borderColor: colors.border }]}
              onPress={() => { setMethod(id); setModal('deposit'); }}
            >
              <Icon size={24} color={colors.spark} />
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: FontSize.sm, marginTop: 6 }}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Transactions</Text>
        {transactions.length === 0 ? (
          <Text style={{ color: colors.text3, textAlign: 'center', padding: Spacing.s5 }}>No transactions yet</Text>
        ) : (
          transactions.slice(0, 10).map((tx) => (
            <View key={tx.id} style={[styles.tx, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.txTitle, { color: colors.text }]}>{tx.title ?? tx.type}</Text>
                <Text style={{ color: colors.text3, fontSize: FontSize.xs }}>
                  {new Date(tx.createdAt).toLocaleDateString()}
                  {tx.tid ? ` • TID: ${tx.tid}` : ''}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text style={{ color: tx.amount > 0 ? colors.green : colors.red, fontWeight: '800' }}>
                  {tx.amount > 0 ? '+' : '-'}{formatFC(Math.abs(tx.amount))} FC
                </Text>
                <Text style={{ fontSize: FontSize.xs, fontWeight: '700', color: STATUS_COLOR[tx.status] ?? colors.text3, textTransform: 'uppercase' }}>
                  {tx.status}
                </Text>
              </View>
            </View>
          ))
        )}
      </Screen>

      <Modal visible={modal != null} transparent animationType="slide" onRequestClose={resetForm}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <Pressable style={[styles.modalOverlay, { backgroundColor: colors.bgOverlay }]} onPress={resetForm}>
            <Pressable style={[styles.modal, { backgroundColor: colors.bgCard }]} onPress={(e) => e.stopPropagation()}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  {modal === 'deposit' ? 'Add FC (Manual Deposit)' : modal === 'withdraw' ? 'Withdraw FC' : 'Send FC'}
                </Text>
                <Pressable onPress={resetForm} hitSlop={12} style={styles.closeBtn}>
                  <X size={22} color={colors.text3} />
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {modal === 'deposit' && (
                  <>
                    <Text style={[styles.modalDesc, { color: colors.text2 }]}>
                      Transfer funds to the admin account below, then enter the amount and Transaction ID (TID).
                    </Text>

                    <View style={[styles.bankCard, { backgroundColor: colors.bgInset, borderColor: colors.spark }]}>
                      <Text style={{ color: colors.text3, fontSize: FontSize.xs, textTransform: 'uppercase', fontWeight: '700' }}>
                        {method === 'easypaisa' ? 'EasyPaisa' : 'JazzCash'}
                      </Text>
                      <Text style={{ color: colors.spark, fontSize: FontSize.xl, fontWeight: '900', letterSpacing: 2, marginVertical: 6 }}>
                        {BANK_DETAILS.easypaisa}
                      </Text>
                      <Text style={{ color: colors.text2, fontSize: FontSize.sm }}>
                        Account: {BANK_DETAILS.accountTitle}
                      </Text>
                      <Pressable
                        onPress={() => toast.info(BANK_DETAILS.easypaisa, 'Account Number')}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 }}
                      >
                        <Copy size={14} color={colors.spark} />
                        <Text style={{ color: colors.spark, fontSize: FontSize.xs, fontWeight: '700' }}>Copy Number</Text>
                      </Pressable>
                    </View>

                    <Label colors={colors} text="Amount Deposited (PKR = FC)" />
                    <Input colors={colors} value={amount} onChangeText={setAmount} placeholder="e.g. 500" keyboardType="numeric" />

                    <Label colors={colors} text="Transaction ID (TID)" />
                    <Input colors={colors} value={tid} onChangeText={setTid} placeholder="e.g. 1234567890" />

                    <SubmitBtn colors={colors} loading={submitting} label="Submit For Verification" color={colors.green} onPress={handleDeposit} />
                  </>
                )}

                {modal === 'withdraw' && (
                  <>
                    <Text style={[styles.modalDesc, { color: colors.text2 }]}>
                      Request a withdrawal. Admin will transfer funds to your account after review.
                    </Text>
                    <Text style={{ color: colors.text3, fontSize: FontSize.sm, marginBottom: Spacing.s4 }}>
                      Available: {formatFC(balance)} FC
                    </Text>

                    <Label colors={colors} text="Amount to Withdraw (FC)" />
                    <Input colors={colors} value={amount} onChangeText={setAmount} placeholder="e.g. 500" keyboardType="numeric" />

                    <Label colors={colors} text="Your Easypaisa / JazzCash Number" />
                    <Input colors={colors} value={phone} onChangeText={setPhone} placeholder="03xx-xxxxxxx" keyboardType="phone-pad" />

                    <SubmitBtn colors={colors} loading={submitting} label="Request Withdrawal" color={colors.blue} onPress={handleWithdraw} />
                  </>
                )}

                {modal === 'send' && (
                  <>
                    <Text style={[styles.modalDesc, { color: colors.text2 }]}>
                      Instantly transfer FC to a friend. No fees attached.
                    </Text>

                    <Label colors={colors} text="Recipient Gamertag" />
                    <Input colors={colors} value={recipient} onChangeText={setRecipient} placeholder="e.g. PHANTOM" autoCapitalize="characters" />

                    <Label colors={colors} text="Amount to Send (FC)" />
                    <Input colors={colors} value={amount} onChangeText={setAmount} placeholder="e.g. 100" keyboardType="numeric" />

                    <SubmitBtn colors={colors} loading={submitting} label="Send FC Now" color={colors.purple} onPress={handleSend} />
                  </>
                )}
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

function Label({ text, colors }: { text: string; colors: { text2: string } }) {
  return <Text style={{ color: colors.text2, fontSize: FontSize.xs, marginBottom: 6, fontWeight: '600' }}>{text}</Text>;
}

function Input({ colors, ...props }: { colors: { text: string; text2: string; border: string; bgInset: string } } & React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      placeholderTextColor={colors.text2}
      style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
      {...props}
    />
  );
}

function SubmitBtn({ label, color, loading, onPress, colors }: { label: string; color: string; loading: boolean; onPress: () => void; colors: { spark: string } }) {
  return (
    <Pressable onPress={onPress} disabled={loading} style={[styles.submitBtn, { backgroundColor: color, opacity: loading ? 0.7 : 1 }]}>
      {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitText}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '900', paddingHorizontal: Spacing.s5, marginBottom: Spacing.s2 },
  actions: { flexDirection: 'row', justifyContent: 'space-around', marginTop: Spacing.s5, paddingHorizontal: Spacing.s5 },
  actionBtn: { alignItems: 'center', flex: 1 },
  actionIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.s2 },
  actionLabel: { fontSize: FontSize.xs, fontWeight: '600' },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '800', marginTop: Spacing.s6, marginBottom: Spacing.s3, paddingHorizontal: Spacing.s5 },
  methods: { flexDirection: 'row', gap: Spacing.s3, paddingHorizontal: Spacing.s5 },
  methodCard: { flex: 1, alignItems: 'center', padding: Spacing.s4, borderRadius: Radius.md, borderWidth: 1 },
  tx: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.s5, marginBottom: Spacing.s2, padding: Spacing.s4, borderRadius: Radius.md, borderWidth: 1 },
  txTitle: { fontWeight: '700', fontSize: FontSize.md },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.s5, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.s4 },
  modalTitle: { fontSize: FontSize.lg, fontWeight: '900', flex: 1 },
  closeBtn: { padding: Spacing.s2 },
  modalDesc: { fontSize: FontSize.sm, lineHeight: 20, marginBottom: Spacing.s4 },
  bankCard: { padding: Spacing.s4, borderRadius: Radius.md, borderWidth: 1, borderStyle: 'dashed', marginBottom: Spacing.s4, alignItems: 'center' },
  input: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.s4, marginBottom: Spacing.s4, fontSize: FontSize.md },
  submitBtn: { padding: Spacing.s4, borderRadius: Radius.md, alignItems: 'center', marginTop: Spacing.s2, marginBottom: Spacing.s4 },
  submitText: { color: '#FFF', fontWeight: '800', textTransform: 'uppercase', fontSize: FontSize.sm },
});
