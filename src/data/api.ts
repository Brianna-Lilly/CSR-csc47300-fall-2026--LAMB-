import type { ReportResult, StatusMap } from "./buildingData";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const SESSION_KEY = "lambSession";

interface Session {
  access_token: string;
  refresh_token: string;
}

export interface Profile {
  username: string;
  avatar: string;
  joined: string;
  report_count: number;
}

export interface Me extends Profile {
  saved: string[];
}

export interface MyReport {
  equipment_key: string;
  working: string;
  crowding: string;
  created_at: string;
}

export interface NewReport {
  key: string;
  working: string;
  crowding: string;
  details: string;
}

export const AVATARS = [
  "sheep1.png",
  "sheep2.jpg",
  "SleepingSheep1.jpg",
  "SleepingSheep2.png",
  "SleepingSheep3.jpg",
];

export function getSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export function saveSession(session: Session | null): void {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // private browsing can block storage, the user just won't stay logged in
  }
}

async function refreshSession(): Promise<boolean> {
  const session = getSession();
  if (!session) return false;

  const res = await fetch(`${API_URL}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: session.refresh_token }),
  });

  if (!res.ok) {
    saveSession(null);
    return false;
  }
  saveSession(await res.json());
  return true;
}

async function request<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const session = getSession();

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
      },
    });
  } catch {
    throw new Error("Couldn't reach the server.");
  }

  // access tokens only last an hour, so get a new one and try once more
  if (res.status === 401 && session && retry && (await refreshSession())) {
    return request<T>(path, options, false);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      typeof data?.detail === "string" ? data.detail : "Something went wrong, try again."
    );
  }
  return data;
}

const post = (body: unknown): RequestInit => ({
  method: "POST",
  body: JSON.stringify(body),
});

export const fetchStatuses = () => request<StatusMap>("/api/status");

export async function submitReport(report: NewReport): Promise<ReportResult> {
  const data = await request<{ result: ReportResult }>("/api/reports", post(report));
  return data.result;
}

export async function logIn(email: string, password: string): Promise<void> {
  saveSession(await request<Session>("/api/auth/login", post({ email, password })));
}

export async function signUp(email: string, password: string, username: string): Promise<void> {
  saveSession(await request<Session>("/api/auth/signup", post({ email, password, username })));
}

export const fetchMe = () => request<Me>("/api/me");

export const fetchMyReports = () => request<MyReport[]>("/api/me/reports");

export const fetchUser = (username: string) =>
  request<Profile>(`/api/users/${encodeURIComponent(username)}`);

export const updateAvatar = (avatar: string) =>
  request("/api/me", { method: "PATCH", body: JSON.stringify({ avatar }) });

export const saveEquipment = (key: string) => request("/api/me/saved", post({ key }));

export const unsaveEquipment = (key: string) =>
  request(`/api/me/saved/${encodeURIComponent(key)}`, { method: "DELETE" });
