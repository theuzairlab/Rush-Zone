import { ThemeProvider } from '@/providers/theme-provider';
import { AuthProvider } from '@/providers/auth-provider';
import { BalanceProvider } from '@/providers/balance-provider';
import { NotifyProvider } from '@/providers/notify-provider';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <NotifyProvider>
        <AuthProvider>
          <BalanceProvider>{children}</BalanceProvider>
        </AuthProvider>
      </NotifyProvider>
    </ThemeProvider>
  );
}
