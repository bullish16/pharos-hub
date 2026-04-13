export const PHAROS_LEVELS = [
  { name: "Lv.1", icon: "https://static.pharosnetwork.xyz/progress/level1.png", min: 0, max: 1000 },
  { name: "Lv.2", icon: "https://static.pharosnetwork.xyz/progress/level2.png", min: 1001, max: 3500 },
  { name: "Lv.3", icon: "https://static.pharosnetwork.xyz/progress/level3.png", min: 3501, max: 6000 },
  { name: "Lv.4", icon: "https://static.pharosnetwork.xyz/progress/level4.png", min: 6001, max: 10000 },
  { name: "Lv.5", icon: "https://static.pharosnetwork.xyz/progress/level5.png", min: 10001, max: 20000 },
  { name: "Lv.6", icon: "https://static.pharosnetwork.xyz/progress/level6.png", min: 20001, max: 35000 },
];

export function getLevel(points: number) {
  for (let i = PHAROS_LEVELS.length - 1; i >= 0; i--) {
    if (points >= PHAROS_LEVELS[i].min) return PHAROS_LEVELS[i];
  }
  return PHAROS_LEVELS[0];
}

export function getLevelProgress(points: number) {
  const level = getLevel(points);
  const range = level.max - level.min;
  const progress = Math.min(((points - level.min) / range) * 100, 100);
  return { level, progress };
}

export interface UserProfile {
  address: string;
  total_points: number;
  rank: number;
  total_transactions: number;
  twitter_name?: string;
  discord_name?: string;
  invite_code?: string;
  invited_count?: number;
  wallet_name?: string;
  level?: string;
}

export interface TaskItem {
  task_id: number;
  name: string;
  description?: string;
  icon?: string;
  status: number; // 0=incomplete, 1=completed
  points: number;
  task_type?: string;
}

export interface TaskGroup {
  name: string;
  icon?: string;
  description?: string;
  items: TaskItem[];
}

async function apiCall(path: string, token?: string, method = "GET", body?: unknown) {
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (method === "POST") headers["Content-Type"] = "application/json";

  const res = await fetch(`/api/pharos${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.json();
}

export async function loginWithSignature(address: string, message: string, signature: string) {
  const res = await apiCall("/sign/in", undefined, "POST", {
    address,
    message,
    signature,
  });
  return res;
}

export async function getUserProfile(address: string, token: string): Promise<UserProfile | null> {
  const res = await apiCall(`/user/profile?address=${address}`, token);
  if (res.code === 0 && res.data) return res.data;
  return null;
}

export async function getUserTasks(address: string, token: string) {
  const res = await apiCall(`/user/tasks?address=${address}`, token);
  if (res.code === 0 && res.data) return res.data;
  return null;
}

export async function getFaucetStatus(address: string, token: string) {
  const res = await apiCall(`/faucet/status?address=${address}`, token);
  if (res.code === 0 && res.data) return res.data;
  return null;
}

export async function getSignStatus(token: string) {
  const res = await apiCall(`/sign/status`, token);
  return res;
}

export async function getUserInvitees(address: string, token: string) {
  const res = await apiCall(`/user/invitees?address=${address}`, token);
  if (res.code === 0 && res.data) return res.data;
  return null;
}
