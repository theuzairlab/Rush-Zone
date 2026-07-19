const ADMIN_SESSION_KEY = "rz_admin_authenticated";
const ADMIN_TOKEN_KEY = "rz_admin_token";

export function isAdminAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  const flag = sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
  const sessionToken = sessionStorage.getItem(ADMIN_TOKEN_KEY);
  const localToken = localStorage.getItem("rz_access_token");
  return flag && Boolean(sessionToken || localToken);
}

export function setAdminAuthenticated(value: boolean, token?: string): void {
  if (typeof window === "undefined") return;
  if (value && token) {
    sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    localStorage.setItem("rz_access_token", token);
  } else {
    clearAdminSession();
  }
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem("rz_access_token");
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(ADMIN_TOKEN_KEY) ?? localStorage.getItem("rz_access_token");
}
