// Local stand-in for @devvit/web/server (in-memory redis, fake user).
const store = new Map<string, string>();
const hashes = new Map<string, Map<string, string>>();
const h = (k: string) => {
  let m = hashes.get(k);
  if (!m) hashes.set(k, (m = new Map()));
  return m;
};

export const redis = {
  get: async (k: string) => store.get(k) ?? undefined,
  set: async (k: string, v: string) => void store.set(k, v),
  hIncrBy: async (k: string, f: string, n: number) => {
    const v = parseInt(h(k).get(f) ?? '0', 10) + n;
    h(k).set(f, String(v));
    return v;
  },
  hDel: async (k: string, fs: string[]) => {
    fs.forEach((f) => h(k).delete(f));
    return fs.length;
  },
  hGet: async (k: string, f: string) => h(k).get(f) ?? undefined,
  hSetNX: async (k: string, f: string, v: string) => {
    if (h(k).has(f)) return 0;
    h(k).set(f, v);
    return 1;
  },
  hGetAll: async (k: string) => Object.fromEntries(h(k)),
};

export const reddit = {
  getCurrentUsername: async () => 'preview_user',
  submitComment: async (o: { text: string }) => {
    console.log('[mock comment]\n' + o.text);
    return { id: 't1_preview' };
  },
  submitCustomPost: async () => ({ id: 't3_preview' }),
};

export const context = {
  userId: 't2_preview',
  postId: 't3_preview',
  subredditName: 'preview',
};
