/* ============================================================
   MOTOR DE CÁLCULO — PENSIÓN LEY 73 (IMSS)
   Basado en los artículos 167, 168, 169 y 171 de la LSS 1973
   y en el procedimiento oficial del IMSS (Dirección de
   Prestaciones Económicas y Sociales).

   ADVERTENCIA: cálculo orientativo. El monto oficial lo
   determina el IMSS con la documentación del asegurado.
   ============================================================ */

// Tabla del artículo 167 LSS 1973 (reformado 1990).
// limInf/limSup en veces UMA; cuantiaBasica e incrementoAnual en %.
export const TABLA_167 = [
  { limInf: 0,    limSup: 1.00, cb: 80.00, inc: 0.563 },
  { limInf: 1.01, limSup: 1.25, cb: 77.11, inc: 0.814 },
  { limInf: 1.26, limSup: 1.50, cb: 58.18, inc: 1.178 },
  { limInf: 1.51, limSup: 1.75, cb: 49.23, inc: 1.430 },
  { limInf: 1.76, limSup: 2.00, cb: 42.67, inc: 1.615 },
  { limInf: 2.01, limSup: 2.25, cb: 37.65, inc: 1.756 },
  { limInf: 2.26, limSup: 2.50, cb: 33.68, inc: 1.868 },
  { limInf: 2.51, limSup: 2.75, cb: 30.48, inc: 1.958 },
  { limInf: 2.76, limSup: 3.00, cb: 27.83, inc: 2.033 },
  { limInf: 3.01, limSup: 3.25, cb: 25.60, inc: 2.096 },
  { limInf: 3.26, limSup: 3.50, cb: 23.70, inc: 2.149 },
  { limInf: 3.51, limSup: 3.75, cb: 22.07, inc: 2.195 },
  { limInf: 3.76, limSup: 4.00, cb: 20.65, inc: 2.235 },
  { limInf: 4.01, limSup: 4.25, cb: 19.39, inc: 2.271 },
  { limInf: 4.26, limSup: 4.50, cb: 18.29, inc: 2.302 },
  { limInf: 4.51, limSup: 4.75, cb: 17.30, inc: 2.330 },
  { limInf: 4.76, limSup: 5.00, cb: 16.41, inc: 2.355 },
  { limInf: 5.01, limSup: 5.25, cb: 15.61, inc: 2.377 },
  { limInf: 5.26, limSup: 5.50, cb: 14.88, inc: 2.398 },
  { limInf: 5.51, limSup: 5.75, cb: 14.22, inc: 2.416 },
  { limInf: 5.76, limSup: 6.00, cb: 13.62, inc: 2.433 },
  { limInf: 6.01, limSup: Infinity, cb: 13.00, inc: 2.450 },
];

// Tabla del artículo 171 LSS 1973: % de la pensión de vejez según la edad
// a la que se solicita la CESANTÍA en edad avanzada.
export const TABLA_171 = {
  60: 75, 61: 80, 62: 85, 63: 90, 64: 95, 65: 100,
};

// Porcentajes de asignaciones familiares (art. 164 LSS 1973).
export const ASIG = { esposa: 0.15, hijo: 0.10, ascendiente: 0.10 };

const fmtMoneda = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
export const mxn = (n) => fmtMoneda.format(Math.round(n * 100) / 100);

export function buscarGrupo167(vecesUMA) {
  return TABLA_167.find((f) => vecesUMA >= f.limInf && vecesUMA <= f.limSup) || TABLA_167[TABLA_167.length - 1];
}

/* Incrementos por semanas excedentes a las 500 (art. 167 incisos a y b). */
export function calcularIncrementos(semanas) {
  if (semanas <= 500) return 0;
  const excedente = semanas - 500;
  const enteros = Math.floor(excedente / 52);
  const semanasFraccion = excedente - enteros * 52;
  let fraccion = 0;
  if (semanasFraccion >= 13 && semanasFraccion <= 26) fraccion = 0.5;
  else if (semanasFraccion > 26) fraccion = 1;
  return enteros + fraccion;
}

