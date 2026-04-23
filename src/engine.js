/* =========================================================================
   StyleCast — Engine Layer
   Global style + weather + etiquette service.
   Pure functions only — no DOM. Exported on window.SC.
   ========================================================================= */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /*  City database — coords, climate normals, etiquette, local texture */
  /* ------------------------------------------------------------------ */
  const CITIES = {
    tokyo: {
      id: 'tokyo', name: 'Tokyo', country: 'Japan', countryCode: 'JP',
      lat: 35.676, lon: 139.65,
      // monthly climate normals [jan..dec] — daytime high °C
      highs: [10, 10, 14, 19, 23, 26, 30, 31, 27, 22, 17, 12],
      lows:  [ 2,  2,  5, 10, 15, 19, 23, 24, 21, 15,  9,  4],
      rainProb: [0.15,0.18,0.25,0.28,0.32,0.45,0.35,0.30,0.40,0.35,0.22,0.15],
      texture: 'neon-on-porcelain',
      palette: ['#0E0E0E', '#F4EFE6', '#8C2E2E', '#D9CFC0'],
    },
    seoul: {
      id: 'seoul', name: 'Seoul', country: 'South Korea', countryCode: 'KR',
      lat: 37.566, lon: 126.978,
      highs: [ 2,  4, 10, 17, 23, 27, 29, 30, 25, 19, 11,  4],
      lows:  [-6, -4,  1,  7, 13, 18, 22, 22, 17, 10,  3, -4],
      rainProb: [0.10,0.12,0.15,0.20,0.25,0.35,0.55,0.50,0.30,0.18,0.15,0.10],
      texture: 'granite-and-hanok',
      palette: ['#111013', '#EDE7DB', '#7C6A5B', '#C9BFAE'],
    },
    kyoto: {
      id: 'kyoto', name: 'Kyoto', country: 'Japan', countryCode: 'JP',
      lat: 35.012, lon: 135.768,
      highs: [ 9,  9, 13, 20, 25, 27, 32, 33, 28, 22, 17, 11],
      lows:  [ 1,  1,  4,  9, 14, 19, 23, 24, 20, 13,  7,  3],
      rainProb: [0.15,0.18,0.22,0.28,0.30,0.55,0.50,0.38,0.42,0.25,0.18,0.15],
      texture: 'moss-and-cedar',
      palette: ['#1A1812', '#F1ECDF', '#4A5139', '#C2B79E'],
    },
    paris: {
      id: 'paris', name: 'Paris', country: 'France', countryCode: 'FR',
      lat: 48.856, lon: 2.352,
      highs: [ 7,  8, 12, 15, 19, 23, 25, 25, 21, 16, 10,  7],
      lows:  [ 2,  2,  4,  6, 10, 13, 15, 15, 12,  9,  5,  3],
      rainProb: [0.35,0.30,0.32,0.35,0.38,0.35,0.32,0.30,0.32,0.40,0.42,0.40],
      texture: 'haussmann-limestone',
      palette: ['#0E0C0A', '#EFE7D8', '#6E5742', '#C6B89E'],
    },
    milan: {
      id: 'milan', name: 'Milan', country: 'Italy', countryCode: 'IT',
      lat: 45.464, lon: 9.190,
      highs: [ 6,  9, 14, 18, 23, 27, 30, 29, 25, 18, 11,  6],
      lows:  [-1,  1,  5,  9, 13, 17, 20, 20, 16, 10,  5,  0],
      rainProb: [0.30,0.28,0.30,0.40,0.42,0.35,0.28,0.32,0.32,0.38,0.40,0.35],
      texture: 'portico-shadow',
      palette: ['#100E0B', '#F0E8D8', '#8A7057', '#D3C6AE'],
    },
    rome: {
      id: 'rome', name: 'Rome', country: 'Italy', countryCode: 'IT',
      lat: 41.902, lon: 12.496,
      highs: [13, 14, 16, 19, 24, 28, 31, 31, 27, 22, 17, 13],
      lows:  [ 3,  4,  6,  8, 12, 16, 19, 19, 16, 11,  7,  4],
      rainProb: [0.35,0.30,0.28,0.32,0.28,0.18,0.10,0.15,0.25,0.38,0.42,0.38],
      texture: 'travertine-sun',
      palette: ['#14110C', '#F5ECD7', '#9C6A3A', '#DCCDA8'],
    },
    reykjavik: {
      id: 'reykjavik', name: 'Reykjavík', country: 'Iceland', countryCode: 'IS',
      lat: 64.146, lon: -21.942,
      highs: [ 3,  3,  4,  6, 10, 12, 14, 14, 11,  7,  4,  3],
      lows:  [-2, -2, -1,  1,  4,  8, 10, 10,  7,  3,  0, -2],
      rainProb: [0.55,0.50,0.52,0.48,0.45,0.45,0.50,0.55,0.55,0.55,0.55,0.55],
      texture: 'basalt-and-wind',
      palette: ['#0C0D10', '#E8E6E2', '#3E4B52', '#B8B9B4'],
    },
    copenhagen: {
      id: 'copenhagen', name: 'Copenhagen', country: 'Denmark', countryCode: 'DK',
      lat: 55.676, lon: 12.568,
      highs: [ 3,  3,  6, 11, 16, 20, 22, 22, 18, 12,  7,  4],
      lows:  [-2, -2,  0,  3,  8, 11, 14, 14, 11,  7,  3,  0],
      rainProb: [0.38,0.32,0.30,0.28,0.30,0.32,0.38,0.42,0.40,0.42,0.42,0.42],
      texture: 'harbour-fog',
      palette: ['#0E0E10', '#EDE8DF', '#54585E', '#C3C0B8'],
    },
    berlin: {
      id: 'berlin', name: 'Berlin', country: 'Germany', countryCode: 'DE',
      lat: 52.520, lon: 13.405,
      highs: [ 3,  5,  9, 14, 19, 22, 24, 24, 20, 14,  8,  4],
      lows:  [-2, -2,  1,  4,  9, 12, 15, 14, 11,  6,  2,  0],
      rainProb: [0.30,0.28,0.28,0.28,0.32,0.35,0.38,0.35,0.32,0.32,0.35,0.35],
      texture: 'concrete-plane',
      palette: ['#0F0E0D', '#EAE5DB', '#2E2E2C', '#B6B2A8'],
    },
    marrakech: {
      id: 'marrakech', name: 'Marrakech', country: 'Morocco', countryCode: 'MA',
      lat: 31.629, lon: -7.981,
      highs: [19, 21, 24, 26, 30, 34, 38, 38, 34, 29, 23, 20],
      lows:  [ 6,  8, 11, 13, 16, 19, 22, 22, 19, 15, 10,  7],
      rainProb: [0.20,0.18,0.15,0.18,0.12,0.05,0.02,0.03,0.10,0.15,0.18,0.20],
      texture: 'rose-adobe',
      palette: ['#140E08', '#F3E5CC', '#9A5538', '#E2C79C'],
    },
    lisbon: {
      id: 'lisbon', name: 'Lisbon', country: 'Portugal', countryCode: 'PT',
      lat: 38.722, lon: -9.139,
      highs: [15, 16, 19, 20, 23, 27, 29, 29, 27, 22, 18, 15],
      lows:  [ 8,  9, 11, 12, 14, 17, 19, 19, 18, 15, 11,  9],
      rainProb: [0.38,0.35,0.32,0.30,0.22,0.10,0.05,0.05,0.15,0.30,0.38,0.40],
      texture: 'azulejo-salt',
      palette: ['#0F100D', '#F0EADB', '#486A7A', '#CFCBBC'],
    },
    addis: {
      id: 'addis', name: 'Addis Ababa', country: 'Ethiopia', countryCode: 'ET',
      lat: 9.030, lon: 38.740,
      highs: [23, 24, 25, 24, 25, 23, 21, 21, 22, 22, 22, 22],
      lows:  [ 7,  9, 11, 11, 11, 10,  9,  9,  9,  7,  6,  6],
      rainProb: [0.10,0.15,0.25,0.35,0.30,0.50,0.75,0.75,0.55,0.20,0.10,0.08],
      texture: 'highland-light',
      palette: ['#120E0A', '#EFE7D3', '#8A5A2B', '#D9C49C'],
    },
  };

  const ETIQUETTE = {
    JP: [
      { id: 'jp-socks', severity: 2, title: 'Presentable socks', note: 'You will remove shoes often — temples, ryokans, some restaurants. No holes, no loud logos.' },
      { id: 'jp-temple', severity: 2, title: 'Covered shoulders in temples', note: 'Modest shoulders and knees for shrine and temple interiors. A light overshirt does the work.' },
      { id: 'jp-neutrals', severity: 1, title: 'Lean quiet', note: 'Muted palettes read as respectful; loud prints draw attention on public transit.' },
    ],
    KR: [
      { id: 'kr-decolletage', severity: 3, title: 'Décolletage is read as risqué', note: 'Shoulders are fine; low necklines are not. Invert the usual Western bias.' },
      { id: 'kr-legs', severity: 1, title: 'Legs are liberal', note: 'Short hemlines are common and accepted.' },
      { id: 'kr-shoes', severity: 2, title: 'Indoor shoe swap', note: 'Many guesthouses, schools and traditional restaurants require shoe removal.' },
    ],
    IT: [
      { id: 'it-shoulders', severity: 3, title: 'Shoulders covered in churches', note: 'St. Peter\u2019s and most basilicas enforce covered shoulders and knees. Carry a wrap.' },
      { id: 'it-polish', severity: 1, title: 'Dress up, not down', note: 'Athleisure reads as tourist uniform. A pressed shirt elevates a jeans outfit.' },
    ],
    ET: [
      { id: 'et-shoulders', severity: 3, title: 'Shoulders covered in Orthodox churches', note: 'Expected for both men and women in Ethiopian Orthodox sites.' },
      { id: 'et-modesty', severity: 2, title: 'Conservative silhouettes', note: 'Loose over tight; longer over shorter. Linen is your friend.' },
    ],
    FR: [
      { id: 'fr-restraint', severity: 1, title: 'Restraint over flourish', note: 'Parisian eye reads expensive fabric before expensive logo. One hero piece, the rest neutral.' },
    ],
    MA: [
      { id: 'ma-modest', severity: 2, title: 'Cover shoulders and knees', note: 'Especially in the medina and around religious sites.' },
      { id: 'ma-mosque', severity: 3, title: 'Non-Muslims cannot enter most mosques', note: 'Dress still matters in surrounding courtyards and medersas.' },
    ],
    PT: [
      { id: 'pt-churches', severity: 2, title: 'Shoulders covered in churches', note: 'Cathedrals and smaller parish churches both.' },
    ],
    IS: [
      { id: 'is-pool', severity: 2, title: 'Shower naked before pools', note: 'Non-negotiable in geothermal baths. Bring flip-flops.' },
    ],
    DK: [],
    DE: [],
  };

  /* ------------------------------------------------------------------ */
  /*  Weather — hybrid forecast engine                                   */
  /* ------------------------------------------------------------------ */

  // Deterministic pseudo-random so previews are stable.
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h;
  }
  function seededRandom(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function daysBetween(a, b) { return Math.round((b - a) / 86400000); }

  function forecast(cityId, date) {
    const city = CITIES[cityId];
    if (!city) return null;
    const d = date instanceof Date ? date : new Date(date);
    const month = d.getMonth();
    const dayOfMonth = d.getDate();
    const high = city.highs[month];
    const low = city.lows[month];
    const baseTemp = (high * 0.65 + low * 0.35);
    const baseRain = city.rainProb[month];

    const seed = hashSeed(`${cityId}-${d.getFullYear()}-${month}-${dayOfMonth}`);
    const rand = seededRandom(seed);
    const tempJitter = (rand() - 0.5) * 4;       // ±2°C
    const rainJitter = (rand() - 0.5) * 0.2;     // ±0.1

    const temp = +(baseTemp + tempJitter).toFixed(1);
    const tempHigh = +(high + tempJitter * 0.7).toFixed(1);
    const tempLow = +(low + tempJitter * 0.4).toFixed(1);
    const precip = Math.max(0, Math.min(1, baseRain + rainJitter));
    const wind = +(5 + rand() * 18).toFixed(1);

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const diff = daysBetween(today, d);
    const source = diff <= 14 && diff >= 0 ? 'live-forecast' : (diff < 0 ? 'observed' : 'climate-normal');
    const confidence = diff <= 14 && diff >= 0 ? 0.92 - diff * 0.03 : 0.62;

    return {
      date: d.toISOString().slice(0, 10),
      city: cityId,
      temp, tempHigh, tempLow,
      precip, wind,
      source, confidence: +confidence.toFixed(2),
    };
  }

  function summarizeTrip(cityId, startDate, days) {
    const start = new Date(startDate);
    if (isNaN(start.getTime())) {
      return { city: cityId, days, daily: [], avgTemp: 0, avgHigh: 0, avgLow: 0, avgPrecip: 0, anyRain: false, source: 'climate-normal' };
    }
    const out = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      out.push(forecast(cityId, d));
    }
    const avgTemp = out.reduce((s, f) => s + f.temp, 0) / out.length;
    const avgHigh = out.reduce((s, f) => s + f.tempHigh, 0) / out.length;
    const avgLow = out.reduce((s, f) => s + f.tempLow, 0) / out.length;
    const avgPrecip = out.reduce((s, f) => s + f.precip, 0) / out.length;
    const anyRain = out.some(f => f.precip > 0.4);
    return {
      city: cityId, days, daily: out,
      avgTemp: +avgTemp.toFixed(1),
      avgHigh: +avgHigh.toFixed(1),
      avgLow: +avgLow.toFixed(1),
      avgPrecip: +avgPrecip.toFixed(2),
      anyRain,
      source: out[0].source,
    };
  }

  /* ------------------------------------------------------------------ */
  /*  Thermal layering — 3 schichten                                     */
  /* ------------------------------------------------------------------ */

  // Garments tagged by style profile + layer + temp range
  // A compact wardrobe dictionary. The outfit generator mixes pieces to hit temperature bands.
  const WARDROBE = {
    base: [
      { id: 'silk-tee', name: 'Silk crew tee',           styles: ['minimalist','parisienne','avantgarde'],              warmth: 1, colors:['ivory','black','navy'], pattern:'plain' },
      { id: 'merino-tank', name: 'Merino tank',          styles: ['minimalist','utility'],                               warmth: 1, colors:['black','grey','olive'], pattern:'plain' },
      { id: 'cotton-tee', name: 'Oversized cotton tee',  styles: ['minimalist','kawaii','utility','avantgarde'],         warmth: 1, colors:['white','cream','grey'], pattern:'plain' },
      { id: 'stripe-tee', name: 'Breton stripe tee',     styles: ['parisienne','minimalist','kawaii'],                   warmth: 1, colors:['navy','ivory','red'], pattern:'stripe' },
      { id: 'ribbed-ls', name: 'Ribbed long sleeve',     styles: ['minimalist','parisienne'],                            warmth: 2, colors:['bone','chocolate','black'], pattern:'plain' },
      { id: 'thermal-ls', name: 'Thermal base layer',    styles: ['utility','minimalist','avantgarde'],                  warmth: 3, colors:['black','charcoal'], pattern:'plain' },
      { id: 'lace-cami', name: 'Silk lace cami',         styles: ['parisienne','kawaii'],                                warmth: 1, colors:['blush','black','ivory'], pattern:'plain' },
      { id: 'print-blouse', name: 'Printed silk blouse',  styles: ['parisienne','avantgarde','kawaii'],                   warmth: 1, colors:['ivory','blush','navy'], pattern:'floral' },
    ],
    mid: [
      { id: 'button-ox', name: 'Oxford button-down',     styles: ['minimalist','parisienne','utility'],                  warmth: 2, colors:['white','sky','cream'], pattern:'plain' },
      { id: 'check-shirt', name: 'Gingham check shirt',  styles: ['parisienne','kawaii','utility'],                      warmth: 2, colors:['sky','rose','cream'], pattern:'check' },
      { id: 'wool-knit', name: 'Fine-gauge wool knit',   styles: ['minimalist','parisienne'],                            warmth: 3, colors:['camel','charcoal','bone'], pattern:'plain' },
      { id: 'cashmere-ck', name: 'Cashmere crewneck',    styles: ['minimalist','parisienne'],                            warmth: 3, colors:['navy','camel','ivory'], pattern:'plain' },
      { id: 'cardigan', name: 'Boxy cardigan',           styles: ['kawaii','parisienne'],                                warmth: 3, colors:['butter','rose','ecru'], pattern:'plain' },
      { id: 'fair-isle', name: 'Fair Isle knit',          styles: ['kawaii','parisienne','utility'],                      warmth: 4, colors:['cream','navy','rust'], pattern:'geo' },
      { id: 'denim-shirt','name':'Raw denim overshirt',  styles: ['utility','minimalist'],                               warmth: 2, colors:['indigo','washed'], pattern:'plain' },
      { id: 'sweatshirt', name: 'Heavy cotton sweatshirt',styles: ['kawaii','utility'],                                  warmth: 2, colors:['grey-marl','cream'], pattern:'plain' },
      { id: 'draped-shirt','name':'Draped asymmetric shirt',styles: ['avantgarde','minimalist'],                         warmth: 2, colors:['black','stone'], pattern:'plain' },
    ],
    outer: [
      { id: 'trench', name: 'Cotton trench coat',        styles: ['parisienne','minimalist'],                            warmth: 3, colors:['khaki','stone','black'], pattern:'plain' },
      { id: 'wool-coat', name: 'Double-breasted wool coat',styles:['parisienne','minimalist','avantgarde'],              warmth: 5, colors:['camel','charcoal','navy'], pattern:'plain' },
      { id: 'puffer', name: 'Cropped down puffer',       styles: ['utility','kawaii','minimalist'],                      warmth: 5, colors:['black','silver','cream'], pattern:'plain' },
      { id: 'leather', name: 'Leather car coat',         styles: ['avantgarde','minimalist'],                            warmth: 4, colors:['black','oxblood'], pattern:'plain' },
      { id: 'shell', name: 'Technical shell',            styles: ['utility','avantgarde'],                               warmth: 2, colors:['slate','black','olive'], pattern:'plain' },
      { id: 'blazer', name: 'Unstructured blazer',       styles: ['minimalist','parisienne','utility'],                  warmth: 2, colors:['charcoal','ecru','black'], pattern:'check' },
      { id: 'cocoon', name: 'Cocoon wool cape',          styles: ['avantgarde','parisienne'],                            warmth: 4, colors:['black','camel'], pattern:'plain' },
    ],
    bottom: [
      { id: 'wool-trouser', name: 'Wool wide trouser',   styles: ['minimalist','parisienne','avantgarde'],               warmth: 3, colors:['charcoal','camel','black'], pattern:'plain' },
      { id: 'straight-jean','name':'Straight-leg jean',  styles: ['minimalist','parisienne','utility','kawaii'],          warmth: 2, colors:['indigo','ecru','black'], pattern:'plain' },
      { id: 'pleated-skirt','name':'Pleated midi skirt', styles: ['kawaii','parisienne','minimalist'],                   warmth: 1, colors:['black','butter','navy'], pattern:'plain' },
      { id: 'mini-skirt', name: 'A-line mini skirt',     styles: ['kawaii','parisienne','avantgarde'],                   warmth: 1, colors:['black','plum','ivory'], pattern:'plain' },
      { id: 'wrap-skirt', name: 'Linen wrap skirt',      styles: ['minimalist','parisienne'],                            warmth: 1, colors:['ecru','olive','stone'], pattern:'plain' },
      { id: 'dot-skirt', name: 'Polka-dot midi skirt',   styles: ['parisienne','kawaii'],                                warmth: 1, colors:['navy','black','cream'], pattern:'dot' },
      { id: 'print-trouser','name':'Printed wide trouser',styles:['avantgarde','parisienne'],                            warmth: 2, colors:['navy','rust','emerald'], pattern:'geo' },
      { id: 'cargo', name: 'Utility cargo',              styles: ['utility','avantgarde'],                               warmth: 2, colors:['olive','stone','black'], pattern:'plain' },
      { id: 'tailored-short','name':'Tailored long short',styles:['minimalist','parisienne'],                            warmth: 1, colors:['ecru','black'], pattern:'plain' },
    ],
    dress: [
      { id: 'wrap-dress', name: 'Jersey wrap dress',     styles: ['parisienne','minimalist'],                            warmth: 1, colors:['black','navy','wine'], pattern:'plain' },
      { id: 'shirt-dress', name: 'Cotton shirt dress',   styles: ['minimalist','parisienne','utility'],                  warmth: 2, colors:['white','khaki','sky'], pattern:'plain' },
      { id: 'slip-dress', name: 'Silk slip dress',       styles: ['parisienne','avantgarde','minimalist'],               warmth: 1, colors:['champagne','black','blush'], pattern:'plain' },
      { id: 'floral-mini', name: 'Floral mini dress',    styles: ['kawaii','parisienne'],                                warmth: 1, colors:['rose','sky','cream'], pattern:'floral' },
      { id: 'floral-midi', name: 'Floral midi dress',    styles: ['parisienne','kawaii','minimalist'],                   warmth: 1, colors:['navy','ivory','blush'], pattern:'floral' },
      { id: 'maxi-dress', name: 'Tiered maxi dress',     styles: ['parisienne','avantgarde'],                            warmth: 1, colors:['terracotta','ivory','olive'], pattern:'plain' },
      { id: 'knit-dress', name: 'Rib knit midi dress',   styles: ['minimalist','parisienne'],                            warmth: 3, colors:['camel','charcoal','cream'], pattern:'plain' },
      { id: 'stripe-dress','name':'Stripe shirt dress',  styles: ['parisienne','kawaii','minimalist'],                   warmth: 2, colors:['navy','sky','cream'], pattern:'stripe' },
    ],
    shoes: [
      { id: 'loafer', name: 'Leather loafer',            styles: ['minimalist','parisienne','utility'],                  warmth: 2 },
      { id: 'derby', name: 'Derby shoe',                 styles: ['minimalist','avantgarde','utility'],                  warmth: 2 },
      { id: 'sneaker', name: 'Low leather sneaker',      styles: ['minimalist','kawaii','utility'],                      warmth: 2 },
      { id: 'mary', name: 'Mary Jane flat',              styles: ['kawaii','parisienne'],                                warmth: 1 },
      { id: 'boot', name: 'Ankle leather boot',          styles: ['minimalist','avantgarde','parisienne'],               warmth: 3 },
      { id: 'chelsea', name: 'Rubber Chelsea boot',      styles: ['utility','avantgarde'],                               warmth: 3 },
    ],
    accessory: [
      { id: 'scarf-silk', name: 'Silk neck scarf',       styles: ['parisienne','minimalist'],                            warmth: 1 },
      { id: 'scarf-wool', name: 'Oversized wool scarf',  styles: ['parisienne','minimalist','avantgarde'],               warmth: 3 },
      { id: 'beret', name: 'Wool beret',                 styles: ['parisienne'],                                         warmth: 2 },
      { id: 'cap', name: 'Wool watch cap',               styles: ['utility','avantgarde'],                               warmth: 2 },
      { id: 'tote', name: 'Structured leather tote',     styles: ['minimalist','parisienne','utility'] },
      { id: 'umbrella', name: 'Slim travel umbrella',    styles: ['minimalist','utility','parisienne'] },
      { id: 'sunnies', name: 'Rectangular sunglasses',   styles: ['minimalist','avantgarde','parisienne'] },
    ],
  };

  const STYLE_PROFILES = ['minimalist','kawaii','parisienne','utility','avantgarde'];

  const COLOR_SCHEMES = {
    neutrals:  ['ivory','bone','ecru','cream','camel','charcoal','black','stone','khaki','navy'],
    earth:     ['chocolate','olive','rust','terracotta','camel','ecru','oxblood','moss'],
    jewel:     ['navy','emerald','oxblood','plum','mustard','ivory','black'],
    monochrome:['black','charcoal','grey','silver','bone','ivory','white'],
  };

  function inScheme(c, scheme) {
    const allowed = COLOR_SCHEMES[scheme] || COLOR_SCHEMES.neutrals;
    return allowed.includes(c);
  }

  // For a given daily avg temp + rain + style + mood + scheme, produce a 3-layer outfit.
  // mood: 0 = full functional/comfort, 1 = full editorial/high-fashion
  function buildOutfit(opts) {
    const { tempAvg, rain, style = 'minimalist', mood = 0.5, scheme = 'neutrals', variant = 0, context = 'sightseeing' } = opts;

    const warmthTarget =
      tempAvg >= 26 ? 1 :
      tempAvg >= 20 ? 2 :
      tempAvg >= 14 ? 4 :
      tempAvg >=  8 ? 6 :
      tempAvg >=  2 ? 8 : 10;

    const editorial = mood > 0.55;
    const functional = mood < 0.45;

    // Filter by style + pick a color inside scheme
    const pool = (arr) => arr.filter(g => g.styles ? g.styles.includes(style) : true);
    const pick = (arr, idx) => {
      const filtered = pool(arr);
      if (!filtered.length) return arr[idx % arr.length];
      return filtered[idx % filtered.length];
    };
    const pickColor = (g) => {
      if (!g || !g.colors) return null;
      const found = g.colors.find(c => inScheme(c, scheme));
      return found || g.colors[0];
    };

    // Pick pieces — dress replaces base+bottom when warm & editorial
    const useDress = warmthTarget <= 3 && !functional && (variant % 3 === 0) && pool(WARDROBE.dress).length > 0;
    let dress = null;
    let base = null, bottom = null;

    if (useDress) {
      dress = pick(WARDROBE.dress, variant);
    } else {
      base = pick(WARDROBE.base, variant);
      bottom = pick(WARDROBE.bottom, variant);
    }

    let mid = null;
    if (warmthTarget >= 3) mid = pick(WARDROBE.mid, variant + 1);
    let outer = null;
    if (warmthTarget >= 5 || rain > 0.4) outer = pick(WARDROBE.outer, variant + 2);
    let shoe = pick(WARDROBE.shoes, variant + (context === 'walking' ? 2 : 0));
    if (context === 'walking' && shoe.id !== 'sneaker' && shoe.id !== 'chelsea' && shoe.id !== 'boot') {
      shoe = WARDROBE.shoes.find(s => s.id === 'sneaker') || shoe;
    }
    if (context === 'office' && editorial) {
      shoe = WARDROBE.shoes.find(s => s.id === 'loafer') || shoe;
    }
    // Accessories
    const accessories = [];
    if (warmthTarget >= 6) accessories.push(WARDROBE.accessory.find(a => a.id === 'scarf-wool'));
    else if (editorial) accessories.push(WARDROBE.accessory.find(a => a.id === 'scarf-silk'));
    if (style === 'parisienne' && warmthTarget >= 4) accessories.push(WARDROBE.accessory.find(a => a.id === 'beret'));
    if (style === 'utility' && warmthTarget >= 6) accessories.push(WARDROBE.accessory.find(a => a.id === 'cap'));
    if (rain > 0.4) accessories.push(WARDROBE.accessory.find(a => a.id === 'umbrella'));
    if (tempAvg >= 18) accessories.push(WARDROBE.accessory.find(a => a.id === 'sunnies'));
    if (context === 'office' || editorial) accessories.push(WARDROBE.accessory.find(a => a.id === 'tote'));

    const layers = [];
    if (dress) {
      layers.push({ layer: 'Dress', item: dress, color: pickColor(dress), pattern: dress.pattern || 'plain' });
    } else {
      layers.push({ layer: 'Base',  item: base,   color: pickColor(base),   pattern: base ? base.pattern || 'plain' : 'plain' });
    }
    if (mid)   layers.push({ layer: 'Mid',   item: mid,    color: pickColor(mid),    pattern: mid.pattern || 'plain' });
    if (outer) layers.push({ layer: 'Outer', item: outer,  color: pickColor(outer),  pattern: outer.pattern || 'plain' });
    if (!dress) {
      layers.push({ layer: 'Bottom',item: bottom, color: pickColor(bottom), pattern: bottom ? bottom.pattern || 'plain' : 'plain' });
    }
    layers.push({ layer: 'Shoes', item: shoe,   color: null });

    const accText = accessories.filter(Boolean).map(a => a.name);

    // Palette: for the duotone placeholder
    const paletteByStyle = {
      minimalist:  ['#1E1E1C','#E9E3D5'],
      parisienne:  ['#1A120A','#E6D6BD'],
      kawaii:      ['#2A1C24','#F1D9DC'],
      utility:     ['#16181A','#B9BCA8'],
      avantgarde:  ['#0A0A0A','#7A726A'],
    };
    // Nudge palette by scheme
    const schemePalette = {
      earth:      ['#2B1A0F','#C08057'],
      jewel:      ['#0F1C2B','#6E1F2F'],
      monochrome: ['#0B0B0B','#C4BFB4'],
      neutrals:   paletteByStyle[style] || paletteByStyle.minimalist,
    };
    const palette = schemePalette[scheme] || paletteByStyle[style];

    // Hover "Stylist Note"
    const descriptors = {
      minimalist: 'clean lines, one hero piece, quiet palette',
      parisienne: 'effortless tailoring, one romantic texture, loafers over sneakers',
      kawaii: 'soft silhouettes, layered sweetness, a sugar-toned accent',
      utility: 'technical fabrics, exposed hardware, a working-dog posture',
      avantgarde: 'architectural drape, asymmetry as subject, volume over body',
    };
    const contextNote = {
      office: 'sharpens for meetings without going corporate',
      walking: 'built for 20,000 steps — nothing pinches, nothing slips',
      sightseeing: 'reads well in photos and in temple shoe-rooms both',
    }[context];
    const weatherNote =
      rain > 0.5 ? 'rain-forward: sealed seams outside, dry core inside' :
      tempAvg < 6 ? 'thermal math: three layers get you from lobby to walk to cafe' :
      tempAvg > 24 ? 'breathable one-and-done: the base is the whole look' :
      'transit-aware: peel the mid layer on a warm subway, re-add it outside';
    const heroColor = layers.find(l => l.color && l.color !== 'black' && l.color !== 'white');
    const colorNote = heroColor
      ? `${heroColor.color.charAt(0).toUpperCase() + heroColor.color.slice(1)} on ${palette[1]} reads as a deliberate choice rather than an accident.`
      : 'A monochrome edit — depth comes from texture, not color.';
    const stylistNote = `${descriptors[style] || ''}. ${weatherNote}. ${contextNote}. ${colorNote}`;

    const name = outfitName({ style, mood, context, tempAvg, variant });

    return {
      name, style, context, mood, scheme,
      layers, accessories: accText,
      palette, stylistNote,
      warmthTarget,
    };
  }

  function outfitName({ style, mood, context, tempAvg, variant }) {
    const editorial = mood > 0.55;
    const titles = {
      minimalist: ['The Quiet Hour','Unpunctuated','Paper and Graphite','Low Volume'],
      parisienne: ['Rive Gauche','Sunday at Flore','The Boulevardière','After Service'],
      kawaii:     ['Cloud Hours','Sugar Grid','Soft Power','Petal Sequence'],
      utility:    ['Transit Piece','Working Chapter','Field Note','Commuter Draft'],
      avantgarde: ['Silent Architecture','Second Draft','Reading Shadow','Obsidian Hour'],
    };
    const pool = titles[style] || titles.minimalist;
    const base = pool[variant % pool.length];
    if (editorial && context === 'office') return `${base} — Office`;
    if (context === 'walking') return `${base} — on Foot`;
    return base;
  }

  /* ------------------------------------------------------------------ */
  /*  Trip → 3 outfits per stop                                          */
  /* ------------------------------------------------------------------ */

  function planStop(stop, controls) {
    const city = CITIES[stop.cityId];
    if (!city) return null;
    const summary = summarizeTrip(stop.cityId, stop.startDate, stop.days);
    const contexts = stop.contexts && stop.contexts.length ? stop.contexts : ['sightseeing','walking','office'];
    const outfits = [0, 1, 2].map((i) => buildOutfit({
      tempAvg: summary.avgTemp,
      rain: summary.avgPrecip,
      style: controls.style,
      mood: controls.mood,
      scheme: controls.scheme,
      variant: i,
      context: contexts[i % contexts.length],
    }));
    const etiquette = ETIQUETTE[city.countryCode] || [];
    return { stop, city, summary, outfits, etiquette };
  }

  function planTrip(route, controls) {
    return route.map(s => planStop(s, controls)).filter(Boolean);
  }

  /* ------------------------------------------------------------------ */
  /*  Etiquette cross-check — inline badges                              */
  /* ------------------------------------------------------------------ */

  function etiquetteFlagsForOutfit(outfit, etiquetteList) {
    const flags = [];
    const hasShoulderCoverage = outfit.layers.some(l => ['Mid','Outer'].includes(l.layer));
    const hasLowNeckline = outfit.layers.some(l => l.item && (l.item.id === 'lace-cami'));
    const hasPresentableSocks = true; // we always assume socks; show as reminder
    etiquetteList.forEach(e => {
      if (e.id.endsWith('-shoulders') && !hasShoulderCoverage) {
        flags.push({ ...e, status: 'attention', reason: 'This outfit reads shoulders-bare. Add a mid or outer layer for sacred sites.' });
      }
      if (e.id === 'kr-decolletage' && hasLowNeckline) {
        flags.push({ ...e, status: 'attention', reason: 'Silk cami sits low — consider a scarf or a crew underneath.' });
      }
      if (e.id === 'jp-socks') {
        flags.push({ ...e, status: 'reminder', reason: 'Shoes come off often. Make sure the pair you pack is the pair you\u2019d show.' });
      }
    });
    return flags;
  }

  /* ------------------------------------------------------------------ */
  /*  Packing list — union across the trip                               */
  /* ------------------------------------------------------------------ */

  function packingList(trip) {
    const items = new Map(); // id -> { name, count, categories }
    trip.forEach(stop => {
      stop.outfits.forEach(o => {
        o.layers.forEach(l => {
          if (!l.item) return;
          const key = l.item.id;
          const prev = items.get(key) || { id: key, name: l.item.name, cities: new Set(), layer: l.layer };
          prev.cities.add(stop.city.name);
          items.set(key, prev);
        });
        o.accessories.forEach(name => {
          const key = 'acc:' + name;
          const prev = items.get(key) || { id: key, name, cities: new Set(), layer: 'Accessory' };
          prev.cities.add(stop.city.name);
          items.set(key, prev);
        });
      });
    });
    return [...items.values()].map(x => ({ ...x, cities: [...x.cities] }));
  }

  /* ------------------------------------------------------------------ */
  /*  Route geometry for the map                                         */
  /* ------------------------------------------------------------------ */

  function projectLonLat(lon, lat, bounds, w, h, pad = 0.08) {
    const pw = w * (1 - 2 * pad), ph = h * (1 - 2 * pad);
    const x = w * pad + ((lon - bounds.minLon) / (bounds.maxLon - bounds.minLon)) * pw;
    const y = h * pad + (1 - (lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * ph;
    return { x, y };
  }
  function routeBounds(cities, padDeg = 4) {
    if (!cities.length) return { minLon: -180, maxLon: 180, minLat: -85, maxLat: 85 };
    let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
    cities.forEach(c => {
      if (c.lon < minLon) minLon = c.lon;
      if (c.lon > maxLon) maxLon = c.lon;
      if (c.lat < minLat) minLat = c.lat;
      if (c.lat > maxLat) maxLat = c.lat;
    });
    // Pad
    const spanLon = Math.max(1, maxLon - minLon);
    const spanLat = Math.max(1, maxLat - minLat);
    minLon -= spanLon * 0.15 + padDeg;
    maxLon += spanLon * 0.15 + padDeg;
    minLat -= spanLat * 0.2 + padDeg;
    maxLat += spanLat * 0.2 + padDeg;
    return { minLon, maxLon, minLat, maxLat };
  }

  /* ------------------------------------------------------------------ */
  /*  Utilities                                                          */
  /* ------------------------------------------------------------------ */

  function tempColor(t) {
    // Blue (cold) → amber → red (hot). Returns oklch string.
    // Map -10..+36 °C
    const x = Math.max(0, Math.min(1, (t + 10) / 46));
    // hue: 240 (cold blue) → 30 (amber) → 15 (red)
    const hue = 240 - x * 225;
    const light = 0.58 + (x < 0.5 ? 0 : (x - 0.5) * 0.06);
    const chroma = 0.08 + x * 0.1;
    return `oklch(${light.toFixed(3)} ${chroma.toFixed(3)} ${hue.toFixed(1)})`;
  }

  function cToF(c) { return c * 9 / 5 + 32; }
  function displayTemp(c, unit) {
    if (unit === 'imperial') return `${Math.round(cToF(c))}°F`;
    return `${Math.round(c)}°C`;
  }

  /* ------------------------------------------------------------------ */
  /*  Retailer deep-link search URLs                                      */
  /*  Replace buildSearchURL() per retailer with affiliate builders       */
  /*  when ready (Awin, Rakuten, Impact etc.) — the rest of the app       */
  /*  won't change.                                                       */
  /* ------------------------------------------------------------------ */

  const RETAILERS = [
    { id: 'zalando', label: 'Zalando', base: 'https://www.zalando.de/katalog/?q=' },
    { id: 'asos',    label: 'ASOS',    base: 'https://www.asos.com/search/?q=' },
    { id: 'uniqlo',  label: 'Uniqlo',  base: 'https://www.uniqlo.com/de/de/search?q=' },
  ];

  function buildSearchURL(retailerId, itemName) {
    const r = RETAILERS.find(x => x.id === retailerId);
    if (!r) return '#';
    return r.base + encodeURIComponent(itemName);
  }

  function getShopLinks(item) {
    if (!item || !item.name) return [];
    return RETAILERS.map(r => ({
      retailer: r.id,
      label: r.label,
      url: buildSearchURL(r.id, item.name),
    }));
  }

  /* ------------------------------------------------------------------ */
  window.SC = {
    CITIES, ETIQUETTE, WARDROBE, STYLE_PROFILES, COLOR_SCHEMES,
    forecast, summarizeTrip,
    buildOutfit, planStop, planTrip,
    etiquetteFlagsForOutfit, packingList,
    projectLonLat, routeBounds,
    tempColor, cToF, displayTemp,
    RETAILERS, buildSearchURL, getShopLinks,
  };
})();
