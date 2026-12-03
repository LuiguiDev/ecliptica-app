// Las 12 constelaciones del zodiaco a partir de posiciones reales (J2000).
// Cada estrella: [id, AR (horas), Dec (grados), magnitud visual].
// Las figuras siguen los trazos habituales (IAU / Sky & Telescope).
// `featured`: estrella(s) principal(es); `tone` según su tipo espectral:
// 'blue' para estrellas blancas, amarillas o azules (O, B, A, F, G) y
// 'orange' para estrellas naranjas o rojas (K, M). `label`: lado de la leyenda.

const CATALOG = [
  {
    name: 'Aries',
    range: '21 mar – 19 abr',
    stars: [
      ['α', 2.1195, 23.46, 2.0], ['β', 1.9106, 20.81, 2.6],
      ['γ', 1.8922, 19.29, 3.9], ['41', 2.8333, 27.26, 3.6],
    ],
    lines: [['41', 'α'], ['α', 'β'], ['β', 'γ']],
    featured: [{ star: 'α', name: 'Hamal', tone: 'orange' }], // K2 III
  },
  {
    name: 'Tauro',
    range: '20 abr – 20 may',
    stars: [
      ['α', 4.5987, 16.51, 0.9], ['β', 5.4382, 28.61, 1.7], ['ζ', 5.6274, 21.14, 3.0],
      ['θ', 4.4778, 15.87, 3.4], ['γ', 4.3300, 15.63, 3.7], ['δ', 4.3822, 17.54, 3.8],
      ['ε', 4.4769, 19.18, 3.5], ['τ', 4.7042, 22.96, 4.3], ['λ', 4.0114, 12.49, 3.4],
      ['ξ', 3.4528, 9.73, 3.7], ['ο', 3.4136, 9.03, 3.6], ['η', 3.7914, 24.11, 2.9],
    ],
    lines: [
      ['γ', 'δ'], ['δ', 'ε'], ['ε', 'τ'], ['τ', 'β'], ['γ', 'θ'], ['θ', 'α'],
      ['α', 'ζ'], ['γ', 'λ'], ['λ', 'ξ'], ['ξ', 'ο'],
    ],
    featured: [{ star: 'α', name: 'Aldebarán', tone: 'orange' }], // K5 III
  },
  {
    name: 'Géminis',
    range: '21 may – 20 jun',
    stars: [
      ['α', 7.5766, 31.89, 1.6], ['β', 7.7553, 28.03, 1.1], ['γ', 6.6285, 16.40, 1.9],
      ['ε', 6.7322, 25.13, 3.0], ['μ', 6.3827, 22.51, 2.9], ['η', 6.2479, 22.51, 3.3],
      ['δ', 7.3353, 21.98, 3.5], ['ζ', 7.0686, 20.57, 3.9], ['τ', 7.1856, 30.25, 4.4],
      ['ι', 7.4289, 27.80, 3.8], ['υ', 7.5986, 26.90, 4.1], ['κ', 7.7408, 24.40, 3.6],
      ['ξ', 6.7547, 12.90, 3.4], ['λ', 7.3015, 16.54, 3.6], ['θ', 6.8797, 33.96, 3.6],
      ['ν', 6.4828, 20.21, 4.1],
    ],
    lines: [
      ['α', 'τ'], ['τ', 'ε'], ['ε', 'μ'], ['μ', 'η'], ['τ', 'θ'], ['ε', 'ν'],
      ['τ', 'ι'], ['ι', 'υ'], ['υ', 'β'], ['β', 'κ'],
      ['υ', 'δ'], ['δ', 'ζ'], ['ζ', 'γ'], ['δ', 'λ'], ['λ', 'ξ'],
    ],
    featured: [
      { star: 'β', name: 'Pólux', tone: 'orange', label: 'left' }, // K0 III
      { star: 'α', name: 'Cástor', tone: 'blue' }, // A1 V
    ],
  },
  {
    name: 'Cáncer',
    range: '21 jun – 22 jul',
    stars: [
      ['β', 8.2753, 9.19, 3.5], ['δ', 8.7448, 18.15, 3.9], ['γ', 8.7215, 21.47, 4.7],
      ['α', 8.9747, 11.86, 4.3], ['ι', 8.7783, 28.76, 4.0],
    ],
    lines: [['β', 'δ'], ['δ', 'α'], ['δ', 'γ'], ['γ', 'ι']],
    featured: [{ star: 'β', name: 'Tarf', tone: 'orange' }], // K4 III
  },
  {
    name: 'Leo',
    range: '23 jul – 22 ago',
    stars: [
      ['α', 10.1395, 11.97, 1.4], ['η', 10.1222, 16.76, 3.5], ['γ', 10.3329, 19.84, 2.0],
      ['ζ', 10.2781, 23.42, 3.4], ['μ', 9.8794, 26.01, 3.9], ['ε', 9.7642, 23.77, 3.0],
      ['δ', 11.2351, 20.52, 2.6], ['θ', 11.2373, 15.43, 3.3], ['β', 11.8177, 14.57, 2.1],
    ],
    lines: [
      ['α', 'η'], ['η', 'γ'], ['γ', 'ζ'], ['ζ', 'μ'], ['μ', 'ε'],
      ['γ', 'δ'], ['δ', 'β'], ['β', 'θ'], ['θ', 'α'],
    ],
    featured: [{ star: 'α', name: 'Régulo', tone: 'blue' }], // B8 IV
  },
  {
    name: 'Virgo',
    range: '23 ago – 22 sep',
    stars: [
      ['α', 13.4199, -11.16, 1.0], ['γ', 12.6944, -1.45, 2.7], ['δ', 12.9267, 3.40, 3.4],
      ['ε', 13.0364, 10.96, 2.8], ['β', 11.8449, 1.76, 3.6], ['η', 12.3317, -0.67, 3.9],
      ['ζ', 13.5783, -0.60, 3.4], ['ι', 14.2669, -6.00, 4.1], ['μ', 14.7178, -5.66, 3.9],
      ['θ', 13.1658, -5.54, 4.4], ['ν', 11.7644, 6.53, 4.0], ['109', 14.7708, 1.89, 3.7],
      ['τ', 14.0275, 1.54, 4.3],
    ],
    lines: [
      ['ν', 'β'], ['β', 'η'], ['η', 'γ'], ['γ', 'δ'], ['δ', 'ε'], ['γ', 'θ'],
      ['θ', 'α'], ['α', 'ζ'], ['ζ', 'δ'], ['ζ', 'τ'], ['τ', '109'], ['α', 'ι'], ['ι', 'μ'],
    ],
    featured: [{ star: 'α', name: 'Espiga', tone: 'blue' }], // B1 V
  },
  {
    name: 'Libra',
    range: '23 sep – 22 oct',
    stars: [
      ['α', 14.8479, -16.04, 2.8], ['β', 15.2834, -9.38, 2.6], ['γ', 15.5922, -14.79, 3.9],
      ['σ', 15.0678, -25.28, 3.3], ['υ', 15.6170, -28.14, 3.6], ['τ', 15.6444, -29.78, 3.7],
    ],
    lines: [['σ', 'α'], ['α', 'β'], ['β', 'γ'], ['γ', 'α'], ['γ', 'υ'], ['υ', 'τ']],
    featured: [{ star: 'β', name: 'Zubeneschamali', tone: 'blue' }], // B8 V
  },
  {
    name: 'Escorpio',
    range: '23 oct – 21 nov',
    stars: [
      ['α', 16.4901, -26.43, 1.0], ['β', 16.0907, -19.81, 2.6], ['δ', 16.0056, -22.62, 2.3],
      ['π', 15.9808, -26.11, 2.9], ['ρ', 15.9481, -29.21, 3.9], ['σ', 16.3531, -25.59, 2.9],
      ['τ', 16.5980, -28.22, 2.8], ['ε', 16.8361, -34.29, 2.3], ['μ', 16.8645, -38.05, 3.0],
      ['ζ', 16.9097, -42.36, 3.6], ['η', 17.2026, -43.24, 3.3], ['θ', 17.6219, -43.00, 1.9],
      ['ι', 17.7931, -40.13, 3.0], ['κ', 17.7081, -39.03, 2.4], ['λ', 17.5601, -37.10, 1.6],
      ['υ', 17.5127, -37.30, 2.7], ['ν', 16.1999, -19.46, 4.0],
    ],
    lines: [
      ['ν', 'β'], ['β', 'δ'], ['δ', 'π'], ['π', 'ρ'], ['δ', 'σ'], ['σ', 'α'],
      ['α', 'τ'], ['τ', 'ε'], ['ε', 'μ'], ['μ', 'ζ'], ['ζ', 'η'], ['η', 'θ'],
      ['θ', 'ι'], ['ι', 'κ'], ['κ', 'λ'], ['λ', 'υ'],
    ],
    featured: [{ star: 'α', name: 'Antares', tone: 'orange' }], // M1.5 Iab
  },
  {
    name: 'Sagitario',
    range: '22 nov – 21 dic',
    stars: [
      ['ε', 18.4029, -34.38, 1.8], ['δ', 18.3499, -29.83, 2.7], ['λ', 18.4661, -25.42, 2.8],
      ['γ', 18.0968, -30.42, 3.0], ['φ', 18.7609, -26.99, 3.2], ['σ', 18.9211, -26.30, 2.1],
      ['τ', 19.1157, -27.67, 3.3], ['ζ', 19.0435, -29.88, 2.6], ['η', 18.2938, -36.76, 3.1],
      ['μ', 18.2293, -21.06, 3.8], ['π', 19.1627, -21.02, 2.9], ['ο', 19.0780, -21.74, 3.8],
    ],
    lines: [
      ['γ', 'ε'], ['γ', 'δ'], ['δ', 'ε'], ['δ', 'λ'], ['λ', 'φ'], ['φ', 'δ'],
      ['ε', 'ζ'], ['ζ', 'φ'], ['φ', 'σ'], ['σ', 'τ'], ['τ', 'ζ'], ['λ', 'μ'],
      ['ε', 'η'], ['σ', 'ο'], ['ο', 'π'],
    ],
    featured: [{ star: 'ε', name: 'Kaus Australis', tone: 'blue' }], // B9.5 III
  },
  {
    name: 'Capricornio',
    range: '22 dic – 19 ene',
    stars: [
      ['α', 20.3009, -12.54, 3.6], ['β', 20.3502, -14.78, 3.1], ['ψ', 20.7683, -25.27, 4.1],
      ['ω', 20.8636, -26.92, 4.1], ['θ', 21.0991, -17.23, 4.1], ['ζ', 21.4446, -22.41, 3.7],
      ['γ', 21.6682, -16.66, 3.7], ['δ', 21.7840, -16.13, 2.9], ['ι', 21.3707, -16.83, 4.3],
    ],
    lines: [
      ['α', 'β'], ['β', 'ψ'], ['ψ', 'ω'], ['ω', 'ζ'], ['ζ', 'δ'],
      ['δ', 'γ'], ['γ', 'ι'], ['ι', 'θ'], ['θ', 'β'],
    ],
    featured: [{ star: 'δ', name: 'Deneb Algedi', tone: 'blue' }], // A7 III
  },
  {
    name: 'Acuario',
    range: '20 ene – 18 feb',
    stars: [
      ['β', 21.5260, -5.57, 2.9], ['α', 22.0964, -0.32, 2.9], ['δ', 22.9108, -15.82, 3.3],
      ['ε', 20.7947, -9.50, 3.8], ['γ', 22.3608, -1.39, 3.8], ['ζ', 22.4806, -0.02, 3.7],
      ['η', 22.5893, -0.12, 4.0], ['π', 22.4213, 1.38, 4.6], ['θ', 22.2806, -7.78, 4.2],
      ['λ', 22.8769, -7.58, 3.7], ['τ', 22.8264, -13.59, 4.0], ['φ', 23.2386, -6.05, 4.2],
      ['ψ', 23.2650, -9.09, 4.2], ['88', 23.1574, -21.17, 3.7], ['98', 23.3828, -20.10, 3.9],
      ['μ', 20.8775, -8.98, 4.7], ['ι', 22.1072, -13.87, 4.3],
    ],
    lines: [
      ['ε', 'μ'], ['μ', 'β'], ['β', 'α'], ['α', 'γ'], ['γ', 'ζ'], ['ζ', 'η'],
      ['ζ', 'π'], ['α', 'θ'], ['θ', 'λ'], ['λ', 'φ'], ['φ', 'ψ'], ['ψ', '98'],
      ['λ', 'τ'], ['τ', 'δ'], ['δ', '88'], ['β', 'ι'],
    ],
    featured: [{ star: 'β', name: 'Sadalsuud', tone: 'blue' }], // G0 Ib
  },
  {
    name: 'Piscis',
    range: '19 feb – 20 mar',
    stars: [
      ['η', 1.5247, 15.35, 3.6], ['α', 2.0341, 2.76, 3.8], ['γ', 23.2862, 3.28, 3.7],
      ['κ', 23.4489, 1.26, 4.9], ['λ', 23.7007, 1.78, 4.5], ['ι', 23.6658, 5.63, 4.1],
      ['θ', 23.4661, 6.38, 4.3], ['ω', 23.9886, 6.86, 4.0], ['δ', 0.8113, 7.59, 4.4],
      ['ε', 1.0491, 7.89, 4.3], ['ζ', 1.2289, 7.58, 5.2], ['μ', 1.5031, 6.14, 4.8],
      ['ν', 1.6906, 5.49, 4.4], ['ξ', 1.8925, 3.19, 4.6], ['ο', 1.7566, 9.16, 4.3],
      ['ρ', 1.4375, 19.17, 5.4], ['χ', 1.1908, 21.04, 4.7], ['φ', 1.2292, 24.58, 4.7],
      ['υ', 1.3244, 27.26, 4.8], ['τ', 1.1942, 30.09, 4.5],
    ],
    lines: [
      ['γ', 'θ'], ['θ', 'ι'], ['ι', 'λ'], ['λ', 'κ'], ['κ', 'γ'], ['λ', 'ω'],
      ['ω', 'δ'], ['δ', 'ε'], ['ε', 'ζ'], ['ζ', 'μ'], ['μ', 'ν'], ['ν', 'ξ'], ['ξ', 'α'],
      ['α', 'ο'], ['ο', 'η'], ['η', 'ρ'], ['ρ', 'χ'], ['χ', 'φ'], ['φ', 'υ'],
      ['υ', 'τ'], ['τ', 'χ'],
    ],
    featured: [{ star: 'η', name: 'Alpherg', tone: 'blue' }], // G7 IIIa
  },
];

