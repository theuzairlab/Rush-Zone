const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const TOKEN_KEY = "rz_access_token";
const REQUEST_TIMEOUT_MS = 20000;

function formatApiMessage(data: unknown, status: number): string {
  if (data && typeof data === "object" && "message" in data) {
    const msg = (data as { message: unknown }).message;
    if (Array.isArray(msg)) return msg.join(", ");
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return `API error ${status}`;
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAccessToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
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
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(
        `API timeout — cannot reach ${API_URL}. Is the Nest backend running on port 4000?`,
      );
    }
    if (err instanceof TypeError) {
      throw new Error(
        `Network error — cannot reach ${API_URL}. Start the backend: cd Prod_Level/backend && npm run start:dev`,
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
  email?: string | null;
  role: string;
  fcBalance: number;
  level: number;
  reputation: number;
  isVerified: boolean;
  isOfficial: boolean;
  bio: string;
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
};

export type Post = {
  id: string;
  content: string;
  mediaUrl?: string | null;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  author?: { gamertag: string; isVerified: boolean };
};

export type UploadResult = {
  url: string;
  fileId: string;
  name: string;
  thumbnailUrl?: string;
};

export const api = {
  health: () =>
    request<{ status: string; supabase: string; imagekit?: string }>("/health"),
  login: (email: string, password: string) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => request<ApiUser>("/auth/me"),
  updateProfile: (body: { gamertag?: string; bio?: string; avatarUrl?: string }) =>
    request<ApiUser>("/users/me", { method: "PATCH", body: JSON.stringify(body) }),

  tournaments: (status?: string) =>
    request<Tournament[]>(`/tournaments${status ? `?status=${status}` : ""}`),
  tournament: (id: string) => request<Tournament>(`/tournaments/${id}`),
  createTournament: (body: Record<string, unknown>) =>
    request<Tournament>("/tournaments", { method: "POST", body: JSON.stringify(body) }),
  updateTournament: (id: string, body: Record<string, unknown>) =>
    request<Tournament>(`/tournaments/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  tournamentRegistrations: (id: string) =>
    request<
      Array<{
        id: string;
        name: string;
        status: string;
        captain: { name: string; uid: string };
        members: Array<{ name: string; uid: string }>;
        registeredAt?: string;
      }>
    >(`/tournaments/${id}/registrations`),

  posts: () => request<Post[]>("/posts"),
  createPost: (content: string, mediaUrl?: string) =>
    request<Post>("/posts", {
      method: "POST",
      body: JSON.stringify({ content, ...(mediaUrl ? { mediaUrl } : {}) }),
    }),
  deletePost: (id: string) =>
    request<{ success: boolean }>(`/posts/${id}`, { method: "DELETE" }),

  uploadImage: async (file: File): Promise<UploadResult> => {
    const token = getAccessToken();
    const form = new FormData();
    form.append("file", file);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(`${API_URL}/uploads`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiMessage(data, res.status));
      return data as UploadResult;
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new Error(`Upload timeout — cannot reach ${API_URL}`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  },

  adminOverview: () =>
    request<{
      totalUsers: number;
      liveTournaments: number;
      totalPosts: number;
      pendingTransactions: number;
      pendingVolume: number;
    }>("/admin/overview"),
  adminUsers: () => request<ApiUser[]>("/admin/users"),
  adminPendingTransactions: () => request<unknown[]>("/admin/transactions/pending"),
  adminTransactions: (status?: string) =>
    request<unknown[]>(`/admin/transactions${status ? `?status=${status}` : ""}`),
  adminApproveTransaction: (id: string) =>
    request<{ success: boolean }>(`/admin/transactions/${id}/approve`, { method: "PATCH" }),
  adminRejectTransaction: (id: string) =>
    request<{ success: boolean }>(`/admin/transactions/${id}/reject`, { method: "PATCH" }),
  adminNotifications: () => request<Array<{ id: string; title: string; message: string; isRead: boolean }>>("/notifications"),
  markNotificationRead: (id: string) =>
    request<{ success: boolean }>(`/notifications/${id}/read`, { method: "PATCH" }),
  adminRecentPosts: () =>
    request<
      Array<{
        id: string;
        content: string;
        created_at?: string;
        author?: { id?: string; gamertag: string };
      }>
    >("/admin/posts"),
  adminUpdateUser: (id: string, body: Record<string, unknown>) =>
    request<ApiUser>(`/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  adminIssuePenalty: (
    id: string,
    body: { type: string; tier: string; reason: string; durationHours?: number },
  ) =>
    request<{ success: boolean; accountStatus: string }>(`/admin/users/${id}/penalty`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  adminWarnPost: (id: string, reason?: string) =>
    request<{ success: boolean }>(`/admin/posts/${id}/warn`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  adminStats: () => request<Record<string, number>>("/admin/stats"),
  adminSupportTickets: () => request<unknown[]>("/support/admin/tickets"),
  adminSupportMessages: (id: string) =>
    request<
      Array<{
        id: string;
        content: string;
        is_staff: boolean;
        created_at?: string;
        sender?: { gamertag: string };
      }>
    >(`/support/tickets/${id}/messages`),
  adminSupportReply: (id: string, content: string) =>
    request<unknown>(`/support/admin/tickets/${id}/messages`, {
      method: "POST",
      body: JSON.stringify({ content }),
    }),
  adminSupportUpdateStatus: (id: string, status: string) =>
    request<unknown>(`/support/admin/tickets/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  openMatches: () => request<unknown[]>("/matches/open"),
  matchMessages: (id: string) =>
    request<Array<{ id: string; content: string; senderGamertag?: string; createdAt: string }>>(
      `/matches/${id}/messages`,
    ),

  realtimeConfig: () =>
    request<{ supabaseUrl: string; supabaseAnonKey: string; channels: Record<string, string> }>(
      "/realtime/config",
    ),
};
