/* Etiquette section, Packing list, Export/Share utilities */
function EtiquetteSection({ stop, t }) {
  if (!stop.etiquette.length) {
    return (
      <div className="etiquette-empty mono">
        No specific dress code advisories for {stop.city.name}.
      </div>
    );
  }
  return (
    <div className="etiquette">
      <div className="et-head">
        <span className="kicker">§ Code</span>
        <h3 className="serif">{t.etiquette} · {stop.city.name}</h3>
      </div>
      <ul className="et-list">
        {stop.etiquette.map(e => (
          <li key={e.id} className={`et-item sev-${e.severity}`}>
            <span className="mono sev-label">
              {e.severity === 3 ? 'strict' : e.severity === 2 ? 'expected' : 'custom'}
            </span>
            <div className="et-body">
              <h4 className="serif">{e.title}</h4>
              <p>{e.note}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PackingList({ trip, t }) {
  const items = SC.packingList(trip);
  const byLayer = items.reduce((m, it) => {
    (m[it.layer] = m[it.layer] || []).push(it); return m;
  }, {});
  const order = ['Base','Mid','Outer','Bottom','Shoes','Accessory'];
  return (
    <div className="packing">
      <div className="pack-head">
        <span className="kicker">§ 04</span>
        <h2 className="pack-title">{t.packing}</h2>
      </div>
      <div className="pack-cols">
        {order.filter(l => byLayer[l]).map(l => (
          <div key={l} className="pack-col">
            <div className="pack-col-head mono">{(t[l.toLowerCase()] || l).toUpperCase()}</div>
            <ul>
              {byLayer[l].map(it => (
                <li key={it.id} className="pack-item">
                  <span className="serif">{it.name}</span>
                  <span className="mono dim">{it.cities.join(' · ')}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------- share / export -------------------- */
function buildShareURL(state) {
  try {
    const compact = {
      r: state.route.map(s => [s.cityId, s.startDate, s.days]),
      s: state.style, m: Math.round(state.mood * 100),
      p: state.scheme, u: state.units, l: state.lang, d: state.dark ? 1 : 0,
    };
    const json = JSON.stringify(compact);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    const base = location.href.split('#')[0].split('?')[0];
    return `${base}#sc=${b64}`;
  } catch { return location.href; }
}
function readShareURL() {
  try {
    const m = location.hash.match(/sc=([^&]+)/);
    if (!m) return null;
    const json = decodeURIComponent(escape(atob(m[1])));
    const c = JSON.parse(json);
    return {
      route: c.r.map(([cityId, startDate, days]) => ({
        cityId, startDate, days, contexts: ['sightseeing','walking','office']
      })),
      style: c.s, mood: c.m / 100, scheme: c.p,
      units: c.u, lang: c.l, dark: !!c.d,
    };
  } catch { return null; }
}

function ShareBar({ state, t }) {
  const [copied, setCopied] = React.useState(false);
  const link = buildShareURL(state);
  const waMsg = encodeURIComponent(
    `StyleCast — ${state.route.map(r => SC.CITIES[r.cityId] ? SC.CITIES[r.cityId].name : r.cityId).join(' → ')}\n${link}`
  );
  const onCopy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1600); }
    catch {
      const ta = document.createElement('textarea'); ta.value = link; document.body.appendChild(ta);
      ta.select(); document.execCommand('copy'); ta.remove();
      setCopied(true); setTimeout(() => setCopied(false), 1600);
    }
  };
  const onPrint = () => { window.print(); };

  return (
    <div className="share-bar">
      <button className="btn btn-primary" onClick={onPrint}>
        <span className="serif">{t.download}</span>
        <span className="mono arrow">→ PDF</span>
      </button>
      <button className="btn" onClick={onCopy}>
        <span className="mono">{copied ? t.copied : t.copyLink}</span>
      </button>
      <a className="btn" href={`https://wa.me/?text=${waMsg}`} target="_blank" rel="noopener noreferrer">
        <span className="mono">{t.whatsapp} →</span>
      </a>
    </div>
  );
}

/* ---- Import parsers ---- */
function parseJSONRoute(text) {
  const data = JSON.parse(text);
  if (!Array.isArray(data)) return [];
  return data.map(r => {
    const cityName = r.city || r.name || '';
    const cityId = resolveCityId(cityName, r.country || '', r.lat, r.lon);
    return {
      cityId,
      startDate: r.startDate || r.start_date || new Date().toISOString().slice(0, 10),
      days: r.nights || r.days || 3,
      contexts: r.contexts || ['sightseeing', 'walking', 'office'],
    };
  });
}

function parseCSVRoute(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  // Skip header
  return lines.slice(1).map(line => {
    const cols = parseCSVLine(line);
    const cityName = cols[0] || '';
    const country = cols[1] || '';
    const startDate = cols[2] || new Date().toISOString().slice(0, 10);
    const nights = parseInt(cols[3], 10) || 3;
    const contexts = cols[4] ? cols[4].split(';').filter(Boolean) : ['sightseeing', 'walking', 'office'];
    const lat = parseFloat(cols[5]) || null;
    const lon = parseFloat(cols[6]) || null;
    const cityId = resolveCityId(cityName, country, lat, lon);
    return { cityId, startDate, days: nights, contexts };
  });
}

function parseCSVLine(line) {
  const cols = [];
  let cur = '', inQuote = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuote) {
      if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else { inQuote = false; } }
      else { cur += ch; }
    } else {
      if (ch === '"') { inQuote = true; }
      else if (ch === ',') { cols.push(cur.trim()); cur = ''; }
      else { cur += ch; }
    }
  }
  cols.push(cur.trim());
  return cols;
}

function resolveCityId(name, country, lat, lon) {
  // Try to match a known city by name
  const lower = name.toLowerCase();
  const existing = Object.values(SC.CITIES).find(c =>
    c.name.toLowerCase() === lower && (!country || c.country.toLowerCase() === country.toLowerCase() || c.countryCode === country)
  );
  if (existing) return existing.id;
  // If we have coords, register a dynamic city
  if (lat != null && lon != null && !isNaN(lat) && !isNaN(lon) && window.SC_CITY_API) {
    const record = window.SC_CITY_API.cityFromGeocode({
      name: name, country: country, country_code: '', latitude: lat, longitude: lon,
    });
    return record.id;
  }
  // Fallback: try first match by name only
  const fuzzy = Object.values(SC.CITIES).find(c => c.name.toLowerCase() === lower);
  if (fuzzy) return fuzzy.id;
  // Last resort: use the first city
  return Object.keys(SC.CITIES)[0];
}

window.EtiquetteSection = EtiquetteSection;
window.PackingList = PackingList;
window.ShareBar = ShareBar;
window.buildShareURL = buildShareURL;
window.readShareURL = readShareURL;
window.parseJSONRoute = parseJSONRoute;
window.parseCSVRoute = parseCSVRoute;
