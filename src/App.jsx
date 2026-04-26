/* Main App */
const { useState: uS, useEffect: uE, useMemo: uM, useRef: uR } = React;

const DEFAULT_ROUTE = [
  { cityId: 'tokyo', startDate: '2026-10-20', days: 4, contexts: ['sightseeing','walking','office'] },
  { cityId: 'seoul', startDate: '2026-10-24', days: 4, contexts: ['sightseeing','office','walking'] },
  { cityId: 'kyoto', startDate: '2026-10-28', days: 4, contexts: ['sightseeing','walking','office'] },
];

const DEFAULTS = /*EDITMODE-BEGIN*/{
  "style": "minimalist",
  "scheme": "neutrals",
  "mood": 0.45,
  "units": "metric",
  "lang": "en",
  "dark": false
}/*EDITMODE-END*/;

const STORAGE_KEY = 'stylecast.state.v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}
function saveState(state) {
  try {
    // Capture any dynamically-added cities so they survive reload
    const dynamicCities = {};
    state.route.forEach(r => {
      const c = SC.CITIES[r.cityId];
      if (c && c._dynamic) dynamicCities[c.id] = c;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, dynamicCities }));
  } catch {}
}

function App() {
  const [route, setRoute]   = uS(DEFAULT_ROUTE);
  const [style, setStyle]   = uS(DEFAULTS.style);
  const [scheme, setScheme] = uS(DEFAULTS.scheme);
  const [mood, setMood]     = uS(DEFAULTS.mood);
  const [units, setUnits]   = uS(DEFAULTS.units);
  const [lang, setLang]     = uS(DEFAULTS.lang);
  const [dark, setDark]     = uS(DEFAULTS.dark);
  const [showResume, setShowResume] = uS(false);
  const [tweaksOpen, setTweaksOpen] = uS(false);
  const [focusStop, setFocusStop]   = uS(null);
  const bootedRef = uR(false);
  const bootCompleteRef = uR(false);

  // Boot: check shared URL → saved state → defaults
  uE(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    const shared = readShareURL();
    if (shared) {
      bootCompleteRef.current = true;
      setRoute(shared.route); setStyle(shared.style); setMood(shared.mood);
      setScheme(shared.scheme); setUnits(shared.units); setLang(shared.lang); setDark(shared.dark);
      return;
    }
    const saved = loadState();
    if (saved && saved.route && saved.route.length) {
      setShowResume(true);
    } else {
      bootCompleteRef.current = true;
    }
  }, []);

  // Autosave — only after boot is resolved to avoid overwriting saved state on mount
  uE(() => {
    if (!bootCompleteRef.current) return;
    saveState({ route, style, scheme, mood, units, lang, dark });
  }, [route, style, scheme, mood, units, lang, dark]);

  // Dark mode class
  uE(() => {
    document.documentElement.classList.toggle('dark', !!dark);
  }, [dark]);

  // Tweaks protocol
  uE(() => {
    const handler = (e) => {
      if (!e.data || typeof e.data !== 'object') return;
      if (e.data.type === '__activate_edit_mode') setTweaksOpen(true);
      if (e.data.type === '__deactivate_edit_mode') setTweaksOpen(false);
    };
    window.addEventListener('message', handler);
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
    return () => window.removeEventListener('message', handler);
  }, []);

  const persistEdit = (patch) => {
    try { window.parent.postMessage({ type: '__edit_mode_set_keys', edits: patch }, '*'); } catch {}
  };

  const resume = () => {
    const saved = loadState();
    if (saved) {
      // Re-register dynamic cities before setting route
      if (saved.dynamicCities) {
        Object.values(saved.dynamicCities).forEach(c => {
          if (!SC.CITIES[c.id]) SC.CITIES[c.id] = c;
        });
      }
      if (saved.route) setRoute(saved.route);
      if (saved.style) setStyle(saved.style);
      if (saved.scheme) setScheme(saved.scheme);
      if (typeof saved.mood === 'number') setMood(saved.mood);
      if (saved.units) setUnits(saved.units);
      if (saved.lang) setLang(saved.lang);
      if (typeof saved.dark === 'boolean') setDark(saved.dark);
    }
    bootCompleteRef.current = true;
    setShowResume(false);
  };
  const startFresh = () => {
    bootCompleteRef.current = true;
    setRoute(DEFAULT_ROUTE);
    setStyle(DEFAULTS.style); setScheme(DEFAULTS.scheme); setMood(DEFAULTS.mood);
    setShowResume(false);
  };

  const t = SC_I18N[lang] || SC_I18N.en;
  const controls = { style, scheme, mood, units, lang, dark };

  // Prefetch live weather when route changes; bump version to re-render trip
  const [weatherVer, setWeatherVer] = uS(0);
  uE(() => {
    let cancelled = false;
    SC.prefetchWeather(route).then(() => { if (!cancelled) setWeatherVer(v => v + 1); }).catch(() => {});
    return () => { cancelled = true; };
  }, [route]);

  const trip = uM(() => SC.planTrip(route, controls), [route, style, scheme, mood, weatherVer]);

  const state = { route, style, scheme, mood, units, lang, dark };

  const issueDate = new Date().toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', {
    day: '2-digit', month: 'long', year: 'numeric',
  });

  const navItems = [
    { id: 'masthead', label: t.brand,    icon: '§' },
    { id: 'map',      label: t.map,      icon: '◎' },
    { id: 'editor',   label: 'Destinations',    icon: '⇢' },
    ...trip.map((s, i) => ({
      id: `stop-${i}`, label: s.city.name, icon: String(i+1).padStart(2,'0'),
    })),
    { id: 'packing',  label: t.packing,  icon: '⎇' },
    { id: 'share',    label: t.share,    icon: '↗' },
  ];

  return (
    <div className="app">
      <VerticalNav items={navItems} />

      {showResume && (
        <div className="resume-modal" role="dialog" aria-modal="true">
          <div className="resume-card">
            <span className="kicker">{t.continueWhere}</span>
            <h2 className="serif">Welcome back.</h2>
            <p className="serif body">Your last route and preferences are saved in this browser. Pick up where you left off, or begin a new issue.</p>
            <div className="resume-actions">
              <button className="btn btn-primary" onClick={resume}><span className="serif">{t.resume}</span><span className="mono arrow">↵</span></button>
              <button className="btn" onClick={startFresh}><span className="mono">{t.startFresh}</span></button>
            </div>
          </div>
        </div>
      )}

      <div id="masthead"><Masthead t={t} issueDate={issueDate} /></div>

      <main className="stack">
        <section className="section map-section" id="map">
          <InteractiveTravelMap trip={trip} controls={controls} t={t}
                                onFocus={(i) => setFocusStop(i)} />
        </section>

        <section className="section editor-section" id="editor">
          <RouteEditor route={route} onChange={setRoute} t={t} controls={controls}
                       state={state} onImportRoute={setRoute} />
          <div className="controls-row">
            <MoodSlider value={mood} onChange={setMood} t={t} />
            <StyleChips value={style} onChange={setStyle} t={t} options={SC.STYLE_PROFILES} groups={SC.STYLE_GROUPS} />
            <SchemeChips value={scheme} onChange={setScheme} t={t} schemes={SC.COLOR_SCHEMES} />
          </div>
        </section>

        {trip.map((stop, i) => (
          <section key={stop.city.id + i}
                   className={`section stop-section ${focusStop === i ? 'is-focus' : ''}`}
                   id={`stop-${i}`}>
            <StopHeader stop={stop} index={i} controls={controls} t={t} />
            <div className="kicker-row">
              <span className="kicker">§ 03 · {t.looks}</span>
              <span className="mono dim">{t.hoverNote}</span>
            </div>
            <OutfitSuggestionGrid stop={stop} controls={controls} t={t} />
            <EtiquetteSection stop={stop} t={t} />
          </section>
        ))}

        <section className="section" id="packing">
          <PackingList trip={trip} t={t} />
        </section>

        <section className="section share-section" id="share">
          <ShareBar state={state} t={t} />
        </section>
      </main>

      <Colophon t={t} />

      {tweaksOpen && (
        <TweaksPanel
          state={state}
          onSet={(patch) => {
            if ('style' in patch) setStyle(patch.style);
            if ('scheme' in patch) setScheme(patch.scheme);
            if ('mood' in patch) setMood(patch.mood);
            if ('units' in patch) setUnits(patch.units);
            if ('lang' in patch) setLang(patch.lang);
            if ('dark' in patch) setDark(patch.dark);
            persistEdit(patch);
          }}
          onClose={() => setTweaksOpen(false)}
          t={t}
        />
      )}
    </div>
  );
}

