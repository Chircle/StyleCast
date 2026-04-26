/* Controls: route editor, mood slider, context chips, style/scheme pickers */
const { useState: uS3, useEffect: uE3, useRef: uR3 } = React;

function CityAutocomplete({ value, onChange, t, lang }) {
  const current = SC.CITIES[value];
  const [query, setQuery] = uS3('');
  const [open, setOpen] = uS3(false);
  const [results, setResults] = uS3([]);
  const [loading, setLoading] = uS3(false);
  const [highlight, setHighlight] = uS3(0);
  const wrapRef = uR3(null);
  const reqRef = uR3(0);

  uE3(() => {
    if (!open) return;
    if (query.trim().length < 2) { setResults([]); return; }
    const myReq = ++reqRef.current;
    setLoading(true);
    const timer = setTimeout(async () => {
      const res = await window.SC_CITY_API.search(query, { language: lang || 'en', count: 8 });
      if (myReq !== reqRef.current) return;
      setResults(res);
      setLoading(false);
      setHighlight(0);
    }, 200);
    return () => clearTimeout(timer);
  }, [query, open, lang]);

  uE3(() => {
    if (!open) return;
    const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const select = (r) => {
    const id = window.SC_CITY_API.registerFromResult(r);
    onChange(id);
    setOpen(false); setQuery('');
  };

  const onKey = (e) => {
    if (!open) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlight(h => Math.min(h + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlight(h => Math.max(h - 1, 0)); }
    else if (e.key === 'Enter' && results[highlight]) { e.preventDefault(); select(results[highlight]); }
    else if (e.key === 'Escape') { setOpen(false); }
  };

  const display = open ? query : (current ? `${current.name} · ${current.country}` : '');

  return (
    <div className={`city-ac ${open ? 'is-open' : ''}`} ref={wrapRef}>
      <input
        type="text"
        className="city-ac-input"
        value={display}
        placeholder="Search any city…"
        onFocus={() => { setOpen(true); setQuery(''); }}
        onChange={e => { setOpen(true); setQuery(e.target.value); }}
        onKeyDown={onKey}
      />
      {open && (
        <ul className="city-ac-list">
          {query.trim().length < 2 && (
            <li className="city-ac-hint mono">Type at least two letters…</li>
          )}
          {loading && <li className="city-ac-hint mono">Searching the world…</li>}
          {!loading && query.trim().length >= 2 && results.length === 0 && (
            <li className="city-ac-hint mono">No matches</li>
          )}
          {results.map((r, i) => (
            <li key={`${r.name}-${r.countryCode}-${r.lat}-${r.lon}`}
                className={`city-ac-item ${i === highlight ? 'is-hl' : ''}`}
                onMouseDown={(e) => { e.preventDefault(); select(r); }}
                onMouseEnter={() => setHighlight(i)}>
              <span className="serif city-ac-name">{r.name}</span>
              <span className="mono city-ac-meta">
                {[r.admin1, r.country].filter(Boolean).join(' · ')}
                {r.population ? `  ·  pop ${Math.round(r.population/1000)}k` : ''}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MoodSlider({ value, onChange, t }) {
  return (
    <div className="mood">
      <div className="mood-head">
        <span className="mono label">{t.mood}</span>
        <span className="mono value">{Math.round(value * 100)}</span>
      </div>
      <div className="mood-rail-wrap">
        <input type="range" min="0" max="100" step="1"
               value={Math.round(value * 100)}
               onChange={e => onChange(+e.target.value / 100)}
               className="mood-range" />
        <div className="mood-notches" aria-hidden>
          {Array.from({length: 21}).map((_,i) => (
            <span key={i} className={`notch ${i % 5 === 0 ? 'major' : ''}`} />
          ))}
        </div>
      </div>
      <div className="mood-labels">
        <span className="serif">{t.functional}</span>
        <span className="serif">{t.editorial}</span>
      </div>
    </div>
  );
}

function StyleChips({ value, onChange, t, options, groups }) {
  return (
    <div className="chip-row">
      <span className="mono label">{t.style}</span>
      <div className="chip-groups">
        {(groups || [{ label: null, styles: options }]).map(g => (
          <div key={g.label || 'all'} className="chip-group">
            {g.label && <span className="mono kicker chip-group-label">{g.label}</span>}
            <div className="chips">
              {g.styles.map(s => (
                <button key={s}
                  className={`chip ${value === s ? 'is-on' : ''}`}
                  onClick={() => onChange(s)}>
                  <span className="serif">{s}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SchemeChips({ value, onChange, t, schemes }) {
  return (
    <div className="chip-row">
      <span className="mono label">{t.scheme}</span>
      <div className="chips">
        {Object.keys(schemes).map(s => (
          <button key={s}
            className={`chip ${value === s ? 'is-on' : ''}`}
            onClick={() => onChange(s)}>
            <span className="serif">{s}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function RouteEditor({ route, onChange, t, controls, state, onImportRoute }) {
  const cities = Object.values(SC.CITIES);
  const [dragIdx, setDragIdx] = uS3(null);
  const [overIdx, setOverIdx] = uS3(null);
  const fileRef = uR3(null);

  const update = (i, patch) => {
    const next = route.slice();
    next[i] = { ...next[i], ...patch };
    // If days changed, cascade startDates for all subsequent stops
    if ('days' in patch) {
      for (let j = i + 1; j < next.length; j++) {
        const prev = next[j - 1];
        const prevStart = new Date(prev.startDate);
        if (!isNaN(prevStart.getTime())) {
          next[j] = { ...next[j], startDate: new Date(prevStart.getTime() + prev.days * 86400000).toISOString().slice(0, 10) };
        }
      }
    }
    onChange(next);
  };
  const remove = (i) => onChange(route.filter((_, j) => j !== i));
  const add = () => {
    const used = new Set(route.map(r => r.cityId));
    const next = cities.find(c => !used.has(c.id)) || cities[0];
    const last = route[route.length - 1];
    const startDate = last
      ? new Date(new Date(last.startDate).getTime() + last.days * 86400000).toISOString().slice(0,10)
      : new Date().toISOString().slice(0,10);
    onChange([...route, { cityId: next.id, startDate, days: 3, contexts: ['sightseeing','walking','office'] }]);
  };

  const onDragStart = (e, i) => {
    setDragIdx(i);
    try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)); } catch {}
  };
  const onDragOver = (e, i) => {
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'move'; } catch {}
    if (overIdx !== i) setOverIdx(i);
  };
  const onDrop = (e, i) => {
    e.preventDefault();
    const from = dragIdx;
    setDragIdx(null); setOverIdx(null);
    if (from == null || from === i) return;
    const next = route.slice();
    const [moved] = next.splice(from, 1);
    next.splice(i, 0, moved);
    onChange(next);
  };
  const onDragEnd = () => { setDragIdx(null); setOverIdx(null); };

  return (
    <div className="route-editor">
      <div className="re-head">
        <span className="kicker">§ 02</span>
        <h2 className="re-title">Destinations</h2>
        <span className="mono dim re-hint">Drag ⋮⋮ to reorder stops</span>
      </div>
      <ol className="re-list">
        {route.map((r, i) => {
          const summary = SC.summarizeTrip(r.cityId, r.startDate, r.days);
          const isDragging = dragIdx === i;
          const isOver = overIdx === i && dragIdx != null && dragIdx !== i;
          return (
            <li className={`re-row ${isDragging ? 'is-dragging' : ''} ${isOver ? 'is-over' : ''}`}
                key={i}
                draggable
                onDragStart={(e) => onDragStart(e, i)}
                onDragOver={(e) => onDragOver(e, i)}
                onDrop={(e) => onDrop(e, i)}
                onDragEnd={onDragEnd}
                onDragLeave={() => { if (overIdx === i) setOverIdx(null); }}>
              <span className="re-grip mono" aria-label="drag to reorder" title="drag to reorder">⋮⋮</span>
              <span className="re-idx mono">{String(i+1).padStart(2,'0')}</span>
              <div className="re-field re-field-city">
                <label className="mono">{t.city}</label>
                <CityAutocomplete value={r.cityId} onChange={(id) => update(i, { cityId: id })}
                                  t={t} lang={controls.lang} />
              </div>
              <div className="re-field">
                <label className="mono">{t.arrive}</label>
                <input type="date" value={r.startDate} onChange={e => { const v = e.target.value; if (v) update(i, { startDate: v }); }} />
              </div>
              <div className="re-field">
                <label className="mono">{t.nights}</label>
                <input type="number" min="1" max="30" value={r.days}
                       onChange={e => update(i, { days: Math.max(1, Math.min(30, +e.target.value || 1)) })} />
              </div>
              <div className="re-summary">
                <span className="mono" style={{color: SC.tempColor(summary.avgTemp)}}>
                  ● {SC.displayTemp(summary.avgTemp, controls.units)} {t.avg}
                </span>
                <span className="mono dim">
                  {SC.displayTemp(summary.avgLow, controls.units)}–{SC.displayTemp(summary.avgHigh, controls.units)}
                  {'  ·  '}{Math.round(summary.avgPrecip * 100)}% {t.rain}
                </span>
                <span className={`mono source source-${summary.source}`}>
                  {summary.source === 'live-forecast' ? t.live : t.climate}
                </span>
              </div>
              <button className="re-remove mono" onClick={() => remove(i)} aria-label={t.remove}>×</button>
            </li>
          );
        })}
      </ol>
      <button className="re-add re-add-primary mono" onClick={add}>
        + {t.addStop}
      </button>
      <div className="re-actions">
        <button className="re-action-btn mono" onClick={() => {
          const data = route.map(r => {
            const city = SC.CITIES[r.cityId];
            return { city: city ? city.name : r.cityId, country: city ? city.country : '', startDate: r.startDate, nights: r.days, contexts: r.contexts || [], lat: city ? city.lat : null, lon: city ? city.lon : null };
          });
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a'); a.href = url; a.download = 'stylecast-route.json'; a.click();
          URL.revokeObjectURL(url);
        }}>{t.exportJSON || 'Export JSON'}</button>
        <button className="re-action-btn mono" onClick={() => {
          const header = 'city,country,startDate,nights,contexts,lat,lon';
          const rows = route.map(r => {
            const city = SC.CITIES[r.cityId];
            const name = city ? city.name : r.cityId;
            const country = city ? city.country : '';
            const ctx = (r.contexts || []).join(';');
            return `"${name}","${country}",${r.startDate},${r.days},"${ctx}",${city ? city.lat : ''},${city ? city.lon : ''}`;
          });
          const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a'); a.href = url; a.download = 'stylecast-route.csv'; a.click();
          URL.revokeObjectURL(url);
        }}>{t.exportCSV || 'Export CSV'}</button>
        <label className="re-action-btn mono" style={{cursor:'pointer'}}>
          {t.importRoute || 'Import'}
          <input ref={fileRef} type="file" accept=".json,.csv" style={{display:'none'}} onChange={(e) => {
            const file = e.target.files && e.target.files[0];
            if (!file || !onImportRoute) return;
            const reader = new FileReader();
            reader.onload = () => {
              try {
                const text = reader.result;
                let imported;
                if (file.name.endsWith('.csv')) {
                  imported = window.parseCSVRoute(text);
                } else {
                  imported = window.parseJSONRoute(text);
                }
                if (imported && imported.length) onImportRoute(imported);
              } catch (err) { console.error('Import failed:', err); }
              if (fileRef.current) fileRef.current.value = '';
            };
            reader.readAsText(file);
          }} />
        </label>
      </div>
    </div>
  );
}

window.MoodSlider = MoodSlider;
window.StyleChips = StyleChips;
window.SchemeChips = SchemeChips;
window.RouteEditor = RouteEditor;
