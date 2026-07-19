import { storage } from '@/lib/storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000/api';
const TOKEN_KEY = 'rz_access_token';
const REQUEST_TIMEOUT_MS = 20000;

function formatApiMessage(data: unknown, status: number): string {
  if (data && typeof data === 'object' && 'message' in data) {
    const msg = (data as { message: unknown }).message;
    if (Array.isArray(msg)) return msg.join(', ');
    if (typeof msg === 'string' && msg.trim()) return msg;
  }
  return `API error ${status}`;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(formatApiMessage(data, res.status));
    }
    return data as T;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(
        `API timeout — cannot reach ${API_URL}. Check EXPO_PUBLIC_API_URL (use your Mac LAN IP for a real phone).`,
      );
    }
    if (err instanceof TypeError) {
      throw new Error(
        `Network error — cannot reach ${API_URL}. Is the backend running? On a phone, localhost will not work.`,
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export type ApiUser = {
  id: string;
  gamertag: string;
  uid: string;
  role: string;
  fcBalance: number;
  level: number;
  reputation: number;
  mmr?: number;
  isVerified: boolean;
  isOfficial: boolean;
  bio: string;
  avatarUrl?: string;
  followerCount: number;
  followingCount: number;
  accountStatus?: string;
  suspendedUntil?: string | null;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: ApiUser;
};

export type Tournament = {
  id: string;
  name: string;
  map: string;
  mode: string;
  type: string;
  entryFee: number;
  prizePool: number;
  slots: { filled: number; total: number };
  startTime: string;
  status: string;
  banner: string;
  isRegistered?: boolean;
};

export type Post = {
  id: string;
  content: string;
  mediaUrl?: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  author?: { id: string; gamertag: string; isVerified: boolean; isOfficial: boolean };
};

export type Clan = {
  id: string;
  name: string;
  tag: string;
  description: string;
  leaderId?: string;
  memberCount: number;
  wins: number;
  losses: number;
  rank: number;
  banner: string;
  image?: string;
  members?: Array<{
    user_id: string;
    role: string;
    user?: { gamertag: string; level: number };
  }>;
  myRole?: string;
};

export type Notification = {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export type Transaction = {
  id: string;
  type: string;
  amount: number;
  title: string;
  tid?: string;
  status: string;
  createdAt: string;
};

export type OpenMatch = {
  id: string;
  player1_id: string;
  stake_amount: number;
  status: string;
  player1?: { gamertag: string; mmr: number; level: number };
};

async function getAccessToken(): Promise<string | null> {
  return storage.getItem(TOKEN_KEY);
}

export async function setAccessToken(token: string | null): Promise<void> {
  if (token) await storage.setItem(TOKEN_KEY, token);
  else await storage.removeItem(TOKEN_KEY);
}

export const api = {
  health: () => request<{ status: string; supabase: string }>('/health'),

  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  register: (email: string, password: string, gamertag: string) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, gamertag }),
    }),

  me: () => request<ApiUser>('/auth/me'),

  updateProfile: (body: { gamertag?: string; bio?: string; avatarUrl?: string }) =>
    request<ApiUser>('/users/me', { method: 'PATCH', body: JSON.stringify(body) }),

  officialAdmins: () => request<ApiUser[]>('/users/official'),

  user: (id: string) => request<ApiUser>(`/users/${id}`),

  userByGamertag: (tag: string) => request<ApiUser>(`/users/gamertag/${encodeURIComponent(tag)}`),

  follow: (id: string) => request<{ success: boolean }>(`/users/${id}/follow`, { method: 'POST' }),

  tournaments: (status?: string) =>
    request<Tournament[]>(`/tournaments${status ? `?status=${status}` : ''}`),

  tournament: (id: string) => request<Tournament>(`/tournaments/${id}`),

  tournamentStatus: (id: string) =>
    request<Tournament & { isRegistered: boolean }>(`/tournaments/${id}/status`),

  myTournamentRegistrations: () => request<string[]>('/tournaments/my/registrations'),

  registerTournament: (id: string) =>
    request<Tournament & { isRegistered?: boolean }>(`/tournaments/${id}/register`, { method: 'POST' }),

  walletBalance: () => request<{ balance: number }>('/wallet/balance'),

  walletTransactions: () => request<Transaction[]>('/wallet/transactions'),

  deposit: (amount: number, tid?: string) =>
    request<{ message: string }>('/wallet/deposit', {
      method: 'POST',
      body: JSON.stringify({ amount, tid }),
    }),

  withdraw: (amount: number, tid?: string) =>
    request<{ message: string }>('/wallet/withdraw', {
      method: 'POST',
      body: JSON.stringify({ amount, tid }),
    }),

  transfer: (receiverId: string, amount: number) =>
    request<{ balance: number }>('/wallet/transfer', {
      method: 'POST',
      body: JSON.stringify({ receiverId, amount }),
    }),

  posts: () => request<Post[]>('/posts'),

  createPost: (content: string) =>
    request<Post>('/posts', { method: 'POST', body: JSON.stringify({ content }) }),

  likePost: (id: string) => request<{ success: boolean }>(`/posts/${id}/like`, { method: 'POST' }),

  commentPost: (id: string, content: string) =>
    request<{ id: string }>(`/posts/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  postComments: (id: string) =>
    request<Array<{ id: string; content: string; createdAt: string; author?: { gamertag: string } }>>(
      `/posts/${id}/comments`,
    ),

  deletePost: (id: string) =>
    request<{ success: boolean }>(`/posts/${id}`, { method: 'DELETE' }),

  clans: () => request<Clan[]>('/clans'),

  clan: (id: string) => request<Clan>(`/clans/${id}`),

  myClan: () => request<Clan | null>('/clans/me'),

  createClan: (name: string, tag: string, description?: string) =>
    request<Clan>('/clans', { method: 'POST', body: JSON.stringify({ name, tag, description }) }),

  joinClan: (id: string) => request<Clan>(`/clans/${id}/join`, { method: 'POST' }),

  updateClan: (id: string, body: { name?: string; tag?: string; description?: string }) =>
    request<Clan>(`/clans/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),

  openMatches: () => request<OpenMatch[]>('/matches/open'),

  createMatch: (stakeAmount: number) =>
    request<{ id: string }>('/matches', { method: 'POST', body: JSON.stringify({ stakeAmount }) }),

  joinMatch: (id: string) => request<{ id: string }>(`/matches/${id}/join`, { method: 'POST' }),

  matchMessages: (id: string) =>
    request<Array<{ id: string; content: string; senderGamertag?: string; createdAt: string }>>(
      `/matches/${id}/messages`,
    ),

  sendMatchMessage: (id: string, content: string) =>
    request<{ id: string; content: string }>(`/matches/${id}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  notifications: () => request<Notification[]>('/notifications'),

  markNotificationRead: (id: string) =>
    request<{ success: boolean }>(`/notifications/${id}/read`, { method: 'PATCH' }),

  createSupportTicket: (subject: string, content: string, category?: string) =>
    request<{ id: string }>('/support/tickets', {
      method: 'POST',
      body: JSON.stringify({ subject, content, category }),
    }),

  supportTickets: () =>
    request<Array<{ id: string; subject: string; category: string; status: string; created_at: string }>>(
      '/support/tickets',
    ),

  supportMessages: (ticketId: string) =>
    request<
      Array<{
        id: string;
        content: string;
        is_staff: boolean;
        created_at: string;
        sender?: { gamertag: string };
      }>
    >(`/support/tickets/${ticketId}/messages`),

  sendSupportMessage: (ticketId: string, content: string) =>
    request<{ id: string }>(`/support/tickets/${ticketId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  realtimeConfig: () =>
    request<{ supabaseUrl: string; supabaseAnonKey: string; channels: Record<string, string> }>(
      '/realtime/config',
    ),
};