function Masthead({ t, issueDate }) {
  return (
    <header className="masthead">
      <div className="mh-top mono">
        <span>{t.volume} XXVI · {t.issue} 04</span>
        <span className="mh-nameplate mono">— {t.brand} —</span>
        <span>{t.issueDate} · {issueDate}</span>
      </div>
      <h1 className="mh-title serif">StyleCast</h1>
      <div className="mh-rule" />
      <div className="mh-sub">
        <span className="serif italic">{t.tagline}</span>
      </div>
    </header>
  );
}

function StopHeader({ stop, index, controls, t }) {
  const s = stop.summary;
  return (
    <div className="stop-head">
      <div className="sh-idx mono">{String(index + 1).padStart(2,'0')}</div>
      <div className="sh-title">
        <h2 className="serif">{stop.city.name}</h2>
        <span className="mono sh-meta">
          {stop.city.country} · {stop.stop.days} {stop.stop.days === 1 ? t.day : t.days} · from {stop.stop.startDate}
        </span>
      </div>
      <div className="sh-weather">
        <div className="weather-chip" style={{ borderColor: SC.tempColor(s.avgTemp) }}>
          <span className="mono label">{t.avg}</span>
          <span className="serif big">{SC.displayTemp(s.avgTemp, controls.units)}</span>
        </div>
        <div className="weather-range mono">
          <div><span className="dim">{t.high}</span> {SC.displayTemp(s.avgHigh, controls.units)}</div>
          <div><span className="dim">{t.low}</span> {SC.displayTemp(s.avgLow, controls.units)}</div>
          <div><span className="dim">{t.rain}</span> {Math.round(s.avgPrecip * 100)}%</div>
          <div><span className="dim">source</span> {s.source === 'live-forecast' ? t.live : t.climate}</div>
        </div>
      </div>
    </div>
  );
}

