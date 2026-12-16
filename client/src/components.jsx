import { useCallback, useEffect, useRef, useState } from 'react';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { LOCALITIES } from '../../shared/localities.js';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { tripProgress } from '../../shared/logic.js';
import { db } from './firebase.js';

export { LOCALITIES };

// ---------- Formatting ----------

export const SPECIALTY = { gp: 'General practitioner', physio: 'Physiotherapist' };
export const SPECIALTY_SHORT = { gp: 'GP', physio: 'Physio' };
export const VISIT = { home: 'Home visit', video: 'Video consultation' };
export const STATUS = {
  pending: 'Waiting for the doctor',
  accepted: 'Accepted',
  en_route: 'Doctor on the way',
  in_progress: 'In consultation',
  completed: 'Completed',
  declined: 'Declined',
  cancelled: 'Cancelled',
};
export const STATUS_DOCTOR = { ...STATUS, pending: 'New request', en_route: 'Travelling' };

export const euro = (n) => '€' + Number(n || 0).toFixed(2).replace(/\.00$/, '');
export const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const fmtTime = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
export const fmtDateTime = (iso) => `${fmtDate(iso)}, ${fmtTime(iso)}`;
export function timeAgo(iso) {
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return fmtDate(iso);
}
export const initials = (name) => name.replace(/^Dr\s+/, '').split(/\s+/).map((p) => p[0]).slice(0, 2).join('');

// ---------- Hooks ----------

/**
 * Load data from the API.
 * - `watch`: optional function returning a Firestore document or query. Every change pushed by
 *   Firestore (real time) reloads the data. If the listener is refused (security rules not
 *   installed), we fall back to polling.
 * - `ms`: polling interval when there is no listener.
 */