/*
  Cálculo principal de la pensión Ley 73.
  Parámetros:
    salarioPromedio : salario diario promedio de las últimas 250 semanas
    semanas         : total de semanas cotizadas reconocidas
    edad            : edad al pensionarse (para cesantía; vejez = 65)
    modalidad       : "vejez" | "cesantia"
    umaDiaria       : UMA diaria vigente
    salarioMinimo   : salario mínimo diario (para pensión mínima y topes)
    esposa, hijos, ascendientes : para asignaciones familiares
*/
export function calcularLey73(p) {
  const salario = parseFloat(p.salarioPromedio) || 0;
  const semanas = parseInt(p.semanas, 10) || 0;
  const edad = parseInt(p.edad, 10) || 0;
  const uma = parseFloat(p.umaDiaria) || 0;
  const salMin = parseFloat(p.salarioMinimo) || 0;

  if (salario <= 0 || semanas <= 0 || uma <= 0) return null;

  // Requisito mínimo de semanas (500 en Ley 73).
  const cumpleSemanas = semanas >= 500;
  // Requisito de edad.
  const edadMinima = p.modalidad === "cesantia" ? 60 : 65;
  const cumpleEdad = edad >= edadMinima;

  if (!cumpleSemanas) {
    return { sinDerecho: true, motivo: "Se requieren al menos 500 semanas de cotización para la pensión Ley 73. Con " + semanas + " semanas aún no se genera el derecho." };
  }
  if (!cumpleEdad) {
    return { sinDerecho: true, motivo: "La " + (p.modalidad === "cesantia" ? "cesantía en edad avanzada requiere 60 años cumplidos" : "pensión por vejez requiere 65 años cumplidos") + ". Con " + edad + " años aún no se cumple el requisito de edad." };
  }

  // 1) Expresar el salario en veces UMA.
  const vecesUMA = salario / uma;
  const grupo = buscarGrupo167(vecesUMA);

  // 2) Incrementos por semanas excedentes.
  const incrementos = calcularIncrementos(semanas);

  // 3) Cuantía básica anual y cuantía de incrementos (método reformado, art. 167).
  const cuantiaBasicaAnual = salario * 365 * (grupo.cb / 100);
  const cuantiaIncrementosAnual = salario * 365 * (grupo.inc / 100) * incrementos;
  const cuantiaAnual = cuantiaBasicaAnual + cuantiaIncrementosAnual;

  // 4) Cuantía mensual base.
  let cuantiaMensual = cuantiaAnual / 12;

  // 5) Porcentaje por edad si es cesantía (art. 171). Vejez = 100%.
  let pctEdad = 100;
  if (p.modalidad === "cesantia") {
    pctEdad = TABLA_171[Math.min(65, Math.max(60, edad))] || 75;
    cuantiaMensual = cuantiaMensual * (pctEdad / 100);
  }

  // 6) Asignaciones familiares (art. 164) sobre la cuantía.
  let pctAsig = 0;
  if (p.esposa) pctAsig += ASIG.esposa;
  pctAsig += (parseInt(p.hijos, 10) || 0) * ASIG.hijo;
  if (!p.esposa && !(parseInt(p.hijos, 10) > 0)) {
    pctAsig += (parseInt(p.ascendientes, 10) || 0) * ASIG.ascendiente;
  }
  const asignaciones = cuantiaMensual * pctAsig;

  // 7) Pensión mínima garantizada: no menor a un salario mínimo mensual (art. 168).
  const pensionMinima = salMin * 30.4;

  // 8) Tope: no mayor al 100% del salario promedio (art. 169).
  const topeMensual = salario * 365 / 12;

  let totalMensual = cuantiaMensual + asignaciones;
  let aplicoMinima = false, aplicoTope = false;

  if (totalMensual > topeMensual) { totalMensual = topeMensual; aplicoTope = true; }
  if (totalMensual < pensionMinima) { totalMensual = pensionMinima; aplicoMinima = true; }

  // Aguinaldo anual = una mensualidad.
  const aguinaldo = totalMensual;

  return {
    sinDerecho: false,
    salario, semanas, edad, vecesUMA, grupo, incrementos,
    cuantiaBasicaAnual, cuantiaIncrementosAnual, cuantiaAnual,
    cuantiaMensualBase: cuantiaAnual / 12, pctEdad, modalidad: p.modalidad,
    cuantiaMensual, pctAsig, asignaciones,
    pensionMinima, topeMensual, aplicoMinima, aplicoTope,
    totalMensual, aguinaldo,
  };
}
