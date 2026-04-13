"use client";

import { useState, useCallback, useEffect } from "react";
import { BrowserProvider } from "ethers";
import {
  getUserProfile,
  getUserTasks,
  getUserInvitees,
  getSignStatus,
  getLevelProgress,
  PHAROS_LEVELS,
  type UserProfile,
} from "@/lib/pharos";

const ATLANTIC_CHAIN_ID = 688689;
const ATLANTIC_RPC = "https://atlantic.dplabs-internal.com";

async function switchToAtlantic(provider: BrowserProvider) {
  try {
    await provider.send("wallet_switchEthereumChain", [
      { chainId: "0x" + ATLANTIC_CHAIN_ID.toString(16) },
    ]);
  } catch (e: any) {
    if (e.code === 4902) {
      await provider.send("wallet_addEthereumChain", [
        {
          chainId: "0x" + ATLANTIC_CHAIN_ID.toString(16),
          chainName: "Pharos Atlantic Testnet",
          nativeCurrency: { name: "PHRS", symbol: "PHRS", decimals: 18 },
          rpcUrls: [ATLANTIC_RPC],
          blockExplorerUrls: ["https://atlantic.pharosscan.xyz/"],
        },
      ]);
    }
  }
}

export default function Home() {
  const [address, setAddress] = useState("");
  const [token, setToken] = useState("");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tasks, setTasks] = useState<any>(null);
  const [invitees, setInvitees] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"connect" | "dashboard">("connect");

  // Restore session
  useEffect(() => {
    const saved = localStorage.getItem("pharos_session");
    if (saved) {
      try {
        const { address: addr, token: tok } = JSON.parse(saved);
        if (addr && tok) {
          setAddress(addr);
          setToken(tok);
          setStep("dashboard");
        }
      } catch {}
    }
  }, []);

  // Fetch data when on dashboard
  useEffect(() => {
    if (step === "dashboard" && address && token) {
      fetchData();
    }
  }, [step, address, token]);

  const fetchData = useCallback(async () => {
    if (!address || !token) return;
    setLoading(true);
    setError("");
    try {
      const [profileRes, tasksRes, inviteesRes] = await Promise.all([
        getUserProfile(address, token),
        getUserTasks(address, token),
        getUserInvitees(address, token),
      ]);
      if (!profileRes) {
        setError("Session expired. Please reconnect.");
        disconnect();
        return;
      }
      setProfile(profileRes);
      setTasks(tasksRes);
      setInvitees(inviteesRes);
    } catch (e: any) {
      setError(e.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, [address, token]);

  const connectWallet = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      if (!(window as any).ethereum) {
        setError("No wallet detected. Please install MetaMask or similar.");
        setLoading(false);
        return;
      }
      const provider = new BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();

      // Switch to Atlantic network
      await switchToAtlantic(provider);

      // Get sign message from API
      const signStatusRes = await fetch(`/api/pharos/sign/status?address=${addr}`, {
        headers: { Authorization: "Bearer " },
      });
      
      // Build sign message
      const timestamp = Math.floor(Date.now() / 1000);
      const message = `pharos.testnet wants you to sign in with your Ethereum account:\n${addr}\n\nTimestamp: ${timestamp}`;

      const signature = await signer.signMessage(message);

      // Login
      const loginRes = await fetch("/api/pharos/sign/in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: addr, message, signature }),
      });
      const loginData = await loginRes.json();

      if (loginData.code !== 0 || !loginData.data?.token) {
        setError(loginData.msg || "Login failed. Try again.");
        setLoading(false);
        return;
      }

      const jwt = loginData.data.token;
      setAddress(addr);
      setToken(jwt);
      localStorage.setItem("pharos_session", JSON.stringify({ address: addr, token: jwt }));
      setStep("dashboard");
    } catch (e: any) {
      setError(e.message || "Connection failed");
    } finally {
      setLoading(false);
    }
  }, []);

  const disconnect = () => {
    setAddress("");
    setToken("");
    setProfile(null);
    setTasks(null);
    setInvitees(null);
    setStep("connect");
    localStorage.removeItem("pharos_session");
  };

  if (step === "connect") {
    return <ConnectScreen onConnect={connectWallet} loading={loading} error={error} />;
  }

  return (
    <Dashboard
      address={address}
      profile={profile}
      tasks={tasks}
      invitees={invitees}
      loading={loading}
      error={error}
      onRefresh={fetchData}
      onDisconnect={disconnect}
    />
  );
}

function ConnectScreen({
  onConnect,
  loading,
  error,
}: {
  onConnect: () => void;
  loading: boolean;
  error: string;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 mb-4">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
            Pharos Atlantic
          </h1>
          <p className="text-gray-400 mt-2">Testnet Rank Checker</p>
        </div>

        <div className="bg-gray-900/80 backdrop-blur border border-gray-800 rounded-2xl p-6 card-glow">
          <p className="text-gray-300 text-sm mb-6 text-center">
            Connect your wallet to check your ranking, points, and task completion on the Pharos Atlantic Testnet.
          </p>

          <button
            onClick={onConnect}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Spinner /> Connecting...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                Connect Wallet
              </>
            )}
          </button>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-gray-800 text-xs text-gray-500 text-center">
            Supports MetaMask, OKX Wallet, and other EVM wallets
          </div>
        </div>
      </div>
    </div>
  );
}

