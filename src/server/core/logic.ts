// Dependency-free helpers shared by the daily puzzle and player state.
// Kept free of Devvit imports so they can be unit-tested outside the runtime.

export function dayKey(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10); // YYYY-MM-DD in UTC
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}

export function previousDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Streak after finishing `date`, given the last day played and the streak held then. */
export function nextStreak(lastPlayed: string, date: string, streak: number): number {
  if (lastPlayed === date) return streak;
  return lastPlayed === previousDay(date) ? streak + 1 : 1;
}

export type ScoredMember = { member: string; score: number };

/** Standard competition ranking, so tied players share a rank (1, 1, 3, ...). */
export function competitionRank(rows: ScoredMember[], member: string): number | null {
  const mine = rows.find((r) => r.member === member);
  if (!mine) return null;
  return 1 + rows.filter((r) => r.score > mine.score).length;
}
