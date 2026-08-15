import { ADSENSE_ID, ANALYTICS_ID } from "./config.js";

export function iniciarGoogle() {
  if (ANALYTICS_ID && ANALYTICS_ID.startsWith("G-")) {
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ANALYTICS_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", ANALYTICS_ID, { anonymize_ip: true });
  }
  // AdSense se carga desde el <head> del index.html (para la verificación).
}

export function registrarEvento(nombre, datos) {
  if (typeof window.gtag === "function") window.gtag("event", nombre, datos || {});
}