function Colophon({ t }) {
  return (
    <footer className="colophon">
      <div className="col-rule" />
      <div className="col-grid mono">
        <div>
          <span className="kicker">Engine</span>
          <p className="serif">Hybrid forecast: live windows under fourteen days, climate normals beyond.</p>
        </div>
        <div>
          <span className="kicker">Thermal Layering</span>
          <p className="serif">Every look is scored against transit — lobby, street, subway, restaurant.</p>
        </div>
        <div>
          <span className="kicker">Etiquette</span>
          <p className="serif">Shoulders, necklines, socks, bath protocol — read before you pack.</p>
        </div>
        <div>
          <span className="kicker">Imprint</span>
          <p className="serif">Published by StyleCast. An autonomous fashion-tech bulletin. Printed on recycled pixels.</p>
        </div>
      </div>
    </footer>
  );
}

function TweaksPanel({ state, onSet, onClose, t }) {
  return (
    <aside className="tweaks-panel" role="dialog" aria-label={t.tweaks}>
      <div className="tp-head">
        <span className="kicker">{t.tweaks}</span>
        <button className="tp-close mono" onClick={onClose} aria-label="close">×</button>
      </div>
      <div className="tp-row">
        <label className="mono">{t.style}</label>
        <div className="tp-chips chip-groups">
          {SC.STYLE_GROUPS.map(g => (
            <div key={g.label} className="chip-group">
              <span className="mono kicker chip-group-label">{g.label}</span>
              <div className="chips">
                {g.styles.map(s => (
                  <button key={s} className={`chip sm ${state.style === s ? 'is-on':''}`}
                          onClick={() => onSet({ style: s })}>
                    <span className="serif">{s}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="tp-row">
        <label className="mono">{t.scheme}</label>
        <div className="tp-chips">
          {Object.keys(SC.COLOR_SCHEMES).map(s => (
            <button key={s} className={`chip sm ${state.scheme === s ? 'is-on':''}`}
                    onClick={() => onSet({ scheme: s })}>
              <span className="serif">{s}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="tp-row">
        <label className="mono">{t.units}</label>
        <div className="tp-chips">
          <button className={`chip sm ${state.units==='metric'?'is-on':''}`} onClick={() => onSet({ units: 'metric' })}><span className="serif">{t.metric}</span></button>
          <button className={`chip sm ${state.units==='imperial'?'is-on':''}`} onClick={() => onSet({ units: 'imperial' })}><span className="serif">{t.imperial}</span></button>
        </div>
      </div>
      <div className="tp-row">
        <label className="mono">{t.mode}</label>
        <div className="tp-chips">
          <button className={`chip sm ${!state.dark?'is-on':''}`} onClick={() => onSet({ dark: false })}><span className="serif">{t.light}</span></button>
          <button className={`chip sm ${state.dark?'is-on':''}`} onClick={() => onSet({ dark: true })}><span className="serif">{t.dark}</span></button>
        </div>
      </div>
      <div className="tp-row">
        <label className="mono">{t.language}</label>
        <div className="tp-chips">
          <button className={`chip sm ${state.lang==='en'?'is-on':''}`} onClick={() => onSet({ lang: 'en' })}><span className="serif">EN</span></button>
          <button className={`chip sm ${state.lang==='de'?'is-on':''}`} onClick={() => onSet({ lang: 'de' })}><span className="serif">DE</span></button>
        </div>
      </div>
    </aside>
  );
}

function VerticalNav({ items }) {
  const [expanded, setExpanded] = uS(false);
  const [active, setActive] = uS(items[0] ? items[0].id : null);

  uE(() => {
    const handler = () => {
      let best = items[0] ? items[0].id : null;
      let bestTop = -Infinity;
      items.forEach(it => {
        const el = document.getElementById(it.id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= 160 && r.top > bestTop) { bestTop = r.top; best = it.id; }
      });
      setActive(best);
    };
    handler();
    window.addEventListener('scroll', handler, { passive: true });
    window.addEventListener('resize', handler);
    return () => { window.removeEventListener('scroll', handler); window.removeEventListener('resize', handler); };
  }, [items]);

  const go = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 40;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <nav className={`vnav ${expanded ? 'is-open' : ''}`}
         onMouseEnter={() => setExpanded(true)}
         onMouseLeave={() => setExpanded(false)}
         aria-label="Sections">
      <div className="vnav-brand mono">SC</div>
      <ul className="vnav-list">
        {items.map(it => (
          <li key={it.id}>
            <button className={`vnav-item ${active === it.id ? 'is-active' : ''}`}
                    onClick={() => go(it.id)}>
              <span className="vnav-icon mono">{it.icon}</span>
              <span className="vnav-label serif">{it.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

window.App = App;

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
