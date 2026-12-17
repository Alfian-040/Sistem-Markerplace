
const API_URL = "http://localhost:5001/api";

export async function api(path, options = {}) {
  const token = localStorage.getItem("pasarumkm-token-v3");

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.pesan || "Terjadi kesalahan pada server.");
  }

  return data;
}