// Constelaciones y asterismos fuera del zodiaco, para contrastar con él.
// `scale`: tamaño relativo de la figura en la escena.
const OTHER_CATALOG = [
  {
    name: 'Orión',
    stars: [
      ['α', 5.9195, 7.41, 0.5], ['β', 5.2423, -8.20, 0.1], ['γ', 5.4189, 6.35, 1.6],
      ['δ', 5.5334, -0.30, 2.2], ['ε', 5.6036, -1.20, 1.7], ['ζ', 5.6793, -1.94, 1.8],
      ['κ', 5.7959, -9.67, 2.1], ['λ', 5.5856, 9.93, 3.5], ['μ', 6.0397, 9.65, 4.1],
      ['ξ', 6.2002, 14.21, 4.5], ['ν', 6.1263, 14.77, 4.4], ['χ1', 5.9066, 20.28, 4.4],
      ['χ2', 6.0653, 20.14, 4.6], ['π1', 4.9149, 10.15, 4.7], ['π2', 4.8435, 8.90, 4.4],
      ['π3', 4.8307, 6.96, 3.2], ['π4', 4.8534, 5.61, 3.7], ['π5', 4.9042, 2.44, 3.7],
      ['π6', 4.9758, 1.71, 4.5],
    ],
    lines: [
      ['λ', 'α'], ['λ', 'γ'], ['α', 'ζ'], ['γ', 'δ'], ['δ', 'ε'], ['ε', 'ζ'],
      ['ζ', 'κ'], ['δ', 'β'], ['α', 'μ'], ['μ', 'ξ'], ['ξ', 'ν'], ['ν', 'χ2'],
      ['χ2', 'χ1'], ['γ', 'π3'], ['π1', 'π2'], ['π2', 'π3'], ['π3', 'π4'],
      ['π4', 'π5'], ['π5', 'π6'],
    ],
    featured: [
      { star: 'α', name: 'Betelgeuse', tone: 'orange', label: 'left' }, // M1-2 Ia
      { star: 'β', name: 'Rigel', tone: 'blue' }, // B8 Ia
    ],
  },
  {
    name: 'Osa Mayor',
    stars: [
      ['α', 11.0621, 61.75, 1.8], ['β', 11.0307, 56.38, 2.4], ['γ', 11.8972, 53.69, 2.4],
      ['δ', 12.2571, 57.03, 3.3], ['ε', 12.9005, 55.96, 1.8], ['ζ', 13.3988, 54.93, 2.3],
      ['η', 13.7923, 49.31, 1.9], ['ο', 8.5044, 60.72, 3.4], ['h', 9.5255, 63.06, 3.7],
      ['υ', 9.8498, 59.04, 3.8], ['φ', 9.8684, 54.06, 4.6], ['θ', 9.5476, 51.68, 3.2],
      ['ι', 8.9868, 48.04, 3.1], ['κ', 9.0604, 47.16, 3.6], ['χ', 11.7675, 47.78, 3.7],
      ['ν', 11.3080, 33.09, 3.5], ['ξ', 11.3030, 31.53, 3.8], ['ψ', 11.1611, 44.50, 3.0],
      ['μ', 10.3721, 41.50, 3.1], ['λ', 10.2849, 42.91, 3.5],
    ],
    lines: [
      ['α', 'β'], ['β', 'γ'], ['γ', 'δ'], ['δ', 'α'], ['δ', 'ε'], ['ε', 'ζ'], ['ζ', 'η'],
      ['α', 'h'], ['h', 'ο'], ['h', 'υ'], ['υ', 'β'], ['υ', 'φ'], ['φ', 'θ'],
      ['θ', 'ι'], ['θ', 'κ'], ['γ', 'χ'], ['χ', 'ν'], ['ν', 'ξ'], ['χ', 'ψ'],
      ['ψ', 'μ'], ['μ', 'λ'],
    ],
    featured: [{ star: 'α', name: 'Dubhe', tone: 'orange' }], // K0 III
  },
  {
    name: 'Pléyades',
    scale: 0.55,
    stars: [
      ['η', 3.7914, 24.11, 2.9], ['27', 3.8193, 24.05, 3.6], ['17', 3.7479, 24.11, 3.7],
      ['20', 3.7636, 24.37, 3.9], ['23', 3.7724, 23.95, 4.2], ['19', 3.7535, 24.47, 4.3],
      ['28', 3.8197, 24.14, 5.1], ['16', 3.7377, 24.29, 5.5],
    ],
    lines: [
      ['27', 'η'], ['η', '23'], ['23', '17'], ['17', '20'], ['20', 'η'],
      ['20', '19'], ['17', '16'], ['27', '28'],
    ],
    featured: [{ star: 'η', name: 'Alcíone', tone: 'blue' }], // B7 III
  },
  {
    name: 'Corona Boreal',
    stars: [
      ['α', 15.5781, 26.71, 2.2], ['β', 15.4638, 29.11, 3.7], ['θ', 15.5488, 31.36, 4.1],
      ['γ', 15.7124, 26.30, 3.8], ['δ', 15.8265, 26.07, 4.6], ['ε', 15.9598, 26.88, 4.2],
      ['ι', 16.0240, 29.85, 5.0],
    ],
    lines: [['θ', 'β'], ['β', 'α'], ['α', 'γ'], ['γ', 'δ'], ['δ', 'ε'], ['ε', 'ι']],
    featured: [{ star: 'α', name: 'Alphecca', tone: 'blue' }], // A0 V
  },
  {
    name: 'Triángulo de Verano',
    stars: [
      ['α Lyr', 18.6156, 38.78, 0.0], ['α Cyg', 20.6905, 45.28, 1.3], ['α Aql', 19.8464, 8.87, 0.8],
    ],
    lines: [['α Lyr', 'α Cyg'], ['α Cyg', 'α Aql'], ['α Aql', 'α Lyr']],
    featured: [
      { star: 'α Lyr', name: 'Vega', tone: 'blue' }, // A0 V
      { star: 'α Cyg', name: 'Deneb', tone: 'blue', label: 'left' }, // A2 Ia
      { star: 'α Aql', name: 'Altair', tone: 'blue' }, // A7 V
    ],
  },
  {
    name: 'Triángulo Austral',
    stars: [
      ['α', 16.8111, -69.03, 1.9], ['β', 15.9191, -63.43, 2.8], ['γ', 15.3152, -68.68, 2.9],
      ['ε', 15.6120, -66.32, 4.1],
    ],
    lines: [['α', 'β'], ['β', 'ε'], ['ε', 'γ'], ['γ', 'α']],
    featured: [{ star: 'α', name: 'Atria', tone: 'orange' }], // K2 IIb-IIIa
  },
];

