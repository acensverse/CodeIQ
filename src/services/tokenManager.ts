let _getToken: (() => Promise<string | null>) | null = null;
let _waiters: Array<() => void> = [];

export const setTokenRefresher = (fn: () => Promise<string | null>) => {
  console.log("[tokenManager] Token refresher set");
  _getToken = fn;
  _waiters.forEach((r) => r());
  _waiters = [];
};

export const getFreshToken = async (): Promise<string> => {
  if (_getToken) {
    const t = await _getToken();
    console.log("[tokenManager] getToken returned:", t ? `token (len=${t.length})` : "null");
    if (t) return t;
    console.error("[tokenManager] getToken returned null");
    throw new Error("getToken returned null");
  }
  console.log("[tokenManager] No token refresher set, waiting...");
  await new Promise<void>((resolve) => { _waiters.push(resolve); });
  console.log("[tokenManager] Token refresher arrived, retrying");
  return getFreshToken();
};
