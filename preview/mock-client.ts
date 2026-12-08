export const showToast = (msg: string | { text: string }) => {
  const text = typeof msg === 'string' ? msg : msg.text;
  const el = document.createElement('div');
  el.textContent = text;
  el.style.cssText =
    'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#1c1915;color:#fff;padding:8px 14px;border-radius:10px;font:600 13px system-ui;z-index:9';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
};
export const requestExpandedMode = (_e: Event, entry: string) => {
  location.href = `/${entry}.html`;
};
export const navigateTo = (url: string) => window.open(url, '_blank');
export const context = { username: 'preview_user' };
