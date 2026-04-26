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

  /* ------------------------------------------------------------------ */
  /*  Live weather — Open-Meteo Forecast API cache layer                  */
  /* ------------------------------------------------------------------ */

  const _weatherCache = new Map(); // cityId → { daily: { 'YYYY-MM-DD': {high,low,precipProb,wind} }, fetchedAt }
  const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

  async function fetchLiveWeather(cityId) {
    const city = CITIES[cityId];
    if (!city || city.lat == null || city.lon == null) return;
    const existing = _weatherCache.get(cityId);
    if (existing && Date.now() - existing.fetchedAt < CACHE_TTL) return;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max` +
      `&timezone=auto&forecast_days=16`;
    const res = await fetch(url);
    if (!res.ok) return;
    const json = await res.json();
    const daily = {};
    const times = json.daily && json.daily.time;
    if (!times) return;
    for (let i = 0; i < times.length; i++) {
      daily[times[i]] = {
        high: json.daily.temperature_2m_max[i],
        low:  json.daily.temperature_2m_min[i],
        precipProb: (json.daily.precipitation_probability_max[i] || 0) / 100,
        wind: json.daily.wind_speed_10m_max[i] || 10,
      };
    }
    _weatherCache.set(cityId, { daily, fetchedAt: Date.now() });
  }

  async function prefetchWeather(route) {
    if (!route || !route.length) return;
    const ids = [...new Set(route.map(s => s.cityId))];
    await Promise.all(ids.map(id => fetchLiveWeather(id).catch(() => {})));
  }

  function forecast(cityId, date) {
    const city = CITIES[cityId];
    const d = date instanceof Date ? date : new Date(date);
    if (!city) {
      // Return safe fallback so callers never crash on null
      const dateStr = isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
      return { date: dateStr, city: cityId, temp: 18, tempHigh: 22, tempLow: 14, precip: 0.2, wind: 8, source: 'fallback', confidence: 0 };
    }
    const dateStr = d.toISOString().slice(0, 10);
    const month = d.getMonth();

    // Try live cache first
    const cached = _weatherCache.get(cityId);
    const live = cached && cached.daily && cached.daily[dateStr];

    let tempHigh, tempLow, temp, precip, wind, source, confidence;

    if (live) {
      tempHigh = +live.high.toFixed(1);
      tempLow  = +live.low.toFixed(1);
      temp     = +(tempHigh * 0.65 + tempLow * 0.35).toFixed(1);
      precip   = live.precipProb;
      wind     = +live.wind.toFixed(1);
      source   = 'live-forecast';
      confidence = 0.92;
    } else {
      // Fallback: climate normals + seeded jitter
      const dayOfMonth = d.getDate();
      const high = city.highs[month];
      const low = city.lows[month];
      const baseTemp = (high * 0.65 + low * 0.35);
      const baseRain = city.rainProb[month];
      const seed = hashSeed(`${cityId}-${d.getFullYear()}-${month}-${dayOfMonth}`);
      const rand = seededRandom(seed);
      const tempJitter = (rand() - 0.5) * 4;
      const rainJitter = (rand() - 0.5) * 0.2;
      tempHigh = +(high + tempJitter * 0.7).toFixed(1);
      tempLow  = +(low + tempJitter * 0.4).toFixed(1);
      temp     = +(baseTemp + tempJitter).toFixed(1);
      precip   = Math.max(0, Math.min(1, baseRain + rainJitter));
      wind     = +(5 + rand() * 18).toFixed(1);
      source   = 'climate-normal';
      confidence = 0.62;
    }

    return {
      date: dateStr,
      city: cityId,
      temp, tempHigh, tempLow,
      precip, wind,
      source, confidence,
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
    const liveDays = out.filter(f => f.source === 'live-forecast').length;
    const tripSource = liveDays === out.length ? 'live-forecast' : liveDays > 0 ? 'mixed' : 'climate-normal';
    return {
      city: cityId, days, daily: out,
      avgTemp: +avgTemp.toFixed(1),
      avgHigh: +avgHigh.toFixed(1),
      avgLow: +avgLow.toFixed(1),
      avgPrecip: +avgPrecip.toFixed(2),
      anyRain,
      source: tripSource,
    };
  }

  /* ------------------------------------------------------------------ */
  /*  Generative wardrobe engine                                         */
  /*  Archetypes × Fabrics × Cuts × Patterns × Colors, combined at      */
  /*  runtime via weighted style profiles for thousands of combos.       */
  /* ------------------------------------------------------------------ */

  /* ---- Archetypes: garment shapes per layer ---- */
  const ARCHETYPES = [
    // base
    { id:'tee',       layer:'base',  label:'tee',           baseWarmth:1, formality:0.2, compatFabrics:['silk','cotton','linen','jersey','merino'], compatCuts:['fitted','relaxed','oversized','cropped','boxy'] },
    { id:'tank',      layer:'base',  label:'tank',          baseWarmth:0, formality:0.1, compatFabrics:['silk','cotton','linen','jersey','merino'], compatCuts:['fitted','relaxed','cropped'] },
    { id:'blouse',    layer:'base',  label:'blouse',        baseWarmth:1, formality:0.6, compatFabrics:['silk','cotton','chiffon','satin','poplin'], compatCuts:['fitted','relaxed','draped','tailored'] },
    { id:'cami',      layer:'base',  label:'cami',          baseWarmth:0, formality:0.3, compatFabrics:['silk','satin','jersey'], compatCuts:['fitted','relaxed'] },
    { id:'henley',    layer:'base',  label:'henley',        baseWarmth:2, formality:0.3, compatFabrics:['cotton','jersey','merino','wool'], compatCuts:['fitted','relaxed'] },
    { id:'polo',      layer:'base',  label:'polo',          baseWarmth:1, formality:0.4, compatFabrics:['cotton','jersey','merino'], compatCuts:['fitted','relaxed','slim'] },
    { id:'bodysuit',  layer:'base',  label:'bodysuit',      baseWarmth:1, formality:0.3, compatFabrics:['jersey','cotton','silk'], compatCuts:['fitted','slim'] },
    { id:'crop-top',  layer:'base',  label:'crop top',      baseWarmth:0, formality:0.1, compatFabrics:['cotton','jersey','linen'], compatCuts:['fitted','relaxed','cropped','boxy'] },
    { id:'long-sleeve',layer:'base', label:'long sleeve',   baseWarmth:2, formality:0.3, compatFabrics:['cotton','jersey','merino','silk','wool'], compatCuts:['fitted','relaxed','slim'] },
    { id:'turtleneck-base',layer:'base',label:'turtleneck', baseWarmth:3, formality:0.5, compatFabrics:['merino','wool','cashmere','jersey','cotton'], compatCuts:['fitted','slim'] },
    // mid
    { id:'button-shirt',layer:'mid', label:'button-down',   baseWarmth:2, formality:0.6, compatFabrics:['cotton','poplin','linen','denim','flannel'], compatCuts:['fitted','relaxed','tailored','oversized'] },
    { id:'knit-sweater',layer:'mid', label:'knit',          baseWarmth:3, formality:0.4, compatFabrics:['wool','cashmere','merino','cotton'], compatCuts:['fitted','relaxed','oversized','boxy'] },
    { id:'cardigan',  layer:'mid',   label:'cardigan',      baseWarmth:3, formality:0.4, compatFabrics:['wool','cashmere','merino','cotton'], compatCuts:['relaxed','oversized','boxy','cropped'] },
    { id:'overshirt', layer:'mid',   label:'overshirt',     baseWarmth:2, formality:0.3, compatFabrics:['denim','cotton','flannel','corduroy','wool'], compatCuts:['relaxed','oversized','boxy'] },
    { id:'sweatshirt',layer:'mid',   label:'sweatshirt',    baseWarmth:2, formality:0.1, compatFabrics:['cotton','fleece','jersey'], compatCuts:['relaxed','oversized','boxy','cropped'] },
    { id:'vest',      layer:'mid',   label:'vest',          baseWarmth:2, formality:0.5, compatFabrics:['wool','cotton','tweed','denim'], compatCuts:['fitted','tailored','relaxed'] },
    { id:'turtleneck',layer:'mid',   label:'turtleneck',    baseWarmth:3, formality:0.5, compatFabrics:['wool','cashmere','merino'], compatCuts:['fitted','slim','relaxed'] },
    { id:'hoodie',    layer:'mid',   label:'hoodie',        baseWarmth:2, formality:0.0, compatFabrics:['cotton','fleece','jersey'], compatCuts:['relaxed','oversized','boxy'] },
    { id:'pullover',  layer:'mid',   label:'pullover',      baseWarmth:3, formality:0.4, compatFabrics:['wool','cashmere','merino','cotton'], compatCuts:['fitted','relaxed','oversized'] },
    // outer
    { id:'trench',    layer:'outer', label:'trench coat',   baseWarmth:3, formality:0.7, compatFabrics:['cotton','nylon','wool'], compatCuts:['tailored','relaxed'] },
    { id:'wool-coat', layer:'outer', label:'wool coat',     baseWarmth:5, formality:0.8, compatFabrics:['wool','cashmere','tweed'], compatCuts:['tailored','oversized','structured'] },
    { id:'puffer',    layer:'outer', label:'puffer',        baseWarmth:5, formality:0.2, compatFabrics:['nylon','cotton','fleece'], compatCuts:['cropped','oversized','relaxed'] },
    { id:'leather-jacket',layer:'outer',label:'leather jacket',baseWarmth:4,formality:0.5,compatFabrics:['leather'], compatCuts:['fitted','relaxed'] },
    { id:'blazer',    layer:'outer', label:'blazer',        baseWarmth:2, formality:0.8, compatFabrics:['wool','cotton','linen','tweed','velvet','corduroy'], compatCuts:['tailored','relaxed','oversized','structured'] },
    { id:'cape',      layer:'outer', label:'cape',          baseWarmth:4, formality:0.6, compatFabrics:['wool','cashmere','tweed'], compatCuts:['draped','oversized'] },
    { id:'rain-shell',layer:'outer', label:'rain shell',    baseWarmth:2, formality:0.1, compatFabrics:['nylon','gore-tex'], compatCuts:['relaxed','fitted'] },
    { id:'bomber',    layer:'outer', label:'bomber',        baseWarmth:3, formality:0.2, compatFabrics:['nylon','leather','cotton','satin'], compatCuts:['fitted','relaxed','cropped'] },
    { id:'duster',    layer:'outer', label:'duster',        baseWarmth:2, formality:0.5, compatFabrics:['linen','cotton','silk'], compatCuts:['relaxed','draped','oversized'] },
    { id:'parka',     layer:'outer', label:'parka',         baseWarmth:5, formality:0.1, compatFabrics:['nylon','gore-tex','cotton'], compatCuts:['relaxed','oversized'] },
    { id:'shacket',   layer:'outer', label:'shacket',       baseWarmth:3, formality:0.3, compatFabrics:['wool','flannel','corduroy','denim','cotton'], compatCuts:['relaxed','oversized','boxy'] },
    // bottom
    { id:'trouser',   layer:'bottom',label:'trouser',       baseWarmth:2, formality:0.6, compatFabrics:['wool','cotton','linen','corduroy','tweed'], compatCuts:['tailored','wide','slim','relaxed'] },
    { id:'jean',      layer:'bottom',label:'jean',          baseWarmth:2, formality:0.3, compatFabrics:['denim'], compatCuts:['slim','wide','relaxed','fitted'] },
    { id:'midi-skirt',layer:'bottom',label:'midi skirt',    baseWarmth:1, formality:0.5, compatFabrics:['silk','wool','cotton','satin','linen','velvet'], compatCuts:['a-line','tailored','draped','relaxed'] },
    { id:'mini-skirt',layer:'bottom',label:'mini skirt',    baseWarmth:0, formality:0.3, compatFabrics:['cotton','denim','wool','leather','corduroy'], compatCuts:['a-line','fitted','relaxed'] },
    { id:'maxi-skirt',layer:'bottom',label:'maxi skirt',    baseWarmth:1, formality:0.4, compatFabrics:['silk','linen','cotton','chiffon','jersey'], compatCuts:['a-line','draped','relaxed'] },
    { id:'short',     layer:'bottom',label:'short',         baseWarmth:0, formality:0.3, compatFabrics:['cotton','linen','denim'], compatCuts:['tailored','relaxed','slim'] },
    { id:'culottes',  layer:'bottom',label:'culottes',      baseWarmth:1, formality:0.5, compatFabrics:['wool','cotton','linen','denim'], compatCuts:['wide','tailored','relaxed'] },
    { id:'cargo-pant',layer:'bottom',label:'cargo pant',    baseWarmth:2, formality:0.1, compatFabrics:['cotton','nylon','denim'], compatCuts:['relaxed','wide','oversized'] },
    { id:'wide-leg',  layer:'bottom',label:'wide-leg pant', baseWarmth:2, formality:0.5, compatFabrics:['wool','linen','cotton','silk','denim'], compatCuts:['wide','tailored','draped'] },
    // dress
    { id:'wrap-dress',  layer:'dress',label:'wrap dress',   baseWarmth:1, formality:0.6, compatFabrics:['jersey','silk','cotton','linen'], compatCuts:['fitted','relaxed','draped'] },
    { id:'shirt-dress', layer:'dress',label:'shirt dress',  baseWarmth:2, formality:0.5, compatFabrics:['cotton','linen','poplin','denim'], compatCuts:['relaxed','tailored','oversized'] },
    { id:'slip-dress',  layer:'dress',label:'slip dress',   baseWarmth:0, formality:0.5, compatFabrics:['silk','satin','jersey'], compatCuts:['fitted','relaxed','draped'] },
    { id:'mini-dress',  layer:'dress',label:'mini dress',   baseWarmth:1, formality:0.3, compatFabrics:['cotton','jersey','linen','velvet','corduroy'], compatCuts:['fitted','a-line','relaxed'] },
    { id:'midi-dress',  layer:'dress',label:'midi dress',   baseWarmth:1, formality:0.5, compatFabrics:['silk','cotton','jersey','wool','linen','chiffon'], compatCuts:['fitted','a-line','relaxed','draped'] },
    { id:'maxi-dress',  layer:'dress',label:'maxi dress',   baseWarmth:1, formality:0.4, compatFabrics:['silk','cotton','linen','chiffon','jersey'], compatCuts:['relaxed','a-line','draped'] },
    { id:'knit-dress',  layer:'dress',label:'knit dress',   baseWarmth:3, formality:0.5, compatFabrics:['wool','cashmere','merino','jersey'], compatCuts:['fitted','relaxed','slim'] },
    { id:'shift-dress', layer:'dress',label:'shift dress',  baseWarmth:1, formality:0.6, compatFabrics:['cotton','wool','linen','tweed'], compatCuts:['structured','tailored','relaxed'] },
    // shoes
    { id:'loafer',      layer:'shoes',label:'loafer',       baseWarmth:2, formality:0.7, compatFabrics:['leather','suede'], compatCuts:[] },
    { id:'derby',       layer:'shoes',label:'derby',        baseWarmth:2, formality:0.7, compatFabrics:['leather','suede'], compatCuts:[] },
    { id:'sneaker',     layer:'shoes',label:'sneaker',      baseWarmth:2, formality:0.1, compatFabrics:['leather','canvas','nylon'], compatCuts:[] },
    { id:'mary-jane',   layer:'shoes',label:'Mary Jane',    baseWarmth:1, formality:0.5, compatFabrics:['leather','velvet','satin'], compatCuts:[] },
    { id:'ankle-boot',  layer:'shoes',label:'ankle boot',   baseWarmth:3, formality:0.5, compatFabrics:['leather','suede'], compatCuts:[] },
    { id:'chelsea-boot',layer:'shoes',label:'Chelsea boot', baseWarmth:3, formality:0.5, compatFabrics:['leather','suede','rubber'], compatCuts:[] },
    { id:'mule',        layer:'shoes',label:'mule',         baseWarmth:1, formality:0.4, compatFabrics:['leather','suede','satin'], compatCuts:[] },
    { id:'sandal',      layer:'shoes',label:'sandal',       baseWarmth:0, formality:0.2, compatFabrics:['leather'], compatCuts:[] },
    { id:'platform',    layer:'shoes',label:'platform',     baseWarmth:2, formality:0.3, compatFabrics:['leather','suede','canvas'], compatCuts:[] },
    { id:'ballet-flat', layer:'shoes',label:'ballet flat',  baseWarmth:1, formality:0.5, compatFabrics:['leather','satin','suede'], compatCuts:[] },
    // accessory
    { id:'silk-scarf',  layer:'accessory',label:'silk scarf',   baseWarmth:1, formality:0.6, compatFabrics:['silk'], compatCuts:[] },
    { id:'wool-scarf',  layer:'accessory',label:'wool scarf',   baseWarmth:3, formality:0.4, compatFabrics:['wool','cashmere'], compatCuts:[] },
    { id:'beret',       layer:'accessory',label:'beret',        baseWarmth:2, formality:0.5, compatFabrics:['wool','felt'], compatCuts:[] },
    { id:'beanie',      layer:'accessory',label:'beanie',       baseWarmth:2, formality:0.1, compatFabrics:['wool','cotton'], compatCuts:[] },
    { id:'tote',        layer:'accessory',label:'leather tote', baseWarmth:0, formality:0.5, compatFabrics:['leather','canvas'], compatCuts:[] },
    { id:'crossbody',   layer:'accessory',label:'crossbody bag',baseWarmth:0, formality:0.4, compatFabrics:['leather','nylon','canvas'], compatCuts:[] },
    { id:'umbrella',    layer:'accessory',label:'travel umbrella',baseWarmth:0,formality:0.3,compatFabrics:[], compatCuts:[] },
    { id:'sunglasses',  layer:'accessory',label:'sunglasses',   baseWarmth:0, formality:0.4, compatFabrics:[], compatCuts:[] },
    { id:'belt',        layer:'accessory',label:'belt',         baseWarmth:0, formality:0.5, compatFabrics:['leather','canvas'], compatCuts:[] },
  ];

  /* ---- Fabrics ---- */
  const FABRICS = {
    silk:      { warmth:1, weight:'light',  formality:0.7, breathable:true,  drape:'fluid' },
    cotton:    { warmth:1, weight:'medium', formality:0.3, breathable:true,  drape:'crisp' },
    linen:     { warmth:0, weight:'light',  formality:0.4, breathable:true,  drape:'crisp' },
    wool:      { warmth:3, weight:'medium', formality:0.6, breathable:false, drape:'structured' },
    cashmere:  { warmth:3, weight:'light',  formality:0.8, breathable:true,  drape:'fluid' },
    merino:    { warmth:3, weight:'light',  formality:0.5, breathable:true,  drape:'fluid' },
    denim:     { warmth:2, weight:'heavy',  formality:0.2, breathable:false, drape:'structured' },
    leather:   { warmth:3, weight:'heavy',  formality:0.5, breathable:false, drape:'structured' },
    jersey:    { warmth:1, weight:'light',  formality:0.2, breathable:true,  drape:'fluid' },
    tweed:     { warmth:3, weight:'heavy',  formality:0.7, breathable:false, drape:'structured' },
    chiffon:   { warmth:0, weight:'light',  formality:0.6, breathable:true,  drape:'fluid' },
    velvet:    { warmth:2, weight:'medium', formality:0.7, breathable:false, drape:'fluid' },
    corduroy:  { warmth:2, weight:'medium', formality:0.4, breathable:false, drape:'structured' },
    satin:     { warmth:1, weight:'light',  formality:0.7, breathable:false, drape:'fluid' },
    fleece:    { warmth:3, weight:'medium', formality:0.0, breathable:true,  drape:'structured' },
    'gore-tex':{ warmth:2, weight:'medium', formality:0.0, breathable:true,  drape:'structured' },
    nylon:     { warmth:1, weight:'light',  formality:0.1, breathable:false, drape:'crisp' },
    poplin:    { warmth:1, weight:'light',  formality:0.6, breathable:true,  drape:'crisp' },
    suede:     { warmth:2, weight:'medium', formality:0.5, breathable:false, drape:'structured' },
    flannel:   { warmth:3, weight:'medium', formality:0.3, breathable:true,  drape:'structured' },
    canvas:    { warmth:1, weight:'heavy',  formality:0.1, breathable:true,  drape:'structured' },
    rubber:    { warmth:2, weight:'heavy',  formality:0.0, breathable:false, drape:'structured' },
    felt:      { warmth:2, weight:'medium', formality:0.4, breathable:false, drape:'structured' },
  };

  /* ---- Cuts ---- */
  const CUTS = {
    fitted:    { formality:0.6, coverage:'standard' },
    relaxed:   { formality:0.3, coverage:'standard' },
    oversized: { formality:0.2, coverage:'generous' },
    'a-line':  { formality:0.5, coverage:'standard' },
    slim:      { formality:0.5, coverage:'minimal' },
    wide:      { formality:0.4, coverage:'generous' },
    cropped:   { formality:0.2, coverage:'minimal' },
    tailored:  { formality:0.8, coverage:'standard' },
    draped:    { formality:0.5, coverage:'generous' },
    structured:{ formality:0.7, coverage:'generous' },
    boxy:      { formality:0.3, coverage:'generous' },
  };

  /* ---- Patterns ---- */
  const PATTERNS = ['plain','stripe','check','dot','floral','geo','houndstooth','plaid','abstract','animal','paisley','colorblock'];

  /* ---- Colors + Schemes ---- */
  const COLORS = {
    ivory:       { hex:'#FFFFF0', schemes:['neutrals','monochrome'] },
    bone:        { hex:'#E3DAC9', schemes:['neutrals','monochrome'] },
    ecru:        { hex:'#C2B280', schemes:['neutrals','earth'] },
    cream:       { hex:'#FFFDD0', schemes:['neutrals','pastels'] },
    camel:       { hex:'#C19A6B', schemes:['neutrals','earth'] },
    charcoal:    { hex:'#36454F', schemes:['neutrals','monochrome'] },
    black:       { hex:'#0A0A0A', schemes:['neutrals','monochrome','jewel','bold'] },
    stone:       { hex:'#928E85', schemes:['neutrals','earth'] },
    khaki:       { hex:'#C3B091', schemes:['neutrals','earth'] },
    navy:        { hex:'#000080', schemes:['neutrals','jewel'] },
    chocolate:   { hex:'#7B3F00', schemes:['earth'] },
    olive:       { hex:'#556B2F', schemes:['earth'] },
    rust:        { hex:'#B7410E', schemes:['earth','bold'] },
    terracotta:  { hex:'#E2725B', schemes:['earth'] },
    oxblood:     { hex:'#4A0000', schemes:['earth','jewel'] },
    moss:        { hex:'#8A9A5B', schemes:['earth'] },
    emerald:     { hex:'#50C878', schemes:['jewel','bold'] },
    plum:        { hex:'#8E4585', schemes:['jewel'] },
    mustard:     { hex:'#FFDB58', schemes:['jewel','bold'] },
    grey:        { hex:'#808080', schemes:['monochrome'] },
    silver:      { hex:'#C0C0C0', schemes:['monochrome'] },
    white:       { hex:'#FAFAFA', schemes:['monochrome','pastels'] },
    blush:       { hex:'#DE5D83', schemes:['pastels'] },
    sky:         { hex:'#87CEEB', schemes:['pastels'] },
    lavender:    { hex:'#B57EDC', schemes:['pastels'] },
    butter:      { hex:'#FFFFE0', schemes:['pastels'] },
    rose:        { hex:'#FF007F', schemes:['pastels','bold'] },
    sage:        { hex:'#BCB88A', schemes:['pastels','earth'] },
    indigo:      { hex:'#4B0082', schemes:['jewel','bold'] },
    wine:        { hex:'#722F37', schemes:['jewel','earth'] },
    cobalt:      { hex:'#0047AB', schemes:['bold','jewel'] },
    scarlet:     { hex:'#FF2400', schemes:['bold'] },
    tangerine:   { hex:'#FF9966', schemes:['bold'] },
    fuchsia:     { hex:'#FF00FF', schemes:['bold'] },
    champagne:   { hex:'#F7E7CE', schemes:['neutrals','pastels'] },
  };

  const COLOR_SCHEMES = {
    neutrals:   Object.keys(COLORS).filter(c => COLORS[c].schemes.includes('neutrals')),
    earth:      Object.keys(COLORS).filter(c => COLORS[c].schemes.includes('earth')),
    jewel:      Object.keys(COLORS).filter(c => COLORS[c].schemes.includes('jewel')),
    monochrome: Object.keys(COLORS).filter(c => COLORS[c].schemes.includes('monochrome')),
    pastels:    Object.keys(COLORS).filter(c => COLORS[c].schemes.includes('pastels')),
    bold:       Object.keys(COLORS).filter(c => COLORS[c].schemes.includes('bold')),
  };

  function inScheme(c, scheme) {
    const allowed = COLOR_SCHEMES[scheme] || COLOR_SCHEMES.neutrals;
    return allowed.includes(c);
  }

  /* ---- 18 Style profiles with weighted preferences ---- */
  const STYLE_DATA = {
    minimalist:    { group:'classic', formalityBias:0.5, layeringBias:0.4, fabrics:['silk','cotton','wool','cashmere','jersey','linen'], cuts:['fitted','tailored','slim','relaxed'], patterns:['plain'], palette:['#1E1E1C','#E9E3D5'], descriptor:'clean lines, one hero piece, quiet palette', names:['The Quiet Hour','Unpunctuated','Paper and Graphite','Low Volume'] },
    parisienne:    { group:'classic', formalityBias:0.6, layeringBias:0.5, fabrics:['silk','cashmere','wool','cotton','poplin','velvet'], cuts:['tailored','fitted','relaxed','draped'], patterns:['plain','stripe'], palette:['#1A120A','#E6D6BD'], descriptor:'effortless tailoring, one romantic texture, loafers over sneakers', names:['Rive Gauche','Sunday at Flore','The Boulevardière','After Service'] },
    preppy:        { group:'classic', formalityBias:0.6, layeringBias:0.5, fabrics:['cotton','poplin','wool','cashmere','tweed','corduroy'], cuts:['tailored','fitted','slim'], patterns:['plain','stripe','check','plaid'], palette:['#132B1A','#D8E0CB'], descriptor:'crisp collars, heritage stripes, loafers without socks', names:['Ivy Standard','The Regatta','Quad Walk','Library Card'] },
    'old-money':   { group:'classic', formalityBias:0.8, layeringBias:0.5, fabrics:['cashmere','silk','wool','tweed','linen','poplin'], cuts:['tailored','structured','fitted'], patterns:['plain','houndstooth','check'], palette:['#14120E','#E8E0CE'], descriptor:'inherited taste, quiet luxury, nothing shouts', names:['Heirloom Edit','The Estate','Afternoon Account','Boardroom Whisper'] },
    scandi:        { group:'classic', formalityBias:0.4, layeringBias:0.5, fabrics:['wool','cotton','linen','merino','cashmere','jersey'], cuts:['relaxed','oversized','boxy','tailored'], patterns:['plain','geo'], palette:['#12131A','#E2E0DA'], descriptor:'hygge geometry, functional warmth, birch-white accents', names:['Fjord Hour','Nordic Quiet','Birch Standard','Harbour Grey'] },
    kawaii:        { group:'expressive', formalityBias:0.3, layeringBias:0.5, fabrics:['cotton','jersey','fleece','velvet','satin'], cuts:['relaxed','oversized','boxy','a-line','cropped'], patterns:['plain','dot','floral','check'], palette:['#2A1C24','#F1D9DC'], descriptor:'soft silhouettes, layered sweetness, a sugar-toned accent', names:['Cloud Hours','Sugar Grid','Soft Power','Petal Sequence'] },
    romantic:      { group:'expressive', formalityBias:0.5, layeringBias:0.4, fabrics:['silk','chiffon','linen','cotton','satin','velvet','lace'], cuts:['draped','fitted','a-line','relaxed'], patterns:['plain','floral','dot','paisley'], palette:['#1C1018','#E8D0D6'], descriptor:'draped femininity, garden prints, one gauzy layer', names:['Petal Archive','The Bower','Pressed Flower','Rose Study'] },
    bohemian:      { group:'expressive', formalityBias:0.2, layeringBias:0.6, fabrics:['linen','cotton','silk','jersey','suede','leather'], cuts:['relaxed','oversized','draped','wide'], patterns:['floral','paisley','geo','abstract','plain'], palette:['#1A150E','#D9C8A6'], descriptor:'layered textures, global prints, lived-in warmth', names:['Caravan Hour','Desert Thread','The Wanderer','Souk Edit'] },
    cottagecore:   { group:'expressive', formalityBias:0.3, layeringBias:0.5, fabrics:['cotton','linen','wool','jersey','flannel'], cuts:['relaxed','a-line','boxy','oversized'], patterns:['floral','check','plaid','plain','dot'], palette:['#181A12','#E4DED0'], descriptor:'meadow palette, hand-finished charm, softly gathered', names:['Hedgerow','The Orchard','Meadow Draft','Linen Morning'] },
    maximalist:    { group:'expressive', formalityBias:0.4, layeringBias:0.6, fabrics:['silk','velvet','satin','cotton','wool','chiffon'], cuts:['oversized','draped','wide','structured'], patterns:['floral','abstract','animal','paisley','colorblock','geo'], palette:['#180A1C','#C89AD4'], descriptor:'more is more — colour-clash, texture-layer, print-on-print', names:['Full Volume','Excess Edit','The Flourish','Riot Hour'] },
    avantgarde:    { group:'edge', formalityBias:0.5, layeringBias:0.6, fabrics:['wool','leather','jersey','cotton','nylon','silk'], cuts:['oversized','draped','structured','boxy'], patterns:['plain','abstract','geo','colorblock'], palette:['#0A0A0A','#7A726A'], descriptor:'architectural drape, asymmetry as subject, volume over body', names:['Silent Architecture','Second Draft','Reading Shadow','Obsidian Hour'] },
    grunge:        { group:'edge', formalityBias:0.1, layeringBias:0.7, fabrics:['denim','flannel','cotton','leather','jersey','corduroy'], cuts:['oversized','relaxed','boxy','wide'], patterns:['plaid','plain','check','stripe'], palette:['#121010','#A09888'], descriptor:'faded layers, frayed edges, thrift-bin gold', names:['Static Channel','Worn Tape','Basement Set','The Frayed'] },
    streetwear:    { group:'edge', formalityBias:0.1, layeringBias:0.6, fabrics:['cotton','nylon','jersey','denim','fleece','leather'], cuts:['oversized','boxy','relaxed','cropped'], patterns:['plain','colorblock','abstract','stripe'], palette:['#0E0E0E','#B8B0A0'], descriptor:'logo discipline, box-fresh sneakers, technical fabric flex', names:['Drop Day','Concrete Grid','The Block','Hype Edit'] },
    'dark-academia':{ group:'edge', formalityBias:0.6, layeringBias:0.6, fabrics:['wool','tweed','corduroy','cotton','cashmere','velvet'], cuts:['tailored','fitted','relaxed','structured'], patterns:['plain','plaid','houndstooth','check'], palette:['#100D08','#B8A88C'], descriptor:'library shadows, leather patches, autumn-permanent', names:['The Stacks','Lecture Hall','Marginal Note','Ink Hour'] },
    'art-deco':    { group:'edge', formalityBias:0.7, layeringBias:0.4, fabrics:['silk','satin','velvet','wool','cashmere'], cuts:['tailored','fitted','structured','draped'], patterns:['geo','plain','abstract','stripe'], palette:['#0C0A10','#C8B890'], descriptor:'geometric glamour, metallic thread, evening-forward', names:['Gilded Hour','The Deco','Chrysler Draft','Jazz Standard'] },
    utility:       { group:'functional', formalityBias:0.2, layeringBias:0.7, fabrics:['cotton','nylon','denim','canvas','gore-tex','flannel'], cuts:['relaxed','boxy','oversized','fitted'], patterns:['plain','check'], palette:['#16181A','#B9BCA8'], descriptor:'technical fabrics, exposed hardware, a working-dog posture', names:['Transit Piece','Working Chapter','Field Note','Commuter Draft'] },
    athleisure:    { group:'functional', formalityBias:0.1, layeringBias:0.4, fabrics:['jersey','nylon','cotton','fleece','merino'], cuts:['fitted','slim','relaxed','cropped'], patterns:['plain','colorblock','stripe'], palette:['#101214','#C0C4BE'], descriptor:'studio to street — stretch fabrics, clean sneakers, one sharp layer', names:['Studio Run','Rest Day','Active Draft','The Cooldown'] },
    coastal:       { group:'functional', formalityBias:0.3, layeringBias:0.3, fabrics:['linen','cotton','jersey','canvas','silk'], cuts:['relaxed','oversized','wide','a-line'], patterns:['plain','stripe','dot'], palette:['#0E1418','#C8D4D8'], descriptor:'salt-washed ease, bare ankles, a basket bag', names:['Tide Table','Shore Leave','Salt Hour','The Jetty'] },
  };

  const STYLE_PROFILES = Object.keys(STYLE_DATA);

  const STYLE_GROUPS = [
    { label: 'CLASSIC',     styles: ['minimalist','parisienne','preppy','old-money','scandi'] },
    { label: 'EXPRESSIVE',  styles: ['kawaii','romantic','bohemian','cottagecore','maximalist'] },
    { label: 'EDGE',        styles: ['avantgarde','grunge','streetwear','dark-academia','art-deco'] },
    { label: 'FUNCTIONAL',  styles: ['utility','athleisure','coastal'] },
  ];

  /* ---- Backward-compat: flat WARDROBE for any code that reads it ---- */
  const WARDROBE = { base: [], mid: [], outer: [], bottom: [], dress: [], shoes: [], accessory: [] };
  ARCHETYPES.forEach(a => { if (WARDROBE[a.layer]) WARDROBE[a.layer].push(a); });

  /* ------------------------------------------------------------------ */
  /*  Generative outfit builder                                          */
  /* ------------------------------------------------------------------ */

  function buildOutfit(opts) {
    const { tempAvg, rain, style = 'minimalist', mood = 0.5, scheme = 'neutrals', variant = 0, context = 'sightseeing', cityId = '' } = opts;
    const prof = STYLE_DATA[style] || STYLE_DATA.minimalist;
    const seed = hashSeed(`${cityId}|${style}|${variant}|${context}`);
    const rand = seededRandom(seed);

    const warmthTarget =
      tempAvg >= 26 ? 1 :
      tempAvg >= 20 ? 2 :
      tempAvg >= 14 ? 4 :
      tempAvg >=  8 ? 6 :
      tempAvg >=  2 ? 8 : 10;

    const editorial = mood > 0.55;
    const functional = mood < 0.45;
    const formalityNeed = functional ? 0.2 : (editorial ? 0.7 : prof.formalityBias);

    // Weighted random pick from array with score function
    function weightedPick(arr, scoreFn) {
      if (!arr.length) return null;
      const scores = arr.map(scoreFn);
      const min = Math.min(...scores);
      const shifted = scores.map(s => s - min + 0.1);
      const total = shifted.reduce((a, b) => a + b, 0);
      let r = rand() * total;
      for (let i = 0; i < arr.length; i++) {
        r -= shifted[i];
        if (r <= 0) return arr[i];
      }
      return arr[arr.length - 1];
    }

    function scoreArchetype(a) {
      let s = 1;
      // Formality proximity
      s += 1 - Math.abs(a.formality - formalityNeed);
      return s;
    }

    function scoreFabric(fabId, archetype) {
      const f = FABRICS[fabId];
      if (!f) return 0.1;
      let s = 1;
      // Style preference
      if (prof.fabrics.includes(fabId)) s += 2;
      // Warmth proximity to target
      const warmthNeed = warmthTarget / 3;
      s += 1 - Math.abs(f.warmth - warmthNeed) * 0.3;
      // Breathable bonus for hot weather
      if (tempAvg > 24 && f.breathable) s += 1;
      // Formality fit
      s += 1 - Math.abs(f.formality - formalityNeed) * 0.5;
      return Math.max(0.1, s);
    }

    function scoreCut(cutId) {
      const c = CUTS[cutId];
      if (!c) return 0.1;
      let s = 1;
      if (prof.cuts.includes(cutId)) s += 2;
      s += 1 - Math.abs(c.formality - formalityNeed) * 0.5;
      return Math.max(0.1, s);
    }

    function scorePattern(pat) {
      let s = 1;
      if (prof.patterns.includes(pat)) s += 3;
      if (pat === 'plain') s += 0.5; // slight baseline for plain
      return s;
    }

    function pickForLayer(layerName) {
      const candidates = ARCHETYPES.filter(a => a.layer === layerName);
      const arch = weightedPick(candidates, a => scoreArchetype(a));
      if (!arch) return null;

      // Pick fabric
      const fabCandidates = arch.compatFabrics.filter(f => FABRICS[f]);
      const fabric = fabCandidates.length ? weightedPick(fabCandidates, f => scoreFabric(f, arch)) : null;

      // Pick cut
      const cutCandidates = arch.compatCuts.filter(c => CUTS[c]);
      const cut = cutCandidates.length ? weightedPick(cutCandidates, c => scoreCut(c)) : null;

      // Pick pattern
      const pattern = weightedPick(PATTERNS, p => scorePattern(p));

      // Pick color from scheme
      const schemeColors = COLOR_SCHEMES[scheme] || COLOR_SCHEMES.neutrals;
      const color = schemeColors.length ? schemeColors[Math.floor(rand() * schemeColors.length)] : null;

      // Compose name: "Tailored wool trouser"
      const nameParts = [];
      if (cut) nameParts.push(cut.charAt(0).toUpperCase() + cut.slice(1));
      if (fabric) nameParts.push(fabric);
      nameParts.push(arch.label);
      const name = nameParts.join(' ');

      const totalWarmth = arch.baseWarmth + (fabric && FABRICS[fabric] ? FABRICS[fabric].warmth : 0);

      return {
        id: arch.id,
        archetype: arch.id,
        name,
        fabric: fabric || 'cotton',
        cut: cut || 'relaxed',
        pattern: pattern || 'plain',
        color,
        warmth: totalWarmth,
        formality: arch.formality,
      };
    }

    // Decide layers
    const useDress = warmthTarget <= 3 && !functional && (variant % 3 === 0);
    let dress = null, base = null, bottom = null, mid = null, outer = null;

    if (useDress) {
      dress = pickForLayer('dress');
    } else {
      base = pickForLayer('base');
      bottom = pickForLayer('bottom');
    }

    if (warmthTarget >= 3) mid = pickForLayer('mid');
    if (warmthTarget >= 5 || rain > 0.4) outer = pickForLayer('outer');

    // Shoes — context-aware override
    let shoe = pickForLayer('shoes');
    if (shoe && context === 'walking' && !['sneaker','ankle-boot','chelsea-boot'].includes(shoe.archetype)) {
      const walkShoes = ARCHETYPES.filter(a => a.layer === 'shoes' && ['sneaker','ankle-boot','chelsea-boot'].includes(a.id));
      if (walkShoes.length) {
        const arch = walkShoes[Math.floor(rand() * walkShoes.length)];
        const fb = arch.compatFabrics.filter(f => FABRICS[f]);
        shoe = { id: arch.id, archetype: arch.id, name: (fb[0] ? fb[0].charAt(0).toUpperCase() + fb[0].slice(1) + ' ' : '') + arch.label, fabric: fb[0] || 'leather', cut: '', pattern: 'plain', color: null, warmth: arch.baseWarmth, formality: arch.formality };
      }
    }
    if (shoe && context === 'office' && editorial) {
      const loafer = ARCHETYPES.find(a => a.id === 'loafer');
      if (loafer) shoe = { id: 'loafer', archetype: 'loafer', name: 'Leather loafer', fabric: 'leather', cut: '', pattern: 'plain', color: null, warmth: 2, formality: 0.7 };
    }

    // Accessories
    const accNames = [];
    if (warmthTarget >= 6) accNames.push('Wool scarf');
    else if (editorial) accNames.push('Silk scarf');
    if (['parisienne','old-money','dark-academia'].includes(style) && warmthTarget >= 4) accNames.push('Beret');
    if (['utility','grunge','streetwear'].includes(style) && warmthTarget >= 6) accNames.push('Beanie');
    if (rain > 0.4) accNames.push('Travel umbrella');
    if (tempAvg >= 18) accNames.push('Sunglasses');
    if (context === 'office' || editorial) accNames.push('Leather tote');
    if (['bohemian','cottagecore','coastal'].includes(style)) accNames.push('Crossbody bag');

    // Build layers array
    const layers = [];
    if (dress) {
      layers.push({ layer: 'Dress', item: dress, color: dress.color, pattern: dress.pattern });
    } else {
      layers.push({ layer: 'Base', item: base, color: base ? base.color : null, pattern: base ? base.pattern : 'plain' });
    }
    if (mid) layers.push({ layer: 'Mid', item: mid, color: mid.color, pattern: mid.pattern });
    if (outer) layers.push({ layer: 'Outer', item: outer, color: outer.color, pattern: outer.pattern });
    if (!dress) {
      layers.push({ layer: 'Bottom', item: bottom, color: bottom ? bottom.color : null, pattern: bottom ? bottom.pattern : 'plain' });
    }
    layers.push({ layer: 'Shoes', item: shoe, color: shoe ? shoe.color : null });

    // Palette
    const schemePalette = {
      earth:      ['#2B1A0F','#C08057'],
      jewel:      ['#0F1C2B','#6E1F2F'],
      monochrome: ['#0B0B0B','#C4BFB4'],
      pastels:    ['#1A1820','#E8D8E0'],
      bold:       ['#180808','#D04040'],
      neutrals:   prof.palette,
    };
    const palette = schemePalette[scheme] || prof.palette;

    // Stylist note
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
    const stylistNote = `${prof.descriptor}. ${weatherNote}. ${contextNote}. ${colorNote}`;

    const name = outfitName({ style, mood, context, tempAvg, variant });

    return {
      name, style, context, mood, scheme,
      layers, accessories: accNames,
      palette, stylistNote,
      warmthTarget,
    };
  }

  function outfitName({ style, mood, context, tempAvg, variant }) {
    const editorial = mood > 0.55;
    const prof = STYLE_DATA[style] || STYLE_DATA.minimalist;
    const pool = prof.names || ['The Edit','Look Two','Draft Three','Variant Four'];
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
      cityId: stop.cityId,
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
    const hasLowNeckline = outfit.layers.some(l => l.item && ['cami','slip-dress'].includes(l.item.archetype));
    etiquetteList.forEach(e => {
      if (e.id.endsWith('-shoulders') && !hasShoulderCoverage) {
        flags.push({ ...e, status: 'attention', reason: 'This outfit reads shoulders-bare. Add a mid or outer layer for sacred sites.' });
      }
      if (e.id === 'kr-decolletage' && hasLowNeckline) {
        flags.push({ ...e, status: 'attention', reason: 'Low neckline — consider a scarf or a crew underneath.' });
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
    const items = new Map();
    trip.forEach(stop => {
      stop.outfits.forEach(o => {
        o.layers.forEach(l => {
          if (!l.item) return;
          const key = l.item.name;
          const prev = items.get(key) || { id: l.item.archetype || l.item.id, name: l.item.name, cities: new Set(), layer: l.layer };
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
    CITIES, ETIQUETTE, WARDROBE, STYLE_PROFILES, STYLE_GROUPS, STYLE_DATA, COLOR_SCHEMES, COLORS, ARCHETYPES, FABRICS, CUTS, PATTERNS,
    forecast, summarizeTrip, prefetchWeather,
    buildOutfit, planStop, planTrip,
    etiquetteFlagsForOutfit, packingList,
    projectLonLat, routeBounds,
    tempColor, cToF, displayTemp,
    RETAILERS, buildSearchURL, getShopLinks,
  };
})();
