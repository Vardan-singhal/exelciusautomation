export const value = (form: FormData, name: string, max = 500) => {
  const data = form.get(name);
  return typeof data === "string" ? data.trim().slice(0, max) : "";
};

export function safeUrl(input: string) {
  if (!input) return "";
  if (/^\/(?![\/\\])/.test(input) && !/[\u0000-\u0020\\]/.test(input)) return input;
  try {
    const url = new URL(input);
    return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (request.headers.get("host") || new URL(request.url).host);
  } catch {
    return false;
  }
}

export const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
