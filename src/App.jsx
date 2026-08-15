import { useState, useMemo, useEffect } from "react";
import { ARTICULOS } from "./articulos.js";
import { ADSENSE_ID, ADSENSE_SLOT_SUPERIOR, ADSENSE_SLOT_INFERIOR, ENLACE_STRIPE, PRECIO_TEXTO, CORREO_CONTACTO, UMA_DIARIA, SALARIO_MINIMO } from "./config.js";
import { registrarEvento } from "./google.js";
import { estaDesbloqueado, verificarRegreso } from "./premium.js";
import { calcularLey73, mxn } from "./motor73.js";
import { calcularLey97, semanasRequeridas } from "./motor97.js";
import { T, serif, mono, estiloInput } from "./ui.js";

const Campo = ({ etiqueta, nota, children }) => (
  <label style={{ display: "block", marginBottom: 14 }}>
    <span style={{ display: "block", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: T.azulClaro, fontWeight: 700, marginBottom: 4 }}>{etiqueta}</span>
    {children}
    {nota && <span style={{ display: "block", fontSize: 11.5, color: T.tintaSuave, marginTop: 4, lineHeight: 1.45 }}>{nota}</span>}
  </label>
);

const Renglon = ({ concepto, detalle, monto, fuerte }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 8, padding: "5px 0", borderBottom: "1px dotted " + T.linea }}>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 12.5, color: T.tinta, fontWeight: fuerte ? 700 : 400 }}>{concepto}</div>
      {detalle && <div style={{ fontSize: 10.5, color: T.tintaSuave, lineHeight: 1.4 }}>{detalle}</div>}
    </div>
    <div style={{ fontFamily: mono, fontSize: fuerte ? 15 : 13.5, fontWeight: 700, color: T.tinta, whiteSpace: "nowrap" }}>{monto}</div>
  </div>
);

const boton = (tipo) => ({
  border: tipo === "oro" ? "none" : "1px solid " + T.azulClaro,
  background: tipo === "oro" ? T.acento : "transparent",
  color: tipo === "oro" ? "#3A2E0A" : T.azulClaro,
  fontSize: 13, fontWeight: 700, padding: "10px 18px", borderRadius: 4,
  cursor: "pointer", fontFamily: "inherit",
});

const Insignia = () => (
  <span style={{ fontSize: 9.5, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700, color: T.oro, border: "1px solid " + T.oro, borderRadius: 20, padding: "2px 9px" }}>Premium</span>
);

function Anuncio({ etiqueta, slot }) {
  const activo = ADSENSE_ID && ADSENSE_ID.startsWith("ca-pub-") && slot;
  useEffect(() => { if (!activo) return; try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {} }, [activo]);
  return (
    <div style={{ maxWidth: 960, margin: "0 auto 18px", padding: "0 16px" }}>
      {activo ? (
        <ins className="adsbygoogle" style={{ display: "block", width: "100%" }} data-ad-client={ADSENSE_ID} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
      ) : (
        <div style={{ border: "1px dashed " + T.linea, borderRadius: 4, background: "#fff", minHeight: 90, display: "flex", alignItems: "center", justifyContent: "center", color: T.tintaSuave, fontSize: 11.5, letterSpacing: "0.18em", textTransform: "uppercase" }}>{etiqueta}</div>
      )}
    </div>
  );
}

