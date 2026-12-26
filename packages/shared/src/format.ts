export function compact(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
}

export function bytes(n: number): string {
  if (n >= 1024 ** 3) return (n / 1024 ** 3).toFixed(1) + " GB";
  if (n >= 1024 ** 2) return Math.round(n / 1024 ** 2) + " MB";
  return Math.max(1, Math.round(n / 1024)) + " KB";
}

export function ago(iso: string): string {
  const d = (Date.now() - new Date(iso).getTime()) / 86_400_000;
  if (d < 1) return "Today";
  if (d < 2) return "Yesterday";
  if (d < 30) return `${Math.floor(d)} days ago`;
  if (d < 365) return `${Math.floor(d / 30)} mo ago`;
  return `${Math.floor(d / 365)} yr ago`;
}

export function isRecent(iso: string, days = 30): boolean {
  return Date.now() - new Date(iso).getTime() < days * 86_400_000;
}

/** Repository words that are not simply "First letter big". */
const WORDS: Record<string, string> = {
  ai: "AI", api: "API", cli: "CLI", tui: "TUI", gui: "GUI", ui: "UI", vpn: "VPN", pdf: "PDF", rss: "RSS", ssh: "SSH", sdk: "SDK", tv: "TV", os: "OS", ios: "iOS", macos: "macOS", mcp: "MCP", llm: "LLM", tts: "TTS", dns: "DNS", ftp: "FTP", usb: "USB", id: "ID", ide: "IDE", sql: "SQL", html: "HTML", css: "CSS", js: "JS", ts: "TS", db: "DB", "2fa": "2FA",
  github: "GitHub", gitlab: "GitLab", youtube: "YouTube", whatsapp: "WhatsApp", openwidget: "OpenWidget", openvpn: "OpenVPN", mullvadvpn: "Mullvad VPN", javascript: "JavaScript", typescript: "TypeScript", vscode: "VS Code", mysql: "MySQL", postgresql: "PostgreSQL",
};
/** Projects that write their own name in small letters. */
const AS_IS = new Set(["scrcpy", "n8n", "mpv", "btop", "fzf", "tmux", "ffmpeg", "yt-dlp", "youtube-dl"]);

/** A repository's name for reading: "reactive-resume" → "Reactive Resume". For display only: links and GitHub need the real name. */
export function appTitle(name: string): string {
  if (AS_IS.has(name.toLowerCase())) return name;
  const parts = name.split(/[-_]+/).filter(Boolean);
  if (!parts.length) return name;
  return parts.map((w) => WORDS[w.toLowerCase()] ?? (/\p{Lu}/u.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
}