// Polo norte de la eclíptica (AR 18h, Dec +66.56°): las figuras se orientan
// con la eclíptica en horizontal, igual que el anillo de la escena.
const ECL_POLE = toVector(18, 66.56);

function toVector(raHours, decDeg) {
  const ra = (raHours * 15 * Math.PI) / 180;
  const dec = (decDeg * Math.PI) / 180;
  return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normalize = a => {
  const l = Math.hypot(...a);
  return a.map(v => v / l);
};

const OBLIQUITY = (23.4393 * Math.PI) / 180;

// Longitud y latitud eclípticas (grados) de un vector ecuatorial unitario
function eclipticOf([x, y, z]) {
  const ye = y * Math.cos(OBLIQUITY) + z * Math.sin(OBLIQUITY);
  const ze = -y * Math.sin(OBLIQUITY) + z * Math.cos(OBLIQUITY);
  const lon = (Math.atan2(ye, x) * 180) / Math.PI;
  return { lon: (lon + 360) % 360, lat: (Math.asin(ze) * 180) / Math.PI };
}

// Proyección gnomónica (como se ve el cielo desde la Tierra) centrada en la
// constelación, normalizada a [-1, 1] conservando las proporciones.
function project(vecs, center) {
  const east = normalize(cross(ECL_POLE, center));
  const north = cross(center, east);
  const pts = vecs.map(v => {
    const d = dot(v, center);
    return [-dot(v, east) / d, dot(v, north) / d];
  });
  const xs = pts.map(p => p[0]);
  const ys = pts.map(p => p[1]);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const half = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2;
  return pts.map(([x, y]) => [(x - cx) / half, (y - cy) / half]);
}

export const STAR_TONES = { blue: '#5cb8ff', orange: '#ff9a3c' };

function build(c) {
  const index = Object.fromEntries(c.stars.map(([id], i) => [id, i]));
  const vecs = c.stars.map(([, ra, dec]) => toVector(ra, dec));
  const center = normalize(vecs.reduce((s, v) => s.map((x, i) => x + v[i]), [0, 0, 0]));
  return {
    name: c.name,
    range: c.range,
    scale: c.scale ?? 1,
    ...eclipticOf(center),
    stars: project(vecs, center),
    mags: c.stars.map(s => s[3]),
    lines: c.lines.map(([a, b]) => [index[a], index[b]]),
    featured: c.featured.map(f => ({ ...f, index: index[f.star], color: STAR_TONES[f.tone] })),
  };
}

// Las figuras del zodiaco se dibujan centradas en su signo (i·30° + 15°).
export const ZODIAC = CATALOG.map((c, i) => ({ ...build(c), angle: i * 30 + 15 }));

// Las demás se ubican interpolando su longitud real entre las de las
// constelaciones zodiacales vecinas, para conservar su vecindad en el cielo.
const ANCHORS = ZODIAC.reduce((acc, c) => {
  let lon = c.lon;
  while (acc.length && lon < acc[acc.length - 1][0]) lon += 360;
  return [...acc, [lon, c.angle]];
}, []);
ANCHORS.push([ANCHORS[0][0] + 360, ANCHORS[0][1] + 360]);

function displayAngle(lon) {
  let l = lon;
  while (l < ANCHORS[0][0]) l += 360;
  while (l >= ANCHORS[ANCHORS.length - 1][0]) l -= 360;
  const i = ANCHORS.findIndex(([a], k) => l >= a && l < ANCHORS[k + 1][0]);
  const [l0, a0] = ANCHORS[i];
  const [l1, a1] = ANCHORS[i + 1];
  return (a0 + ((l - l0) / (l1 - l0)) * (a1 - a0)) % 360;
}

export const OTHERS = OTHER_CATALOG.map(c => {
  const b = build(c);
  return { ...b, angle: displayAngle(b.lon) };
});

// Día del año del equinoccio de marzo (21 de marzo ≈ día 80)
export const MARCH_EQUINOX_DAY = 80;

// Longitud eclíptica del Sol [0,360) para un día del año (1-365)
export function sunLongitude(dayOfYear) {
  return ((((dayOfYear - MARCH_EQUINOX_DAY) % 365) + 365) % 365) * (360 / 365);
}

export function signIndexForLongitude(lambda) {
  return Math.floor(((lambda % 360) + 360) % 360 / 30) % 12;
}

const MONTHS = [
  ['enero', 31], ['febrero', 28], ['marzo', 31], ['abril', 30],
  ['mayo', 31], ['junio', 30], ['julio', 31], ['agosto', 31],
  ['septiembre', 30], ['octubre', 31], ['noviembre', 30], ['diciembre', 31],
];

export function dayToDate(dayOfYear) {
  let d = dayOfYear;
  for (const [name, len] of MONTHS) {
    if (d <= len) return `${d} de ${name}`;
    d -= len;
  }
  return '31 de diciembre';
}
