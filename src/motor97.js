/* ============================================================
   MOTOR DE ESTIMACIÓN — PENSIÓN LEY 97 (IMSS / AFORE)
   La pensión Ley 97 sale del SALDO ACUMULADO en la Afore, que
   depende de aportaciones, rendimientos y comisiones de toda la
   vida laboral, y al pensionarse del precio de una renta vitalicia.
   NINGUNA calculadora da un monto exacto: esto es un ESTIMADOR
   con supuestos explícitos y editables.

   Requisitos vigentes (reforma DOF 16-12-2020, art. 4º transitorio):
   - Semanas mínimas: 875 en 2026, +25 por año hasta 1,000 en 2031.
   - Edad: 60 años (cesantía) o 65 (vejez).
   ============================================================ */

// Semanas requeridas por año de retiro (art. 4º transitorio reforma 2020).
export const SEMANAS_REQUERIDAS = {
  2024: 825, 2025: 850, 2026: 875, 2027: 900, 2028: 925,
  2029: 950, 2030: 975, 2031: 1000,
};
export function semanasRequeridas(anio) {
  if (anio <= 2024) return 825;
  if (anio >= 2031) return 1000;
  return SEMANAS_REQUERIDAS[anio] || 875;
}

const fmtMoneda = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
export const mxn = (n) => fmtMoneda.format(Math.round(n * 100) / 100);

/*
  Dos modos de estimación:

  A) Si el usuario YA CONOCE su saldo Afore (lo más preciso posible):
     pensión mensual ≈ saldo / factor_renta_vitalicia
     El factor depende de esperanza de vida y tasa; usamos un divisor
     mensual editable (default ~200 meses ≈ perspectiva conservadora).

  B) Si NO conoce su saldo, lo PROYECTAMOS a partir de su salario,
     años cotizando y una tasa de aportación + rendimiento supuestos.
     Es la parte más "supuesta"; se marca como tal.
*/
export function calcularLey97(p) {
  const anioRetiro = parseInt(p.anioRetiro, 10) || new Date().getFullYear();
  const edad = parseInt(p.edad, 10) || 0;
  const semanas = parseInt(p.semanas, 10) || 0;
  const salMin = parseFloat(p.salarioMinimo) || 0;

  const reqSemanas = semanasRequeridas(anioRetiro);
  const edadMinima = p.modalidad === "cesantia" ? 60 : 65;
  const cumpleSemanas = semanas >= reqSemanas;
  const cumpleEdad = edad >= edadMinima;

  // Pensión mínima garantizada (rango orientativo 2026).
  const pmg = salMin * 30.4;

  let saldo = 0, origenSaldo = "";
  if (p.saldoConocido && parseFloat(p.saldoAfore) > 0) {
    saldo = parseFloat(p.saldoAfore);
    origenSaldo = "capturado";
  } else {
    // Proyección simple del saldo (modo estimado).
    const salarioMensual = (parseFloat(p.salarioDiario) || 0) * 30.4;
    const anios = (parseFloat(p.aniosCotizando) || 0);
    const tasaAportacion = (parseFloat(p.tasaAportacion) || 11.5) / 100; // % del salario (obrero+patrón+estado+ahorro voluntario)
    const rendimientoReal = (parseFloat(p.rendimiento) || 4) / 100; // anual real
    // Acumulación con aportaciones mensuales y rendimiento compuesto.
    const meses = anios * 12;
    const aportMensual = salarioMensual * tasaAportacion;
    const iM = rendimientoReal / 12;
    if (iM > 0) {
      saldo = aportMensual * ((Math.pow(1 + iM, meses) - 1) / iM);
    } else {
      saldo = aportMensual * meses;
    }
    origenSaldo = "estimado";
  }

  // Conversión de saldo a renta mensual mediante divisor (meses de pago esperados).
  const divisor = parseFloat(p.divisorRenta) || 200; // ~ perspectiva vitalicia conservadora
  let pensionEstimada = saldo > 0 ? saldo / divisor : 0;

  // Si no alcanza los requisitos: negativa de pensión (retiro del saldo en una exhibición).
  const tieneDerechoPension = cumpleSemanas && cumpleEdad;

  // Si tiene derecho pero la renta es menor a la PMG, aplica la PMG.
  let aplicoPMG = false;
  if (tieneDerechoPension && pensionEstimada < pmg) { pensionEstimada = pmg; aplicoPMG = true; }

  return {
    modalidad: p.modalidad, anioRetiro, edad, semanas, reqSemanas,
    cumpleSemanas, cumpleEdad, tieneDerechoPension,
    saldo, origenSaldo, divisor, pmg, aplicoPMG,
    pensionEstimada,
  };
}