function Dashboard({
  address,
  profile,
  tasks,
  invitees,
  loading,
  error,
  onRefresh,
  onDisconnect,
}: {
  address: string;
  profile: UserProfile | null;
  tasks: any;
  invitees: any;
  loading: boolean;
  error: string;
  onRefresh: () => void;
  onDisconnect: () => void;
}) {
  const { level, progress } = profile
    ? getLevelProgress(profile.total_points || 0)
    : { level: PHAROS_LEVELS[0], progress: 0 };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
            Pharos Atlantic
          </h1>
          <p className="text-gray-500 text-sm">Rank Checker</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors disabled:opacity-50"
            title="Refresh"
          >
            <svg className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <button
            onClick={onDisconnect}
            className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm transition-colors"
          >
            Disconnect
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          {error}
        </div>
      )}

      {loading && !profile ? (
        <LoadingSkeleton />
      ) : profile ? (
        <>
          {/* Profile Card */}
          <div className="bg-gray-900/80 backdrop-blur border border-gray-800 rounded-2xl p-6 mb-6 card-glow">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-6">
              <img src={level.icon} alt={level.name} className="w-16 h-16 rounded-xl" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-semibold truncate">{shortAddr(address)}</h2>
                  <span className="px-2 py-0.5 text-xs rounded-full bg-sky-500/20 text-sky-400 font-medium">
                    {level.name}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
                  {profile.twitter_name && <span>𝕏 {profile.twitter_name}</span>}
                  {profile.discord_name && <span>Discord: {profile.discord_name}</span>}
                </div>
              </div>
              {profile.invite_code && (
                <div className="text-right">
                  <p className="text-xs text-gray-500">Invite Code</p>
                  <p className="font-mono text-sky-400 font-semibold">{profile.invite_code}</p>
                </div>
              )}
            </div>

            {/* Level Progress */}
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">{level.name} Progress</span>
                <span className="text-gray-400">{(profile.total_points || 0).toLocaleString()} / {level.max.toLocaleString()} pts</span>
              </div>
              <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Rank" value={profile.rank ? `#${profile.rank.toLocaleString()}` : "—"} icon="🏆" />
              <StatCard label="Total Points" value={(profile.total_points || 0).toLocaleString()} icon="⭐" />
              <StatCard label="Transactions" value={(profile.total_transactions || 0).toLocaleString()} icon="📊" />
              <StatCard label="Invitees" value={((profile as any).invited_count || invitees?.total || 0).toLocaleString()} icon="👥" />
            </div>
          </div>

          {/* Tasks Section */}
          {tasks && <TasksPanel tasks={tasks} />}

          {/* Explorer Link */}
          <div className="mt-6 text-center">
            <a
              href={`https://atlantic.pharosscan.xyz/address/${address}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:text-sky-300 text-sm inline-flex items-center gap-1"
            >
              View on Pharos Explorer
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </>
      ) : null}
    </div>
  );
}

function TasksPanel({ tasks }: { tasks: any }) {
  // tasks can be object with task groups or array
  const groups = Array.isArray(tasks)
    ? tasks
    : tasks?.tasks
    ? tasks.tasks
    : Object.entries(tasks || {}).map(([name, data]: [string, any]) => ({
        name,
        ...(typeof data === "object" ? data : {}),
      }));

  if (!groups || groups.length === 0) return null;

  return (
    <div className="bg-gray-900/80 backdrop-blur border border-gray-800 rounded-2xl p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        📋 Tasks Progress
      </h3>
      <div className="space-y-4">
        {groups.map((group: any, i: number) => (
          <div key={i} className="border border-gray-800 rounded-xl p-4">
            <h4 className="font-medium text-gray-200 mb-3 flex items-center gap-2">
              {group.icon && <img src={group.icon} alt="" className="w-5 h-5 rounded" />}
              {group.name || group.title || `Task Group ${i + 1}`}
            </h4>
            <div className="space-y-2">
              {(group.items || group.tasks || []).map((task: any, j: number) => (
                <div
                  key={j}
                  className="flex items-center justify-between py-2 px-3 rounded-lg bg-gray-800/50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {task.icon && <img src={task.icon} alt="" className="w-6 h-6 rounded" />}
                    <span className="text-sm text-gray-300 truncate">{task.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {task.points > 0 && (
                      <span className="text-xs text-sky-400">+{task.points} pts</span>
                    )}
                    {task.status === 1 || task.completed ? (
                      <span className="text-green-400 text-sm">✓</span>
                    ) : (
                      <span className="text-gray-600 text-sm">○</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="bg-gray-800/50 rounded-xl p-4 text-center">
      <span className="text-2xl">{icon}</span>
      <p className="text-xl font-bold mt-1">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-xl bg-gray-800 loading-shimmer" />
          <div className="flex-1 space-y-2">
            <div className="w-48 h-5 rounded bg-gray-800 loading-shimmer" />
            <div className="w-32 h-4 rounded bg-gray-800 loading-shimmer" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-800/50 rounded-xl p-4 h-24 loading-shimmer" />
          ))}
        </div>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function shortAddr(addr: string) {
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}
