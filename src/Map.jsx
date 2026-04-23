/* InteractiveTravelMap v3 — geographic viewport zoom/pan
   Zoom and pan modify the lon/lat bounds so everything re-renders
   at the correct geographic position (like online maps). */

const { useMemo, useState, useRef, useEffect, useCallback } = React;

function pathFromCoords(coords, bounds, W, H) {
  if (!coords || !coords.length) return '';
  let d = '';
  coords.forEach(([lon, lat], i) => {
    const { x, y } = SC.projectLonLat(lon, lat, bounds, W, H, 0.02);
    d += (i === 0 ? 'M' : 'L') + ` ${x.toFixed(1)} ${y.toFixed(1)} `;
  });
  return d + ' Z';
}

function defaultBounds(routeCities) {
  if (!routeCities.length) {
    return { minLon: -170, maxLon: 180, minLat: -58, maxLat: 80 };
  }
  const rb = SC.routeBounds(routeCities, 2);
  const spanLon = rb.maxLon - rb.minLon;
  const spanLat = rb.maxLat - rb.minLat;
  const padLon = Math.max(0, 70 - spanLon) / 2;
  const padLat = Math.max(0, 45 - spanLat) / 2;
  return {
    minLon: rb.minLon - padLon,
    maxLon: rb.maxLon + padLon,
    minLat: Math.max(-85, rb.minLat - padLat),
    maxLat: Math.min(85,  rb.maxLat + padLat),
  };
}

/* Convert an SVG pixel position to lon/lat given current bounds */
function svgToGeo(px, py, bounds, W, H, pad) {
  const pw = W * (1 - 2 * pad), ph = H * (1 - 2 * pad);
  const lon = bounds.minLon + ((px - W * pad) / pw) * (bounds.maxLon - bounds.minLon);
  const lat = bounds.maxLat - ((py - H * pad) / ph) * (bounds.maxLat - bounds.minLat);
  return { lon, lat };
}

