export const API_URL = "/api";

export async function fetcher(url: string, token?: string | null) {
  const res = await fetch(`${API_URL}${url}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "خطای سرور");
  }
  return res.json();
}

export async function poster(url: string, { arg }: { arg: any }, token?: string | null, method="POST") {
  const res = await fetch(`${API_URL}${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(arg),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "خطای سرور");
  }
  return res.json();
}
