import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Modal,
  Platform,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutUp,
  SlideInDown,
  SlideOutUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react-native';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';
import {
  registerNotifyHandlers,
  unregisterNotifyHandlers,
  type ToastOptions,
  type ConfirmOptions,
  type ToastType,
} from '@/lib/notify';

type ActiveToast = ToastOptions & { id: string; type: ToastType };
type ActiveConfirm = ConfirmOptions & { id: string; resolve: (ok: boolean) => void };

const ICONS: Record<ToastType, typeof CheckCircle> = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const DEFAULT_DURATION = 7000;

function SwipeableToast({
  toast,
  colors,
  toastColors,
  onDismiss,
}: {
  toast: ActiveToast;
  colors: ReturnType<typeof useRushTheme>['colors'];
  toastColors: Record<ToastType, { bg: string; accent: string }>;
  onDismiss: (id: string) => void;
}) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);
  const Icon = ICONS[toast.type];
  const tc = toastColors[toast.type];

  const dismiss = () => onDismiss(toast.id);

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = Math.min(0, e.translationY);
    })
    .onEnd((e) => {
      const shouldDismiss =
        Math.abs(e.translationX) > 80 || e.translationY < -50 || Math.abs(e.velocityX) > 800;
      if (shouldDismiss) {
        opacity.value = withSpring(0);
        translateX.value = withSpring(e.translationX > 0 ? 400 : -400);
        translateY.value = withSpring(e.translationY < 0 ? -120 : 0);
        runOnJS(dismiss)();
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        entering={SlideInDown.springify().damping(18)}
        exiting={SlideOutUp.duration(220)}
        style={[styles.toast, style, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
      >
        <View style={[styles.toastIcon, { backgroundColor: tc.bg }]}>
          <Icon size={18} color={tc.accent} />
        </View>
        <View style={styles.toastBody}>
          {toast.title ? <Text style={[styles.toastTitle, { color: colors.text }]}>{toast.title}</Text> : null}
          <Text style={[styles.toastMsg, { color: colors.text2 }]}>{toast.message}</Text>
        </View>
        <Pressable onPress={dismiss} hitSlop={12}>
          <X size={16} color={colors.text3} />
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

export function NotifyProvider({ children }: { children: React.ReactNode }) {
  const { colors } = useRushTheme();
  const insets = useSafeAreaInsets();
  const [toasts, setToasts] = useState<ActiveToast[]>([]);
  const [confirm, setConfirm] = useState<ActiveConfirm | null>(null);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.delete(id);
    setToasts((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const showToast = useCallback((toast: ToastOptions & { id: string }) => {
    const active: ActiveToast = { ...toast, type: toast.type ?? 'info' };
    setToasts((prev) => [active, ...prev].slice(0, 4));
    const duration = active.duration ?? DEFAULT_DURATION;
    const timer = setTimeout(() => dismissToast(active.id), duration);
    timers.current.set(active.id, timer);
  }, [dismissToast]);

  const showConfirm = useCallback((options: ActiveConfirm) => {
    setConfirm(options);
  }, []);

  useEffect(() => {
    registerNotifyHandlers({ onToast: showToast, onConfirm: showConfirm });
    return () => {
      unregisterNotifyHandlers();
      timers.current.forEach((t) => clearTimeout(t));
      timers.current.clear();
    };
  }, [showToast, showConfirm]);

  const toastColors: Record<ToastType, { bg: string; accent: string }> = {
    success: { bg: colors.greenBg, accent: colors.green },
    error: { bg: 'rgba(231,76,60,0.12)', accent: colors.red },
    info: { bg: colors.blueBg, accent: colors.blue },
    warning: { bg: 'rgba(243,156,18,0.12)', accent: colors.yellow },
  };

  const closeConfirm = (ok: boolean) => {
    if (!confirm) return;
    confirm.resolve(ok);
    setConfirm(null);
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {children}

      <View pointerEvents="box-none" style={[styles.toastHost, { top: insets.top + Spacing.s2 }]}>
        {toasts.map((t) => (
          <SwipeableToast
            key={t.id}
            toast={t}
            colors={colors}
            toastColors={toastColors}
            onDismiss={dismissToast}
          />
        ))}
      </View>

      <Modal visible={confirm != null} transparent animationType="fade" onRequestClose={() => closeConfirm(false)}>
        <Pressable style={[styles.overlay, { backgroundColor: colors.bgOverlay }]} onPress={() => closeConfirm(false)}>
          <Animated.View entering={FadeInDown.duration(220)} exiting={FadeOutUp.duration(160)}>
            <Pressable style={[styles.confirmCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]} onPress={(e) => e.stopPropagation()}>
              <Text style={[styles.confirmTitle, { color: colors.text }]}>{confirm?.title}</Text>
              {confirm?.message ? (
                <Text style={[styles.confirmMsg, { color: colors.text2 }]}>{confirm.message}</Text>
              ) : null}
              <View style={styles.confirmActions}>
                <Pressable
                  onPress={() => closeConfirm(false)}
                  style={[styles.confirmBtn, { backgroundColor: colors.bgInset, borderColor: colors.border }]}
                >
                  <Text style={{ color: colors.text, fontWeight: '700' }}>{confirm?.cancelLabel ?? 'Cancel'}</Text>
                </Pressable>
                <Pressable
                  onPress={async () => {
                    if (!confirm) return;
                    try {
                      if (confirm.onConfirm) await confirm.onConfirm();
                      confirm.resolve(true);
                    } catch {
                      confirm.resolve(false);
                    }
                    setConfirm(null);
                  }}
                  style={[
                    styles.confirmBtn,
                    {
                      backgroundColor: confirm?.destructive ? 'rgba(231,76,60,0.15)' : colors.sparkSoft,
                      borderColor: confirm?.destructive ? colors.red : colors.spark,
                    },
                  ]}
                >
                  <Text style={{ color: confirm?.destructive ? colors.red : colors.spark, fontWeight: '800' }}>
                    {confirm?.confirmLabel ?? 'Confirm'}
                  </Text>
                </Pressable>
              </View>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  toastHost: {
    position: 'absolute',
    left: Spacing.s4,
    right: Spacing.s4,
    zIndex: 9999,
    gap: Spacing.s2,
    ...Platform.select({ web: { pointerEvents: 'none' as const } }),
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s3,
    padding: Spacing.s4,
    borderRadius: Radius.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  toastIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastBody: { flex: 1 },
  toastTitle: { fontSize: FontSize.sm, fontWeight: '800', marginBottom: 2 },
  toastMsg: { fontSize: FontSize.sm, lineHeight: 18 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.s6 },
  confirmCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.s5,
  },
  confirmTitle: { fontSize: FontSize.lg, fontWeight: '900', marginBottom: Spacing.s2 },
  confirmMsg: { fontSize: FontSize.sm, lineHeight: 20, marginBottom: Spacing.s5 },
  confirmActions: { flexDirection: 'row', gap: Spacing.s3 },
  confirmBtn: {
    flex: 1,
    paddingVertical: Spacing.s3,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
});