function InteractiveTravelMap({ trip, controls, t, onFocus }) {
  const W = 1200, H = 560;
  const PAD = 0.02;
  const [hover, setHover] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const svgRef = useRef(null);
  const panRef = useRef(null);
  const didDragRef = useRef(false);

  /* Geographic viewport bounds — this is the core zoom/pan state */
  const baseBounds = useMemo(() => defaultBounds(trip.map(s => s.city)), [trip]);
  const [viewBounds, setViewBounds] = useState(null);
  const boundsRef = useRef(null);

  /* Reset view when the route changes */
  useEffect(() => {
    setViewBounds(null);
    boundsRef.current = null;
  }, [baseBounds]);

  const bounds = viewBounds || baseBounds;
  boundsRef.current = bounds;

  const points = useMemo(() => trip.map(s => ({
    ...SC.projectLonLat(s.city.lon, s.city.lat, bounds, W, H, PAD),
    stop: s,
  })), [trip, bounds]);

  const landPaths = useMemo(() => {
    const shapes = (window.SC_GEO && window.SC_GEO.SHAPES) || [];
    return shapes.map(s => ({ id: s.id, d: pathFromCoords(s.coords, bounds, W, H) }));
  }, [bounds]);

  const latLines = useMemo(() => {
    const lines = [];
    const spanLat = bounds.maxLat - bounds.minLat;
    const step = spanLat > 80 ? 20 : spanLat > 30 ? 10 : spanLat > 10 ? 5 : 2;
    const first = Math.ceil(bounds.minLat / step) * step;
    for (let lat = first; lat <= bounds.maxLat; lat += step) {
      const a = SC.projectLonLat(bounds.minLon, lat, bounds, W, H, PAD);
      const b = SC.projectLonLat(bounds.maxLon, lat, bounds, W, H, PAD);
      lines.push({ lat, x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
    return lines;
  }, [bounds]);

  const lonLines = useMemo(() => {
    const lines = [];
    const spanLon = bounds.maxLon - bounds.minLon;
    const step = spanLon > 120 ? 30 : spanLon > 50 ? 15 : spanLon > 20 ? 10 : 5;
    const first = Math.ceil(bounds.minLon / step) * step;
    for (let lon = first; lon <= bounds.maxLon; lon += step) {
      const a = SC.projectLonLat(lon, bounds.minLat, bounds, W, H, PAD);
      const b = SC.projectLonLat(lon, bounds.maxLat, bounds, W, H, PAD);
      lines.push({ lon, x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
    return lines;
  }, [bounds]);

  const segments = useMemo(() => {
    const segs = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1];
      const midT = (a.stop.summary.avgTemp + b.stop.summary.avgTemp) / 2;
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const curvature = Math.min(80, len * 0.18);
      const cx = (a.x + b.x) / 2 + nx * curvature;
      const cy = (a.y + b.y) / 2 + ny * curvature;
      segs.push({ a, b, cx, cy, color: SC.tempColor(midT), avgT: midT });
    }
    return segs;
  }, [points]);

  /* Zoom: modify geographic bounds centred on cursor position */
  const zoomAtPoint = useCallback((factor, svgX, svgY) => {
    const b = boundsRef.current;
    const geo = svgToGeo(svgX, svgY, b, W, H, PAD);
    const spanLon = (b.maxLon - b.minLon) / factor;
    const spanLat = (b.maxLat - b.minLat) / factor;
    const ratioLon = (geo.lon - b.minLon) / (b.maxLon - b.minLon);
    const ratioLat = (b.maxLat - geo.lat) / (b.maxLat - b.minLat);
    const nb = {
      minLon: geo.lon - ratioLon * spanLon,
      maxLon: geo.lon + (1 - ratioLon) * spanLon,
      minLat: geo.lat - (1 - ratioLat) * spanLat,
      maxLat: geo.lat + ratioLat * spanLat,
    };
    boundsRef.current = nb;
    setViewBounds(nb);
  }, []);

  /* Wheel zoom */
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const handler = (e) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const svgX = (e.clientX - rect.left) / rect.width * W;
      const svgY = (e.clientY - rect.top) / rect.height * H;
      const factor = e.deltaY < 0 ? 1.25 : 1 / 1.25;
      zoomAtPoint(factor, svgX, svgY);
    };
    svg.addEventListener('wheel', handler, { passive: false });
    return () => svg.removeEventListener('wheel', handler);
  }, [zoomAtPoint]);

  /* Pointer drag → pan by shifting geographic bounds */
  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    didDragRef.current = false;
    panRef.current = { startX: e.clientX, startY: e.clientY, bounds: { ...boundsRef.current } };
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
  };
  const onPointerMove = (e) => {
    if (!panRef.current) return;
    const ddx = e.clientX - panRef.current.startX;
    const ddy = e.clientY - panRef.current.startY;
    if (Math.hypot(ddx, ddy) > 4) didDragRef.current = true;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const b = panRef.current.bounds;
    const lonSpan = b.maxLon - b.minLon;
    const latSpan = b.maxLat - b.minLat;
    const dLon = -(ddx / rect.width) * lonSpan;
    const dLat = (ddy / rect.height) * latSpan;
    const nb = {
      minLon: b.minLon + dLon,
      maxLon: b.maxLon + dLon,
      minLat: b.minLat + dLat,
      maxLat: b.maxLat + dLat,
    };
    boundsRef.current = nb;
    setViewBounds(nb);
  };
  const onPointerUp = () => { panRef.current = null; setIsDragging(false); };

  const zoomIn    = () => zoomAtPoint(1.5, W / 2, H / 2);
  const zoomOut   = () => zoomAtPoint(1 / 1.5, W / 2, H / 2);
  const zoomReset = () => { setViewBounds(null); boundsRef.current = baseBounds; };

  return (
    <div className="map-wrap">
      <div className="map-head">
        <div className="map-head-l">
          <span className="kicker">§ 01</span>
          <h2 className="map-title">{t.map}</h2>
        </div>
        <div className="map-gradient" aria-hidden>
          <span className="mono">{t.temperatureGradient}</span>
          <div className="grad-bar" />
          <span className="mono">−5° · 15° · 35°</span>
        </div>
      </div>

      <div className="map-svg-wrap">
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="map-svg" preserveAspectRatio="xMidYMid meet"
             onPointerDown={onPointerDown}
             onPointerMove={onPointerMove}
             onPointerUp={onPointerUp}
             onPointerLeave={onPointerUp}
             style={{ cursor: isDragging ? 'grabbing' : 'grab', userSelect: 'none', touchAction: 'none' }}>
          <defs>
            <pattern id="paperGrain" x="0" y="0" width="3" height="3" patternUnits="userSpaceOnUse">
              <rect width="3" height="3" fill="transparent" />
              <circle cx="1" cy="1" r="0.3" fill="currentColor" opacity="0.08" />
            </pattern>
          </defs>

          {/* Graticule */}
          <g className="graticule" stroke="currentColor" strokeWidth="0.35" opacity="0.18">
            {latLines.map(l => (
              <line key={`la${l.lat}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
            ))}
            {lonLines.map(l => (
              <line key={`lo${l.lon}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
            ))}
          </g>

          {/* Countries / continents */}
          <g className="land">
            {landPaths.map(p => (
              <path key={p.id} d={p.d}
                    fill="currentColor"
                    opacity="0.08"
                    stroke="currentColor"
                    strokeWidth="0.7"
                    strokeOpacity="0.55" />
            ))}
          </g>

          {/* Graticule labels */}
          <g className="grid-labels mono">
            {latLines.filter(l => l.lat % 20 === 0).map(l => (
              <text key={`lat${l.lat}`} x={8} y={l.y1 - 2} fontSize="9" fill="currentColor" opacity="0.45">
                {l.lat}°
              </text>
            ))}
          </g>

          <rect x="0" y="0" width={W} height={H} fill="url(#paperGrain)" />

          {/* Route */}
          <g className="route">
            {segments.map((s, i) => (
              <path key={i}
                    d={`M ${s.a.x} ${s.a.y} Q ${s.cx} ${s.cy} ${s.b.x} ${s.b.y}`}
                    fill="none" stroke={s.color} strokeWidth="2.2"
                    strokeLinecap="round" />
            ))}
            {segments.map((s, i) => {
              const midx = (s.a.x + 2 * s.cx + s.b.x) / 4;
              const midy = (s.a.y + 2 * s.cy + s.b.y) / 4;
              return (
                <g key={'t'+i} transform={`translate(${midx},${midy - 10})`}>
                  <rect x="-26" y="-10" width="52" height="18" rx="9"
                        fill="var(--bg)" stroke={s.color} strokeWidth="1" />
                  <text textAnchor="middle" y="3" fontSize="11" className="mono"
                        fill="currentColor">
                    {SC.displayTemp(s.avgT, controls.units)}
                  </text>
                </g>
              );
            })}
          </g>

          {/* City dots */}
          <g className="cities">
            {points.map((p, i) => {
              const avgT = p.stop.summary.avgTemp;
              const c = SC.tempColor(avgT);
              const isHover = hover === i;
              return (
                <g key={p.stop.city.id + '-' + i} transform={`translate(${p.x},${p.y})`}
                   onMouseEnter={() => setHover(i)}
                   onMouseLeave={() => setHover(null)}
                   onClick={() => { if (!didDragRef.current && onFocus) onFocus(i); }}
                   style={{cursor:'pointer'}}>
                  <circle r={isHover ? 18 : 14} fill="var(--bg)" stroke="currentColor" strokeWidth="1" opacity="0.95" />
                  <circle r={isHover ? 9 : 6.5} fill={c} stroke="var(--fg)" strokeWidth="0.8" />
                  <text x="18" y="-4" fontSize="22" className="serif" fill="currentColor">
                    {String(i+1).padStart(2,'0')} {p.stop.city.name}
                  </text>
                  <text x="18" y="14" fontSize="11" className="mono" fill="currentColor" opacity="0.7">
                    {SC.displayTemp(p.stop.summary.avgLow, controls.units)}–{SC.displayTemp(p.stop.summary.avgHigh, controls.units)}
                    {'  ·  '}{p.stop.stop.days} {p.stop.stop.days === 1 ? t.day : t.days}
                    {'  ·  '}{p.stop.city.country}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Compass */}
          <g transform={`translate(${W - 62}, 50)`} opacity="0.55">
            <circle r="20" fill="none" stroke="currentColor" strokeWidth="0.8" />
            <line x1="0" y1="-20" x2="0" y2="20" stroke="currentColor" strokeWidth="0.8" />
            <line x1="-20" y1="0" x2="20" y2="0" stroke="currentColor" strokeWidth="0.8" />
            <text textAnchor="middle" y="-24" fontSize="9" className="mono" fill="currentColor">N</text>
          </g>

        </svg>

        <div className="map-zoom-controls">
          <button className="map-zoom-btn mono" onClick={zoomIn}  title="Zoom in">+</button>
          <button className="map-zoom-btn mono" onClick={zoomReset} title="Reset">⊙</button>
          <button className="map-zoom-btn mono" onClick={zoomOut} title="Zoom out">−</button>
        </div>
      </div>

      <div className="map-foot mono">
        <span>{trip.length.toString().padStart(2,'0')} stops</span>
        <span aria-hidden>·</span>
        <span>{segments.length.toString().padStart(2,'0')} transits</span>
        <span aria-hidden>·</span>
        <span>
          Δ {SC.displayTemp(Math.min(...trip.map(s=>s.summary.avgLow)), controls.units)}
          {' → '}
          {SC.displayTemp(Math.max(...trip.map(s=>s.summary.avgHigh)), controls.units)}
        </span>
      </div>
    </div>
  );
}

window.InteractiveTravelMap = InteractiveTravelMap;
