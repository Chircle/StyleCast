/* =========================================================================
   StyleCast — City service (dynamic)
   Fetches cities from Open-Meteo Geocoding API and synthesises a climate
   profile (monthly highs/lows/rain) from latitude + continent heuristic
   so the forecast engine still works for arbitrary cities.

   No API key required. https://open-meteo.com/en/docs/geocoding-api
   ========================================================================= */
(function () {
  'use strict';

  const API = 'https://geocoding-api.open-meteo.com/v1/search';

  // Country-code → continent for climate class heuristic (minimal subset).
  const CONTINENT = {
    // Europe
    DE:'EU',FR:'EU',IT:'EU',ES:'EU',PT:'EU',GB:'EU',IE:'EU',NL:'EU',BE:'EU',CH:'EU',AT:'EU',
    DK:'EU',SE:'EU',NO:'EU',FI:'EU',IS:'EU',PL:'EU',CZ:'EU',SK:'EU',HU:'EU',RO:'EU',BG:'EU',
    GR:'EU',HR:'EU',SI:'EU',RS:'EU',BA:'EU',AL:'EU',MK:'EU',UA:'EU',RU:'EU',EE:'EU',LV:'EU',LT:'EU',
    // Asia
    JP:'AS',KR:'AS',CN:'AS',TW:'AS',HK:'AS',SG:'AS',TH:'AS',VN:'AS',MY:'AS',ID:'AS',PH:'AS',
    IN:'AS',PK:'AS',BD:'AS',NP:'AS',LK:'AS',AE:'AS',SA:'AS',IR:'AS',IQ:'AS',IL:'AS',TR:'AS',JO:'AS',
    // Americas
    US:'NA',CA:'NA',MX:'NA',CU:'NA',GT:'NA',HN:'NA',CR:'NA',PA:'NA',
    BR:'SA',AR:'SA',CL:'SA',CO:'SA',PE:'SA',EC:'SA',VE:'SA',UY:'SA',BO:'SA',PY:'SA',
    // Africa
    EG:'AF',MA:'AF',ZA:'AF',KE:'AF',ET:'AF',NG:'AF',GH:'AF',SN:'AF',TN:'AF',DZ:'AF',
    // Oceania
    AU:'OC',NZ:'OC',
  };

  // Etiquette dictionary is already keyed by country code in engine.js
  // — we reuse whatever exists; if nothing is registered for that country,
  // we surface a generic "dress for the climate" set.

  /** ------------------------------------------------------------------
   *  Synthesise a 12-month high/low/rain profile from latitude
   *  + simple continent class. Used only when we have to build
   *  a city profile on the fly.
   *  ------------------------------------------------------------------ */
  function climateFromLatLon(lat, lon, contClass) {
    const absLat = Math.abs(lat);
    const north = lat >= 0;

    // Base annual mean temperature from latitude (°C)
    // Rough: 28 at equator, ~-5 at 70°, linear with a slight curve.
    const meanAnnual = 28 - Math.pow(absLat / 70, 1.1) * 32;

    // Seasonal amplitude — higher with latitude, tempered near coasts.
    // Cities very near 0° get tiny amplitude; continental interiors more.
    let amp = Math.min(18, absLat * 0.32 + 2);
    // Coastal proxy: longitude doesn't help us here, so use continent class.
    if (contClass === 'OC' || contClass === 'EU') amp *= 0.85;
    if (contClass === 'AS' && absLat > 30) amp *= 1.1;
    if (contClass === 'NA' && absLat > 35) amp *= 1.1;

    // Diurnal swing
    let diurnal = 8 + Math.max(0, 18 - absLat) * 0.25;
    if (absLat > 50) diurnal = 6;

    // Rain base — tropical, temperate, arid, continental heuristic
    let baseRain = 0.25;
    if (absLat < 10) baseRain = 0.45;                  // tropical
    else if (absLat < 25) baseRain = 0.2;              // subtropical / arid tendency
    else if (absLat < 45) baseRain = 0.28;             // temperate
    else baseRain = 0.34;                              // high-lat
    if (contClass === 'AF' && absLat < 30) baseRain *= 0.6;
    if (contClass === 'OC') baseRain *= 1.1;

    const highs = [], lows = [], rainProb = [];
    for (let m = 0; m < 12; m++) {
      // peak summer in July (N) / January (S)
      const phase = (m - (north ? 6 : 0)) / 12 * Math.PI * 2;
      const season = -Math.cos(phase); // -1..1
      const monthMean = meanAnnual + season * amp;
      highs.push(+(monthMean + diurnal / 2).toFixed(1));
      lows.push(+(monthMean - diurnal / 2).toFixed(1));
      // Rain seasonality: monsoon in tropics (summer), temperate uniform.
      let r = baseRain;
      if (absLat < 25) r = baseRain + season * 0.18;       // more in summer
      else if (absLat > 45) r = baseRain + (-season) * 0.05; // slight winter bias
      rainProb.push(Math.max(0.02, Math.min(0.85, +r.toFixed(2))));
    }
    return { highs, lows, rainProb };
  }

  function slugify(s) {
    return String(s).toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  /** ------------------------------------------------------------------
   *  Build a full city record (matching SC.CITIES schema) from an
   *  Open-Meteo geocoding result, and register it on SC.CITIES.
   *  ------------------------------------------------------------------ */
  function cityFromGeocode(result) {
    const cc = result.country_code || 'XX';
    const cont = CONTINENT[cc] || 'NA';
    const climate = climateFromLatLon(result.latitude, result.longitude, cont);

    const baseId = slugify(result.name + '-' + cc);
    let id = baseId, n = 2;
    while (SC.CITIES[id]) id = `${baseId}-${n++}`;

    const record = {
      id,
      name: result.name,
      country: result.country || cc,
      countryCode: cc,
      admin1: result.admin1 || '',
      lat: result.latitude,
      lon: result.longitude,
      highs: climate.highs,
      lows: climate.lows,
      rainProb: climate.rainProb,
      texture: 'synthesised',
      palette: ['#141210','#EFE8D8','#8A7057','#D3C6AE'],
      _dynamic: true,
    };
    SC.CITIES[id] = record;
    return record;
  }

  /** ------------------------------------------------------------------
   *  Search. Returns Open-Meteo results enriched with our city id if
   *  it resolves to an existing static entry.
   *  ------------------------------------------------------------------ */
  const cache = new Map();

  async function search(query, { language = 'en', count = 8 } = {}) {
    const q = (query || '').trim();
    if (q.length < 2) return [];
    const key = q.toLowerCase() + '|' + language + '|' + count;
    if (cache.has(key)) return cache.get(key);

    const url = `${API}?name=${encodeURIComponent(q)}&count=${count}&language=${language}&format=json`;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error('geocode failed');
      const data = await res.json();
      const results = (data.results || []).map(r => ({
        name: r.name,
        country: r.country,
        countryCode: r.country_code,
        admin1: r.admin1 || '',
        lat: r.latitude,
        lon: r.longitude,
        population: r.population,
        timezone: r.timezone,
        feature: r.feature_code,
        _raw: r,
      }));
      cache.set(key, results);
      return results;
    } catch (err) {
      clearTimeout(timeout);
      return [];
    }
  }

  /** Ensure SC.CITIES has an entry for the result, return the id. */
  function registerFromResult(result) {
    // Try to match existing static entry by name+country
    const existing = Object.values(SC.CITIES).find(c =>
      c.name.toLowerCase() === result.name.toLowerCase() &&
      c.countryCode === result.countryCode
    );
    if (existing) return existing.id;
    return cityFromGeocode(result._raw).id;
  }

  window.SC_CITY_API = { search, registerFromResult, cityFromGeocode, climateFromLatLon };
})();
