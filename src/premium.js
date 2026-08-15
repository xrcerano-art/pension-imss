const CLAVE = "pension_premium_v1";
export function estaDesbloqueado() {
  try { return localStorage.getItem(CLAVE) === "1"; } catch { return false; }
}
export function guardarDesbloqueo() {
  try { localStorage.setItem(CLAVE, "1"); } catch { /* modo privado */ }
}
export async function verificarRegreso() {
  const url = new URL(window.location.href);
  const sessionId = url.searchParams.get("session_id");
  if (!sessionId) return { estado: "sin_sesion" };
  try {
    const resp = await fetch("/api/verificar-pago?session_id=" + encodeURIComponent(sessionId));
    const data = await resp.json();
    if (data && data.pagado) {
      guardarDesbloqueo();
      url.searchParams.delete("session_id"); url.searchParams.delete("pago");
      window.history.replaceState({}, "", url.pathname + url.search);
      return { estado: "confirmado" };
    }
    return { estado: "no_pagado" };
  } catch { return { estado: "error" }; }
}