export function useLoad(fn, deps = [], ms = 0, watch = null) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const watchRef = useRef(watch);
  watchRef.current = watch;
  const reload = useCallback(async () => {
    try {
      const data = await fnRef.current();
      setState({ data, error: null, loading: false });
    } catch (error) {
      setState((s) => ({ ...s, error, loading: false }));
    }
  }, []);
  useEffect(() => {
    setState((s) => ({ ...s, loading: true }));
    reload();
    let timer = null;
    let unsubscribe = null;
    const poll = (every) => { if (every && !timer) timer = setInterval(reload, every); };
    const target = db && watchRef.current ? watchRef.current() : null;
    if (target) {
      let first = true;
      unsubscribe = onSnapshot(
        target,
        () => { if (first) { first = false; return; } reload(); },
        () => poll(ms || 5000),
      );
    } else {
      poll(ms);
    }
    return () => { if (timer) clearInterval(timer); if (unsubscribe) unsubscribe(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { ...state, reload };
}

/** Firestore targets used for real-time updates. */
export const live = {
  visit: (id) => doc(db, 'appointments', String(id)),
  doctors: () => query(collection(db, 'users'), where('role', '==', 'doctor')),
  myVisits: (user) => query(collection(db, 'appointments'), where(user.role === 'doctor' ? 'doctorId' : 'patientId', '==', user.id)),
};

export function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

// ---------- Brand & chrome ----------

export function Logo({ light = true }) {
  return (
    <span className={'logo' + (light ? ' on-dark' : '')}>
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--g-600)" />
        <path d="M16 9v14M9 16h14" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
      <span>hello doctor</span>
    </span>
  );
}

export function EmergencyStrip() {
  return (
    <div className="emergency" role="note">
      Chest pain, trouble breathing or a serious injury? Don't wait for a home visit. <a href="tel:112">Call 112</a>
    </div>
  );
}

export function TextSizeToggle() {
  const [large, setLarge] = useState(() => {
    try { return localStorage.getItem('hd_text') === 'large'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.dataset.text = large ? 'large' : 'normal';
    try { localStorage.setItem('hd_text', large ? 'large' : 'normal'); } catch { /* ignore */ }
  }, [large]);
  return (
    <button
      type="button"
      className="text-toggle"
      aria-pressed={large}
      onClick={() => setLarge((v) => !v)}
      title={large ? 'Use normal text size' : 'Use larger text'}
    >
      <span aria-hidden="true">A<span className="big-a">A</span></span>
      <span className="sr-only">Larger text</span>
    </button>
  );
}

export function Notice({ tone = 'info', children, action }) {
  return (
    <div className={`notice ${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <div>{children}</div>
      {action}
    </div>
  );
}

export function ErrorText({ error }) {
  if (!error) return null;
  return <p className="error-text" role="alert">{error.message || String(error)}</p>;
}

export function Loading({ label = 'Loading…' }) {
  return <p className="loading" role="status">{label}</p>;
}

export function Avatar({ name, specialty, size = 56 }) {
  return (
    <span className={`avatar ${specialty || ''}`} style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function Stars({ value, count, size = 'md' }) {
  if (value == null) return <span className="stars-none">No ratings yet</span>;
  const full = Math.round(value);
  return (
    <span className={`stars ${size}`} aria-label={`Rated ${value} out of 5${count != null ? ` from ${count} reviews` : ''}`}>
      <span aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= full ? 'on' : ''}>★</span>)}
      </span>
      <span className="stars-num">{Number(value).toFixed(1)}</span>
      {count != null && <span className="stars-count">({count})</span>}
    </span>
  );
}

export function StatusBadge({ status, doctorView }) {
  return <span className={`badge st-${status}`}>{(doctorView ? STATUS_DOCTOR : STATUS)[status] || status}</span>;
}

export function Steps({ steps, current }) {
  return (
    <ol className="stepper" aria-label="Booking progress">
      {steps.map((s, i) => (
        <li key={s} className={i < current ? 'done' : i === current ? 'current' : ''} aria-current={i === current ? 'step' : undefined}>
          <span className="step-num">{i + 1}</span>
          <span className="step-label">{s}</span>
        </li>
      ))}
    </ol>
  );
}

export function LocalitySelect({ id, value, onChange, required }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} required={required}>
      <option value="">Choose a locality</option>
      <optgroup label="Malta">
        {LOCALITIES.filter((l) => !l.name.includes('Gozo')).map((l) => <option key={l.name}>{l.name}</option>)}
      </optgroup>
      <optgroup label="Gozo">
        {LOCALITIES.filter((l) => l.name.includes('Gozo')).map((l) => <option key={l.name}>{l.name}</option>)}
      </optgroup>
    </select>
  );
}

// ---------- Map of Malta (real map: OpenStreetMap via Leaflet) ----------

const MALTA_BOUNDS = [[35.8, 14.18], [36.085, 14.58]];
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const CAR = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11a2 2 0 0 1 2 2v4h-2v1.5a1.5 1.5 0 0 1-3 0V17H8v1.5a1.5 1.5 0 0 1-3 0V17H3v-4a2 2 0 0 1 2-2zm2.2 0h9.6l-1.2-3.3a.5.5 0 0 0-.5-.2h-6.2a.5.5 0 0 0-.5.2zM6.5 15a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4zm11 0a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z"/></svg>';
const HOUSE = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z"/></svg>';

const pinIcon = (p, { selected, moving }) => L.divIcon({
  className: 'map-pin-wrap',
  html: `<span class="map-pin ${p.specialty || 'gp'}${p.online === false ? ' off' : ' on'}${selected ? ' sel' : ''}${moving ? ' moving' : ''}">${moving ? CAR : p.specialty === 'physio' ? 'P' : 'G'}</span>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});
const homeIcon = () => L.divIcon({ className: 'map-pin-wrap', html: `<span class="map-home">${HOUSE}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] });

// Road route between two points (OSRM, free OpenStreetMap router). Falls back to a straight line.
const roadCache = new Map();
function roadPath(from, to) {
  const k = [from.lat, from.lng, to.lat, to.lng].map((n) => Number(n).toFixed(4)).join(',');
  if (!roadCache.has(k)) {
    roadCache.set(k, fetch(`https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const c = j?.routes?.[0]?.geometry?.coordinates;
        return c?.length ? [[from.lat, from.lng], ...c.map(([lng, lat]) => [lat, lng]), [to.lat, to.lng]] : null;
      })
      .catch(() => null));
  }
  return roadCache.get(k);
}

/** Point at fraction p (0..1) of the path length, plus the path travelled so far. */
function along(path, p) {
  if (path.length < 2) return { pos: path[0], done: path };
  const seg = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const d = Math.hypot(path[i][0] - path[i - 1][0], (path[i][1] - path[i - 1][1]) * 0.81);
    seg.push(d); total += d;
  }
  let target = total * p;
  for (let i = 0; i < seg.length; i++) {
    if (target <= seg[i] || i === seg.length - 1) {
      const t = seg[i] ? Math.min(1, target / seg[i]) : 1;
      const a = path[i]; const b = path[i + 1];
      const pos = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      return { pos, done: [...path.slice(0, i + 1), pos] };
    }
    target -= seg[i];
  }
  return { pos: path[path.length - 1], done: path };
}

