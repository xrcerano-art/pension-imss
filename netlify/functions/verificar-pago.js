export default async (req) => {
  const url = new URL(req.url);
  const sessionId = url.searchParams.get("session_id");
  const clave = process.env.STRIPE_SECRET_KEY;
  if (!sessionId) return json({ pagado: false, motivo: "sin_sesion" });
  if (!clave) return json({ pagado: false, motivo: "sin_configuracion" });
  try {
    const resp = await fetch("https://api.stripe.com/v1/checkout/sessions/" + encodeURIComponent(sessionId),
      { headers: { Authorization: "Bearer " + clave } });
    const s = await resp.json();
    const pagado = s && (s.payment_status === "paid" || s.status === "complete");
    return json({ pagado: !!pagado });
  } catch (e) { return json({ pagado: false, motivo: "error" }); }
};
function json(obj) {
  return new Response(JSON.stringify(obj), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