function Articulos() {
  if (!ARTICULOS || ARTICULOS.length === 0) return null;
  return (
    <div style={{ maxWidth: 960, margin: "10px auto 0", padding: "0 16px" }}>
      <section style={{ background: T.papel, border: "1px solid " + T.linea, borderTop: "3px solid " + T.azul, borderRadius: 4, padding: "18px 20px 20px" }}>
        <h2 style={{ fontFamily: serif, fontSize: 18, margin: "0 0 4px", color: T.azul, fontWeight: 700 }}>Artículos y enlaces de interés</h2>
        <p style={{ fontSize: 12.5, color: T.tintaSuave, margin: "0 0 16px", fontStyle: "italic" }}>Información útil sobre tu pensión del IMSS y cómo prepararte.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
          {ARTICULOS.map((a, i) => (
            <a key={i} href={a.url} target={a.externo ? "_blank" : undefined} rel={a.externo ? "noopener noreferrer" : undefined}
              style={{ display: "flex", flexDirection: "column", textDecoration: "none", border: "1px solid " + T.linea, borderRadius: 4, background: "#fff", padding: "14px 16px", boxShadow: "0 1px 3px rgba(26,39,51,0.05)" }}
              onMouseOver={(e) => (e.currentTarget.style.boxShadow = "0 6px 16px rgba(26,39,51,0.12)")}
              onMouseOut={(e) => (e.currentTarget.style.boxShadow = "0 1px 3px rgba(26,39,51,0.05)")}>
              {a.etiqueta && <span style={{ alignSelf: "flex-start", fontSize: 9.5, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700, color: T.acento, border: "1px solid " + T.acento, borderRadius: 20, padding: "2px 9px", marginBottom: 10 }}>{a.etiqueta}</span>}
              <span style={{ fontFamily: serif, fontSize: 15, fontWeight: 700, color: T.azul, lineHeight: 1.35, marginBottom: 6 }}>{a.titulo}</span>
              <span style={{ fontSize: 12.5, color: T.tintaSuave, lineHeight: 1.5, flex: 1 }}>{a.resumen}</span>
              <span style={{ fontSize: 12, color: T.azulClaro, fontWeight: 700, marginTop: 10 }}>{a.externo ? "Abrir enlace ↗" : "Leer más →"}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

const checkbox = (checked, onChange, etiqueta, nota) => (
  <label style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 12, cursor: "pointer" }}>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ marginTop: 3, accentColor: T.azul }} />
    <span><span style={{ fontSize: 13.5, color: T.tinta, fontWeight: 600 }}>{etiqueta}</span>
      {nota && <span style={{ display: "block", fontSize: 11.5, color: T.tintaSuave, lineHeight: 1.45 }}>{nota}</span>}</span>
  </label>
);

/* ====================== FORMULARIO LEY 73 ====================== */
function FormLey73({ datos, set, premium }) {
  return (
    <div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 150px" }}>
          <Campo etiqueta="Salario diario promedio" nota="Promedio de tus últimas 250 semanas (poco más de 4 años y medio). Búscalo en tu constancia.">
            <input type="number" min="0" step="0.01" style={estiloInput} value={datos.salarioPromedio} onChange={(e) => set("salarioPromedio", e.target.value)} placeholder="Ej. 450.00" />
          </Campo>
        </div>
        <div style={{ flex: "1 1 130px" }}>
          <Campo etiqueta="Semanas cotizadas" nota="Mínimo 500 para Ley 73.">
            <input type="number" min="0" style={estiloInput} value={datos.semanas} onChange={(e) => set("semanas", e.target.value)} placeholder="Ej. 1500" />
          </Campo>
        </div>
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 130px" }}>
          <Campo etiqueta="Edad al pensionarte">
            <input type="number" min="60" max="100" style={estiloInput} value={datos.edad} onChange={(e) => set("edad", e.target.value)} placeholder="Ej. 65" />
          </Campo>
        </div>
        <div style={{ flex: "1 1 180px" }}>
          <Campo etiqueta="Modalidad">
            <select style={estiloInput} value={datos.modalidad} onChange={(e) => set("modalidad", e.target.value)}>
              <option value="vejez">Vejez (65 años, 100%)</option>
              <option value="cesantia">Cesantía en edad avanzada (60-64 años)</option>
            </select>
          </Campo>
        </div>
      </div>
      {premium && (
        <div style={{ marginTop: 6, paddingTop: 12, borderTop: "1px dotted " + T.linea }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontFamily: serif, fontSize: 15, fontWeight: 700, color: T.azul }}>Asignaciones familiares</span><Insignia />
          </div>
          <p style={{ fontSize: 11.5, color: T.tintaSuave, fontStyle: "italic", margin: "0 0 12px" }}>Incrementan tu pensión (art. 164 LSS 1973).</p>
          {checkbox(datos.esposa, (v) => set("esposa", v), "Esposo(a) o concubina(rio) (+15%)")}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 120px" }}><Campo etiqueta="Hijos menores de 16 (+10% c/u)"><input type="number" min="0" max="10" style={estiloInput} value={datos.hijos} onChange={(e) => set("hijos", e.target.value)} placeholder="0" /></Campo></div>
            <div style={{ flex: "1 1 120px" }}><Campo etiqueta="Ascendientes (+10% c/u)" nota="Solo si no hay esposa ni hijos."><input type="number" min="0" max="2" style={estiloInput} value={datos.ascendientes} onChange={(e) => set("ascendientes", e.target.value)} placeholder="0" /></Campo></div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ====================== FORMULARIO LEY 97 ====================== */
function FormLey97({ datos, set, premium }) {
  return (
    <div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 130px" }}>
          <Campo etiqueta="Edad al pensionarte"><input type="number" min="60" max="100" style={estiloInput} value={datos.edad} onChange={(e) => set("edad", e.target.value)} placeholder="Ej. 65" /></Campo>
        </div>
        <div style={{ flex: "1 1 130px" }}>
          <Campo etiqueta="Año en que te pensionas" nota="Define las semanas que te exigen.">
            <input type="number" min="2024" max="2040" style={estiloInput} value={datos.anioRetiro} onChange={(e) => set("anioRetiro", e.target.value)} placeholder="Ej. 2026" />
          </Campo>
        </div>
        <div style={{ flex: "1 1 130px" }}>
          <Campo etiqueta="Semanas cotizadas"><input type="number" min="0" style={estiloInput} value={datos.semanas} onChange={(e) => set("semanas", e.target.value)} placeholder="Ej. 1000" /></Campo>
        </div>
      </div>
      <Campo etiqueta="Modalidad">
        <select style={estiloInput} value={datos.modalidad} onChange={(e) => set("modalidad", e.target.value)}>
          <option value="vejez">Vejez (65 años)</option>
          <option value="cesantia">Cesantía en edad avanzada (60 años)</option>
        </select>
      </Campo>

      {checkbox(datos.saldoConocido, (v) => set("saldoConocido", v), "Conozco el saldo de mi Afore", "Si lo capturas, la estimación es más cercana. Búscalo en tu estado de cuenta o AforeMóvil.")}

      {datos.saldoConocido ? (
        <Campo etiqueta="Saldo total en tu Afore ($)" nota="Suma de retiro, cesantía y vejez.">
          <input type="number" min="0" style={estiloInput} value={datos.saldoAfore} onChange={(e) => set("saldoAfore", e.target.value)} placeholder="Ej. 1200000" />
        </Campo>
      ) : (
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 150px" }}><Campo etiqueta="Salario diario actual" nota="Para estimar tu saldo."><input type="number" min="0" style={estiloInput} value={datos.salarioDiario} onChange={(e) => set("salarioDiario", e.target.value)} placeholder="Ej. 500" /></Campo></div>
          <div style={{ flex: "1 1 130px" }}><Campo etiqueta="Años cotizando"><input type="number" min="0" max="50" style={estiloInput} value={datos.aniosCotizando} onChange={(e) => set("aniosCotizando", e.target.value)} placeholder="Ej. 25" /></Campo></div>
        </div>
      )}

      {premium && (
        <div style={{ marginTop: 6, paddingTop: 12, borderTop: "1px dotted " + T.linea }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontFamily: serif, fontSize: 15, fontWeight: 700, color: T.azul }}>Ajustar supuestos</span><Insignia />
          </div>
          <p style={{ fontSize: 11.5, color: T.tintaSuave, fontStyle: "italic", margin: "0 0 12px" }}>Modifica los supuestos del estimador para ver escenarios.</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {!datos.saldoConocido && <>
              <div style={{ flex: "1 1 120px" }}><Campo etiqueta="Tasa aportación %" nota="Sube gradualmente por la reforma 2020."><input type="number" min="0" step="0.1" style={estiloInput} value={datos.tasaAportacion} onChange={(e) => set("tasaAportacion", e.target.value)} placeholder="11.5" /></Campo></div>
              <div style={{ flex: "1 1 120px" }}><Campo etiqueta="Rendimiento real % anual"><input type="number" min="0" step="0.1" style={estiloInput} value={datos.rendimiento} onChange={(e) => set("rendimiento", e.target.value)} placeholder="4" /></Campo></div>
            </>}
            <div style={{ flex: "1 1 160px" }}><Campo etiqueta="Divisor de renta (meses)" nota="Mayor divisor = pensión más conservadora."><input type="number" min="100" max="300" style={estiloInput} value={datos.divisorRenta} onChange={(e) => set("divisorRenta", e.target.value)} placeholder="200" /></Campo></div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ====================== RESULTADO LEY 73 ====================== */
function ResultadoLey73({ r }) {
  if (!r) return <p style={{ fontSize: 13.5, color: T.tintaSuave, textAlign: "center", lineHeight: 1.6, padding: "20px 10px" }}>Captura tu salario, semanas y edad para estimar tu pensión.</p>;
  if (r.sinDerecho) return <div style={{ border: "1px solid " + T.sello, background: "#F7ECEA", borderRadius: 3, padding: "14px 16px", fontSize: 13, lineHeight: 1.55, color: T.sello }}>{r.motivo}</div>;
  return (
    <div>
      <div style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: T.azulClaro, fontWeight: 700, margin: "6px 0 6px" }}>Cálculo (art. 167 LSS 1973)</div>
      <Renglon concepto={"Salario en veces UMA (" + r.vecesUMA.toFixed(2) + ")"} detalle={"Grupo: cuantía básica " + r.grupo.cb + "%, incremento " + r.grupo.inc + "%"} monto={r.grupo.cb + "%"} />
      <Renglon concepto="Cuantía básica (anual)" monto={mxn(r.cuantiaBasicaAnual)} />
      <Renglon concepto={"Incrementos por " + r.incrementos + " años excedentes"} monto={mxn(r.cuantiaIncrementosAnual)} />
      <Renglon concepto="Cuantía mensual base" monto={mxn(r.cuantiaMensualBase)} fuerte />
      {r.modalidad === "cesantia" && <Renglon concepto={"Ajuste por edad (art. 171): " + r.pctEdad + "%"} detalle="La cesantía antes de los 65 recibe un porcentaje." monto={r.pctEdad + "%"} />}
      {r.pctAsig > 0 && <Renglon concepto={"Asignaciones familiares (+" + (r.pctAsig * 100).toFixed(0) + "%)"} monto={mxn(r.asignaciones)} />}
      {r.aplicoMinima && <Renglon concepto="Se aplicó la pensión mínima garantizada" monto={mxn(r.pensionMinima)} />}
      {r.aplicoTope && <Renglon concepto="Se aplicó el tope (100% del salario, art. 169)" monto={mxn(r.topeMensual)} />}
      <div style={{ marginTop: 14, background: T.azul, color: "#EAF0F4", borderRadius: 3, padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 6 }}>
        <span style={{ fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase" }}>Pensión mensual estimada</span>
        <span style={{ fontFamily: mono, fontSize: 24, fontWeight: 700 }}>{mxn(r.totalMensual)}</span>
      </div>
      <div style={{ fontSize: 11, color: T.tintaSuave, marginTop: 8, lineHeight: 1.5 }}>Más un aguinaldo anual de una mensualidad ({mxn(r.aguinaldo)}). Se actualiza cada febrero conforme a la inflación.</div>
    </div>
  );
}

/* ====================== RESULTADO LEY 97 ====================== */
function ResultadoLey97({ r }) {
  if (!r) return <p style={{ fontSize: 13.5, color: T.tintaSuave, textAlign: "center", lineHeight: 1.6, padding: "20px 10px" }}>Captura tus datos para estimar tu pensión.</p>;
  return (
    <div>
      <div style={{ border: "1px solid " + T.acento, background: "#FDF8EA", borderRadius: 3, padding: "10px 14px", fontSize: 12, lineHeight: 1.5, color: T.tinta, marginBottom: 12 }}>
        <b>Estimación con supuestos.</b> La pensión Ley 97 depende de tu ahorro real en la Afore y del precio de la renta vitalicia al momento de tu retiro. Este número es orientativo, no una resolución.
      </div>
      <Renglon concepto={"Semanas requeridas en " + r.anioRetiro} monto={r.reqSemanas + " sem."} />
      <Renglon concepto="Tus semanas cotizadas" detalle={r.cumpleSemanas ? "Cumples el requisito." : "Aún no alcanzas el mínimo."} monto={r.semanas + " sem."} />
      {!r.tieneDerechoPension ? (
        <div style={{ border: "1px solid " + T.sello, background: "#F7ECEA", borderRadius: 3, padding: "14px 16px", margin: "14px 0 6px", fontSize: 13, lineHeight: 1.55, color: T.sello }}>
          Con estos datos aún no se cumplen los requisitos para pensión ({!r.cumpleSemanas ? "faltan semanas" : ""}{!r.cumpleSemanas && !r.cumpleEdad ? " y " : ""}{!r.cumpleEdad ? "falta edad" : ""}). En ese caso el IMSS emite una <b>Negativa de Pensión</b> y se entrega el saldo de la Afore en una sola exhibición. Puedes seguir cotizando o usar la Modalidad 40.
        </div>
      ) : (
        <div>
          <Renglon concepto={"Saldo Afore (" + (r.origenSaldo === "capturado" ? "capturado" : "estimado") + ")"} monto={mxn(r.saldo)} fuerte />
          <Renglon concepto={"Dividido entre " + r.divisor + " meses (renta vitalicia)"} monto={mxn(r.saldo / r.divisor)} />
          {r.aplicoPMG && <Renglon concepto="Se aplicó la Pensión Mínima Garantizada" monto={mxn(r.pmg)} />}
          <div style={{ marginTop: 14, background: T.azul, color: "#EAF0F4", borderRadius: 3, padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 6 }}>
            <span style={{ fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase" }}>Pensión mensual estimada</span>
            <span style={{ fontFamily: mono, fontSize: 24, fontWeight: 700 }}>{mxn(r.pensionEstimada)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================ APP ============================ */
export default function App() {
  const [premium, setPremium] = useState(false);
  const [avisoPago, setAvisoPago] = useState("");
  const [ley, setLey] = useState(null); // null = pantalla de elección

  useEffect(() => {
    if (estaDesbloqueado()) setPremium(true);
    const url = new URL(window.location.href);
    if (url.searchParams.get("session_id")) {
      setAvisoPago("Verificando tu pago…");
      verificarRegreso().then((res) => {
        if (res.estado === "confirmado") { setPremium(true); setAvisoPago("¡Pago confirmado! Funciones desbloqueadas."); }
        else if (res.estado === "no_pagado") setAvisoPago("No pudimos confirmar el pago. Si ya pagaste, escribe a " + CORREO_CONTACTO + ".");
        else setAvisoPago("Hubo un problema al verificar. Intenta de nuevo o escribe a " + CORREO_CONTACTO + ".");
      });
    }
  }, []);

  const comprar = () => {
    if (!ENLACE_STRIPE) { setAvisoPago("El pago aún no está disponible. Escribe a " + CORREO_CONTACTO + "."); return; }
    registrarEvento("inicio_compra", {}); window.location.href = ENLACE_STRIPE;
  };

  const [d73, setD73] = useState({ salarioPromedio: "", semanas: "", edad: "65", modalidad: "vejez", esposa: false, hijos: "", ascendientes: "" });
  const [d97, setD97] = useState({ edad: "65", anioRetiro: "2026", semanas: "", modalidad: "vejez", saldoConocido: false, saldoAfore: "", salarioDiario: "", aniosCotizando: "", tasaAportacion: "11.5", rendimiento: "4", divisorRenta: "200" });
  const set73 = (k, v) => setD73((s) => ({ ...s, [k]: v }));
  const set97 = (k, v) => setD97((s) => ({ ...s, [k]: v }));

  const r73 = useMemo(() => ley === "73" ? calcularLey73({ ...d73, umaDiaria: UMA_DIARIA, salarioMinimo: SALARIO_MINIMO }) : null, [ley, d73]);
  const r97 = useMemo(() => ley === "97" ? calcularLey97({ ...d97, salarioMinimo: SALARIO_MINIMO }) : null, [ley, d97]);

  useEffect(() => {
    const r = ley === "73" ? r73 : r97;
    if (!r) return;
    const t = setTimeout(() => registrarEvento("calculo_realizado", { ley, premium }), 1200);
    return () => clearTimeout(t);
  }, [r73, r97, ley, premium]);

  return (
    <div style={{ minHeight: "100vh", background: T.fondo, color: T.tinta, fontFamily: "'Segoe UI', system-ui, sans-serif", paddingBottom: 40 }}>
      <header style={{ background: T.azul, borderBottom: "4px solid " + T.acento, padding: "26px 20px 22px", textAlign: "center" }}>
        <div style={{ fontSize: 11, letterSpacing: "0.3em", color: T.acento, textTransform: "uppercase", marginBottom: 8 }}>Instituto Mexicano del Seguro Social</div>
        <h1 style={{ fontFamily: serif, color: "#EAF0F4", fontSize: "clamp(22px, 4vw, 32px)", margin: 0, fontWeight: 700 }}>Calculadora de Pensión IMSS</h1>
        <div style={{ fontSize: 12.5, color: "#AEC4D6", maxWidth: 680, margin: "8px auto 0", lineHeight: 1.5 }}>Estima tu pensión conforme a la Ley 73 y la Ley 97 · Herramienta orientativa, no oficial</div>
        {premium && <div style={{ marginTop: 10, display: "inline-block", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700, color: "#F0DFA8", border: "1px solid " + T.acento, borderRadius: 20, padding: "3px 12px" }}>Versión premium activada</div>}
      </header>

      {avisoPago && <div style={{ maxWidth: 960, margin: "14px auto 0", padding: "0 16px" }}><div style={{ background: "#E6EFF5", border: "1px solid " + T.azulClaro, borderRadius: 4, padding: "10px 14px", fontSize: 13, color: T.azul }}>{avisoPago}</div></div>}

      <div style={{ marginTop: 18 }}><Anuncio etiqueta="Espacio publicitario · superior" slot={ADSENSE_SLOT_SUPERIOR} /></div>
      <div style={{ marginBottom: 22 }}><Articulos /></div>

      <main style={{ maxWidth: 960, margin: "0 auto", padding: "0 16px" }}>
        {/* PASO 1: elección de régimen */}
        <section style={{ background: T.papel, border: "1px solid " + T.linea, borderTop: "3px solid " + T.azul, borderRadius: 4, padding: "20px 22px", marginBottom: 22 }}>
          <h2 style={{ fontFamily: serif, fontSize: 18, margin: "0 0 6px", color: T.azul, fontWeight: 700 }}>Paso 1 · ¿Qué ley te aplica?</h2>
          <p style={{ fontSize: 13, color: T.tintaSuave, lineHeight: 1.6, margin: "0 0 16px" }}>
            Depende de <b>cuándo cotizaste por primera vez</b> en el IMSS. Si fue <b>antes del 1 de julio de 1997</b>, te rige la <b>Ley 73</b>. Si fue <b>desde esa fecha</b>, la <b>Ley 97</b>. Revisa la fecha de tu primera alta en tu constancia.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button onClick={() => setLey("73")} style={{ flex: "1 1 220px", cursor: "pointer", textAlign: "left", border: "2px solid " + (ley === "73" ? T.azul : T.linea), background: ley === "73" ? "#E6EFF5" : "#fff", borderRadius: 6, padding: "14px 16px", fontFamily: "inherit" }}>
              <div style={{ fontFamily: serif, fontSize: 16, fontWeight: 700, color: T.azul }}>Ley 73</div>
              <div style={{ fontSize: 12, color: T.tintaSuave, marginTop: 4, lineHeight: 1.5 }}>Coticé por primera vez antes del 1 de julio de 1997. Pensión por cuantía (salario y semanas).</div>
            </button>
            <button onClick={() => setLey("97")} style={{ flex: "1 1 220px", cursor: "pointer", textAlign: "left", border: "2px solid " + (ley === "97" ? T.azul : T.linea), background: ley === "97" ? "#E6EFF5" : "#fff", borderRadius: 6, padding: "14px 16px", fontFamily: "inherit" }}>
              <div style={{ fontFamily: serif, fontSize: 16, fontWeight: 700, color: T.azul }}>Ley 97</div>
              <div style={{ fontSize: 12, color: T.tintaSuave, marginTop: 4, lineHeight: 1.5 }}>Coticé por primera vez desde el 1 de julio de 1997. Pensión por Afore (saldo acumulado).</div>
            </button>
          </div>
        </section>

        {/* PASO 2: formulario + resultado */}
        {ley && (
          <div style={{ display: "flex", gap: 22, flexWrap: "wrap", alignItems: "flex-start" }}>
            <div style={{ flex: "1 1 400px", minWidth: 300 }}>
              <section style={{ background: T.papel, border: "1px solid " + T.linea, borderTop: "3px solid " + T.azul, borderRadius: 4, padding: "18px 20px 14px" }}>
                <h2 style={{ fontFamily: serif, fontSize: 17, margin: "0 0 14px", color: T.azul, fontWeight: 700 }}>Paso 2 · Tus datos ({ley === "73" ? "Ley 73" : "Ley 97"})</h2>
                {ley === "73" ? <FormLey73 datos={d73} set={set73} premium={premium} /> : <FormLey97 datos={d97} set={set97} premium={premium} />}
              </section>
            </div>
            <div style={{ flex: "1 1 360px", minWidth: 300 }}>
              <div style={{ background: T.papel, border: "1px solid " + T.linea, outline: "3px double " + T.azul, outlineOffset: -7, borderRadius: 2, padding: "24px 22px 20px", boxShadow: "0 8px 22px rgba(26,39,51,0.12)" }}>
                <div style={{ textAlign: "center", marginBottom: 16 }}>
                  <div style={{ fontSize: 10, letterSpacing: "0.3em", color: T.tintaSuave, textTransform: "uppercase" }}>Resultado orientativo</div>
                  <div style={{ fontFamily: serif, fontSize: 18, fontWeight: 700, color: T.azul, marginTop: 4 }}>Tu pensión estimada</div>
                  <div style={{ width: 60, height: 2, background: T.acento, margin: "10px auto 0" }} />
                </div>
                {ley === "73" ? <ResultadoLey73 r={r73} /> : <ResultadoLey97 r={r97} />}
                <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
                  <div style={{ border: "2px solid " + T.sello, color: T.sello, borderRadius: 4, padding: "5px 16px", fontSize: 10.5, letterSpacing: "0.2em", textTransform: "uppercase", fontWeight: 700, transform: "rotate(-3deg)", opacity: 0.85 }}>Estimación · No oficial</div>
                </div>
              </div>
              <div style={{ padding: "14px 6px 0", fontSize: 11.5, color: T.tintaSuave, lineHeight: 1.6 }}>
                <b style={{ color: T.azul }}>Aviso.</b> Estimación orientativa. El monto definitivo lo determina el IMSS con tu documentación oficial{ley === "97" ? ", tu Afore y la aseguradora" : ""}. No sustituye una resolución ni asesoría profesional.
                <div style={{ marginTop: 8 }}><a href="politica-privacidad.html" style={{ color: T.azulClaro }}>Aviso de privacidad</a></div>
              </div>
            </div>
          </div>
        )}

        {/* PREMIUM */}
        {ley && (
          <section style={{ background: T.papel, border: "1px solid " + T.linea, borderTop: "3px solid " + T.oro, borderRadius: 4, padding: "18px 20px 20px", marginTop: 22 }}>
            {premium ? (
              <p style={{ fontSize: 13, color: T.tintaSuave, lineHeight: 1.6, margin: 0 }}>
                <Insignia /> Versión premium activada: en el formulario tienes habilitadas las {ley === "73" ? "asignaciones familiares" : "opciones para ajustar los supuestos del estimador"} para afinar tu cálculo.
              </p>
            ) : (
              <div style={{ border: "1px solid " + T.oro, borderRadius: 4, background: "linear-gradient(180deg,#FDF8EA,#FBFCFD)", padding: "20px 22px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>
                  <Insignia /><span style={{ fontFamily: serif, fontSize: 16, fontWeight: 700, color: T.azul }}>Cálculo detallado</span>
                </div>
                <p style={{ fontSize: 13, color: T.tintaSuave, lineHeight: 1.6, margin: "0 0 8px" }}>Con un solo pago desbloqueas, de forma permanente en este dispositivo:</p>
                <ul style={{ fontSize: 13, color: T.tinta, lineHeight: 1.7, margin: "0 0 16px", paddingLeft: 20 }}>
                  {ley === "73" ? <>
                    <li>Asignaciones familiares (esposa, hijos, ascendientes) que suben tu pensión.</li>
                    <li>Cálculo con la pensión mínima y los topes de ley aplicados.</li>
                  </> : <>
                    <li>Ajuste de todos los supuestos del estimador (tasa, rendimiento, divisor).</li>
                    <li>Escenarios para comparar cuánto cambia tu pensión.</li>
                  </>}
                </ul>
                <button onClick={comprar} style={boton("oro")}>Desbloquear por {PRECIO_TEXTO} (pago único)</button>
              </div>
            )}
          </section>
        )}
      </main>

      <div style={{ marginTop: 24 }}><Anuncio etiqueta="Espacio publicitario · inferior" slot={ADSENSE_SLOT_INFERIOR} /></div>

      <footer style={{ maxWidth: 960, margin: "10px auto 0", padding: "18px 16px 0", borderTop: "1px solid " + T.linea, textAlign: "center" }}>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap", marginBottom: 12 }}>
          <a href="regimenes.html" style={{ fontSize: 12.5, color: T.azulClaro, textDecoration: "none" }}>Ley 73 o Ley 97</a>
          <a href="semanas-cotizadas.html" style={{ fontSize: 12.5, color: T.azulClaro, textDecoration: "none" }}>Semanas cotizadas</a>
          <a href="preguntas.html" style={{ fontSize: 12.5, color: T.azulClaro, textDecoration: "none" }}>Preguntas frecuentes</a>
          <a href="politica-privacidad.html" style={{ fontSize: 12.5, color: T.azulClaro, textDecoration: "none" }}>Aviso de privacidad</a>
        </div>
        <div style={{ fontSize: 11.5, color: T.tintaSuave, lineHeight: 1.6 }}>
          Un sitio de <b style={{ color: T.azul }}>Verde Pixelado</b>{" · "}<a href={"mailto:" + CORREO_CONTACTO} style={{ color: T.azulClaro }}>{CORREO_CONTACTO}</a>
          <br />Herramienta orientativa e independiente. No es un sitio oficial ni está afiliado al Instituto Mexicano del Seguro Social.
        </div>
      </footer>
    </div>
  );
}
