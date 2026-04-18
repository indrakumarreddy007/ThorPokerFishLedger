// ---------------------------------------------------------------------------
// liveApi — Thor live-session feature API client
//
// All routes are under /api/live/. Auth is unified: every request goes
// through `api()` which auto-attaches the Bearer token stored by AuthContext.
// ---------------------------------------------------------------------------

import { api, apiOptional } from './api';

const BASE = '/api/live';

// ── Types ───────────────────────────────────────────────────────────────────

export interface LiveUser {
  id: string;
  name: string;
  username: string;
  mobile?: string;
}

export interface LiveSession {
  id: string;
  name: string;
  sessionCode: string;
  createdBy: string;
  status: 'active' | 'closed';
  createdAt: number;
  closedAt?: number;
  blindValue?: string;
}

export interface LiveSessionPlayer {
  sessionId: string;
  userId: string;
  name: string;
  role: 'admin' | 'player';
  finalWinnings?: number;
}

export interface LiveBuyIn {
  id: string;
  sessionId: string;
  userId: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: number;
}

export interface LivePlayerStats {
  weeklyPL: number;
  monthlyPL: number;
  yearlyPL: number;
  totalPL: number;
}

export interface LiveSettlementTx {
  from: string;
  to: string;
  amount: number;
}

// ── Mappers ─────────────────────────────────────────────────────────────────

const mapSession = (s: any): LiveSession => ({
  id: s.id,
  name: s.name,
  sessionCode: s.session_code,
  createdBy: s.created_by,
  status: s.status,
  createdAt: new Date(s.created_at).getTime(),
  closedAt: s.closed_at ? new Date(s.closed_at).getTime() : undefined,
  blindValue: s.blind_value,
});

const mapPlayer = (p: any): LiveSessionPlayer => ({
  sessionId: p.session_id,
  userId: p.user_id,
  name: p.name,
  role: p.role,
  finalWinnings: p.final_winnings != null ? parseFloat(p.final_winnings) : undefined,
});

const mapBuyIn = (b: any): LiveBuyIn => ({
  id: b.id,
  sessionId: b.session_id,
  userId: b.user_id,
  amount: parseFloat(b.amount),
  status: b.status,
  timestamp: new Date(b.timestamp).getTime(),
});

// ── API object ───────────────────────────────────────────────────────────────

export const liveApi = {
  getSessions: async (userId: string): Promise<LiveSession[]> => {
    try {
      const data = await api<any[]>(`${BASE}/sessions?userId=${encodeURIComponent(userId)}`);
      return data.map(mapSession);
    } catch {
      return [];
    }
  },

  createSession: async (
    name: string,
    blindValue: string,
    createdBy: string
  ): Promise<{ success: boolean; session?: LiveSession; error?: string }> => {
    try {
      const data = await api<any>(`${BASE}/sessions`, {
        method: 'POST',
        body: { name, blindValue, createdBy },
      });
      return { success: true, session: mapSession(data) };
    } catch (e: any) {
      return { success: false, error: e?.message };
    }
  },

  getSession: async (
    idOrCode: string
  ): Promise<{ session: LiveSession; players: LiveSessionPlayer[]; buyIns: LiveBuyIn[] } | null> => {
    const data = await apiOptional<any>(`${BASE}/session/${encodeURIComponent(idOrCode)}`);
    if (!data) return null;
    return {
      session: mapSession(data.session),
      players: (data.players || []).map(mapPlayer),
      buyIns: (data.buyIns || []).map(mapBuyIn),
    };
  },

  joinSession: async (
    code: string,
    userId: string,
    role: 'admin' | 'player' = 'player'
  ): Promise<{ success: boolean; error?: string; player?: LiveSessionPlayer; sessionId?: string }> => {
    try {
      const data = await api<{ player: any; sessionId: string }>(`${BASE}/session/join`, {
        method: 'POST',
        body: { code, userId, role },
      });
      return { success: true, player: mapPlayer(data.player), sessionId: data.sessionId };
    } catch (e: any) {
      return { success: false, error: e?.message };
    }
  },

  requestBuyIn: async (
    sessionId: string,
    userId: string,
    amount: number,
    status: 'pending' | 'approved' = 'pending'
  ): Promise<{ success: boolean; error?: string; buyIn?: LiveBuyIn }> => {
    try {
      const data = await api<{ buyIn: any }>(`${BASE}/session/buyin`, {
        method: 'POST',
        body: { sessionId, userId, amount, status },
      });
      return { success: true, buyIn: mapBuyIn(data.buyIn) };
    } catch (e: any) {
      return { success: false, error: e?.message };
    }
  },

  updateBuyInStatus: async (
    buyInId: string,
    status: 'pending' | 'approved' | 'rejected'
  ): Promise<boolean> => {
    try {
      await api(`${BASE}/buyin/${buyInId}`, { method: 'PATCH', body: { status } });
      return true;
    } catch {
      return false;
    }
  },

  updateSessionStatus: async (
    sessionId: string,
    status: 'active' | 'closed'
  ): Promise<boolean> => {
    try {
      await api(`${BASE}/session/status`, { method: 'POST', body: { sessionId, status } });
      return true;
    } catch {
      return false;
    }
  },

  settlePlayer: async (
    sessionId: string,
    userId: string,
    winnings: number
  ): Promise<boolean> => {
    try {
      await api(`${BASE}/session/settle`, {
        method: 'POST',
        body: { sessionId, userId, winnings },
      });
      return true;
    } catch {
      return false;
    }
  },

  getUserStats: async (userId: string): Promise<LivePlayerStats> => {
    try {
      return await api(`${BASE}/stats/${encodeURIComponent(userId)}`);
    } catch {
      return { weeklyPL: 0, monthlyPL: 0, yearlyPL: 0, totalPL: 0 };
    }
  },
};