function animate(movers) {
  const now = Date.now();
  for (const m of movers) {
    const { pos, done } = along(m.path, tripProgress(m.trip, now));
    m.marker.setLatLng(pos);
    m.done.setLatLngs(done);
  }
}

/**
 * Real map of Malta and Gozo.
 * pins:  [{id, lat, lng, specialty, online, label, trip?}] — a pin with a trip drives to its visit
 * home:  {lat, lng} visit address
 * route: {from:{lat,lng}, to:{lat,lng}, startAt, durationMs} live tracking of one doctor
 * trip:  {from, to, startAt, durationMs}; travel runs DEMO_SPEED times faster than real life.
 */
export function MaltaMap({ pins = [], home, route, selectedId, onSelect, label = 'Map of Malta and Gozo', className = '', zoom = false }) {
  const el = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const movers = useRef([]);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const fitted = useRef('');
  const frame = useRef({ bounds: MALTA_BOUNDS, opts: {} }); // what the map should show after a resize

  useEffect(() => {
    const map = L.map(el.current, {
      scrollWheelZoom: false,
      dragging: !L.Browser.mobile,
      tap: false,
      minZoom: 9,
      maxBounds: [[35.5, 13.8], [36.4, 15]],
      zoomSnap: 0.25,
    });
    L.tileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(map);
    map.fitBounds(MALTA_BOUNDS);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    const ro = new ResizeObserver(() => { map.invalidateSize(); map.fitBounds(frame.current.bounds, frame.current.opts); });
    ro.observe(el.current);
    const timer = setInterval(() => animate(movers.current), 200);
    return () => { clearInterval(timer); ro.disconnect(); map.remove(); };
  }, []);

  const key = JSON.stringify([
    pins.map((p) => [p.id, p.lat, p.lng, p.online, p.specialty, p.label, p.trip]),
    home, route, selectedId, !!onSelect,
  ]);
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    layer.clearLayers();
    movers.current = [];
    const pts = [];
    let alive = true;

    const addMover = (trip, marker) => {
      const straight = [[trip.from.lat, trip.from.lng], [trip.to.lat, trip.to.lng]];
      const rest = L.polyline(straight, { color: '#0a3d2e', weight: 4, opacity: 0.35, dashArray: '6 8', interactive: false }).addTo(layer);
      const done = L.polyline([], { color: '#13915f', weight: 5, opacity: 0.9, interactive: false }).addTo(layer);
      L.marker(straight[1], { icon: homeIcon(), keyboard: false, interactive: false }).addTo(layer);
      const m = { trip, marker, path: straight, done };
      movers.current.push(m);
      pts.push(...straight);
      roadPath(trip.from, trip.to).then((road) => {
        if (!alive || !road) return;
        m.path = road;
        rest.setLatLngs(road);
        animate([m]);
      });
    };

    for (const p of pins) {
      const interactive = !!onSelectRef.current;
      const marker = L.marker([p.lat, p.lng], {
        icon: pinIcon(p, { selected: p.id === selectedId, moving: !!p.trip }),
        title: p.label, alt: p.label, keyboard: interactive, interactive,
        zIndexOffset: p.id === selectedId ? 1000 : p.trip ? 500 : 0,
      }).addTo(layer);
      if (interactive) marker.on('click', () => onSelectRef.current?.(p.id));
      pts.push([p.lat, p.lng]);
      if (p.trip) addMover(p.trip, marker);
    }
    if (route) {
      const marker = L.marker([route.from.lat, route.from.lng], {
        icon: pinIcon({ specialty: route.specialty }, { moving: true }), title: 'Doctor', keyboard: false, interactive: false, zIndexOffset: 800,
      }).addTo(layer);
      addMover(route, marker);
    } else if (home) {
      L.marker([home.lat, home.lng], { icon: homeIcon(), title: 'Visit address', keyboard: false, interactive: false }).addTo(layer);
      pts.push([home.lat, home.lng]);
    }
    animate(movers.current);

    // Zoomed maps frame the visit; refit only when the framed points change, not on every tick.
    if (zoom && pts.length) {
      const fitKey = JSON.stringify(pts.map((x) => x.map((n) => n.toFixed(3))));
      if (fitted.current !== fitKey) {
        fitted.current = fitKey;
        frame.current = { bounds: pts, opts: { padding: [36, 36], maxZoom: 15 } };
        map.fitBounds(pts, frame.current.opts);
      }
    }
    return () => { alive = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={el} className={`malta-map ${className}`} role="region" aria-label={label} />;
}

/** Street name for a point (OpenStreetMap Nominatim). Returns null if nothing useful is found. */
export async function reverseAddress(lat, lng) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=en&lat=${lat}&lon=${lng}`);
    if (!r.ok) return null;
    const j = await r.json();
    const a = j.address || {};
    const street = [a.house_number, a.road || a.pedestrian || a.footway].filter(Boolean).join(' ');
    return street || j.name || a.neighbourhood || null;
  } catch { return null; }
}

/**
 * Tap or click the map to drop the visit pin; drag it to adjust.
 * value: {lat, lng} or null; onPick({lat, lng})
 */
export function LocationPicker({ value, onPick, label = 'Map: tap where the doctor should come' }) {
  const el = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  useEffect(() => {
    const map = L.map(el.current, { scrollWheelZoom: false, tap: false, minZoom: 9, maxBounds: [[35.5, 13.8], [36.4, 15]], zoomSnap: 0.25 });
    L.tileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(map);
    if (value) map.setView([value.lat, value.lng], 15); else map.fitBounds(MALTA_BOUNDS);
    map.on('click', (e) => onPickRef.current({ lat: e.latlng.lat, lng: e.latlng.lng }));
    mapRef.current = map;
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el.current);
    return () => { ro.disconnect(); map.remove(); markerRef.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !value) return;
    const at = [value.lat, value.lng];
    if (!markerRef.current) {
      markerRef.current = L.marker(at, { icon: homeIcon(), draggable: true, title: 'Visit address. Drag to move it.', alt: 'Visit address' }).addTo(map);
      markerRef.current.on('dragend', () => {
        const p = markerRef.current.getLatLng();
        onPickRef.current({ lat: p.lat, lng: p.lng });
      });
    } else {
      markerRef.current.setLatLng(at);
    }
    if (!map.getBounds().pad(-0.15).contains(at)) map.setView(at, Math.max(map.getZoom(), 15));
  }, [value?.lat, value?.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={el} className="malta-map picker" role="region" aria-label={label} />;
}

// ---------- Payment (m-commerce) ----------

export function PaymentForm({ cta, onPay, busy }) {
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvc: '' });
  const set = (k) => (e) => {
    let v = e.target.value;
    if (k === 'number') v = v.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
    if (k === 'expiry') {
      v = v.replace(/\D/g, '').slice(0, 4);
      if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
    }
    if (k === 'cvc') v = v.replace(/\D/g, '').slice(0, 4);
    setCard((c) => ({ ...c, [k]: v }));
  };
  return (
    <form className="pay-form" onSubmit={(e) => { e.preventDefault(); onPay(card); }}>
      <div className="field">
        <label htmlFor="cc-name">Name on card</label>
        <input id="cc-name" autoComplete="cc-name" value={card.name} onChange={set('name')} required />
      </div>
      <div className="field">
        <label htmlFor="cc-number">Card number</label>
        <input id="cc-number" autoComplete="cc-number" inputMode="numeric" placeholder="1234 5678 9012 3456" value={card.number} onChange={set('number')} required />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="cc-exp">Expiry</label>
          <input id="cc-exp" autoComplete="cc-exp" inputMode="numeric" placeholder="MM/YY" value={card.expiry} onChange={set('expiry')} required />
        </div>
        <div className="field">
          <label htmlFor="cc-cvc">Security code</label>
          <input id="cc-cvc" autoComplete="cc-csc" inputMode="numeric" placeholder="123" value={card.cvc} onChange={set('cvc')} required />
        </div>
      </div>
      <p className="hint test-hint">
        Prototype in test mode, no real money is taken. Use <strong>4242 4242 4242 4242</strong> with any future date.
        The card 4000 0000 0000 0002 shows what happens when a bank declines.
      </p>
      <button className="btn primary lg block" disabled={busy}>{busy ? 'Processing payment…' : cta}</button>
      <p className="hint secure">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H5v12h14V10h-2V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3z" /></svg>
        Only the last 4 digits of your card are stored.
      </p>
    </form>
  );
}

export function PriceSummary({ quote }) {
  if (!quote) return null;
  return (
    <dl className="price-summary">
      <div><dt>Consultation</dt><dd>{euro(quote.base)}</dd></div>
      {quote.serviceFee > 0 && <div><dt>Booking fee (10%)</dt><dd>{euro(quote.serviceFee)}</dd></div>}
      {quote.discount > 0 && <div className="saving"><dt>Plan discount</dt><dd>−{euro(quote.discount)}</dd></div>}
      <div className="total"><dt>Total</dt><dd>{euro(quote.total)}</dd></div>
    </dl>
  );
}
