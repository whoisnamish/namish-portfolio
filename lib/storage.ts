// localStorage can throw (private mode, blocked storage), so every access is guarded.

export const KEYS = {
  visited: 'nmsh:visited',
  theme: 'nmsh:theme',
  sound: 'nmsh:sound',
  reaction: 'nmsh:best-reaction',
  gameBest: 'nmsh:game-best',
  lang: 'nmsh:lang',
} as const;

export function load(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function save(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable, ignore */
  }
}
