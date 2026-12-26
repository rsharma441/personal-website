import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';

import { CATEGORIES, INTERESTS } from '@/constants/interests';
import { AXES, DANCE_RANK, VIEWS, ViewId, danceLayout, placeLabels, plotLayout } from '@/lib/mapLayout';
import { useReducedMotion } from '@/lib/useReducedMotion';

const BEAT_MS = 600; // 100 bpm
const CARD_W = 248;

type Props = { view: ViewId; onViewChange: (view: ViewId) => void };

export default function InterestMap({ view, onViewChange }: Props) {
  const plotRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [beat, setBeat] = useState(0);
  const reducedMotion = useReducedMotion();
  const dancing = view === 'dance';

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const measure = () =>
      setBox(prev =>
        prev?.w === el.clientWidth && prev.h === el.clientHeight
          ? prev
          : { w: el.clientWidth, h: el.clientHeight },
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setActive(null);
    setBeat(0);
    if (!dancing) return;
    plotRef.current?.scrollIntoView({ block: 'nearest' });
    if (reducedMotion) return;
    const timer = setInterval(() => setBeat(b => b + 1), BEAT_MS);
    return () => clearInterval(timer);
  }, [dancing, reducedMotion]);

  const { w, h } = box ?? { w: 0, h: 0 };
  const size = w < 600 ? 15 : 21;
  const { x: xKey, y: yKey } = VIEWS.find(v => v.id === view)!;

  const points = useMemo(() => {
    if (!w) return null;
    return xKey && yKey ? plotLayout(xKey, yKey, w, h, size) : danceLayout(w, h, beat, size);
  }, [xKey, yKey, w, h, size, beat]);

  const labels = useMemo(
    () => (points && !dancing ? placeLabels(points, w, h, size, category) : null),
    [points, dancing, w, h, size, category],
  );

  const isOn = (i: number) => !category || INTERESTS[i].category === category;
  const tabStop = active ?? INTERESTS.findIndex((_, i) => isOn(i));

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') return setActive(null);
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const n = INTERESTS.length;
    let next = tabStop;
    do next = (next + step + n) % n;
    while (!isOn(next));
    plotRef.current?.querySelector<HTMLElement>(`[data-i="${next}"]`)?.focus();
  }

  const card = active !== null && points && !dancing ? { ...INTERESTS[active], at: points[active] } : null;

  return (
    <div className="map">
      <div role="group" aria-label="Arrange the map by" className="map-views">
        {VIEWS.map(v => (
          <button
            key={v.id}
            type="button"
            className="map-view"
            aria-pressed={v.id === view}
            onClick={() => onViewChange(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div
        ref={plotRef}
        role="group"
        aria-label="Map of interests. Use the arrow keys to move between shapes."
        className={dancing ? 'map-plot is-dancing' : 'map-plot'}
        onMouseLeave={() => setActive(null)}
        onClick={e => { if (e.target === e.currentTarget) setActive(null); }}
        onKeyDown={onKeyDown}
      >
        {xKey && yKey && (
          <>
            <div aria-hidden className="axis axis-x" />
            <div aria-hidden className="axis axis-y" />
            <div className="axis-end is-left">{AXES[xKey].low}</div>
            <div className="axis-end is-right">{AXES[xKey].high}</div>
            <div className="axis-end is-top">{AXES[yKey].high}</div>
            <div className="axis-end is-bottom">{AXES[yKey].low}</div>
          </>
        )}

        {points && INTERESTS.map((d, i) => {
          const { color, path } = CATEGORIES[d.category];
          const side = active === i ? undefined : labels?.get(i);
          const turn = dancing ? beat * 90 * (DANCE_RANK[i] % 2 ? 1 : -1) : 0;
          return (
            <button
              key={d.name}
              type="button"
              data-i={i}
              className="shape"
              tabIndex={i === tabStop ? 0 : -1}
              aria-label={[d.name, d.category, d.examples].filter(Boolean).join(', ')}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              style={{
                width: size,
                height: size,
                opacity: isOn(i) ? 1 : 0.16,
                zIndex: active === i ? 20 : isOn(i) ? 2 : 1,
                transform: `translate(${points[i].x - size / 2}px, ${points[i].y - size / 2}px)`,
              }}
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                style={{ transform: `rotate(${turn}deg) scale(${active === i ? 1.5 : 1})` }}
              >
                <path d={path} fill={color} fillRule="evenodd" />
              </svg>
              {side && <span aria-hidden className={`shape-label is-${side}`}>{d.name}</span>}
            </button>
          );
        })}

        {card && (
          <div
            className="map-card"
            style={{
              width: CARD_W,
              left: Math.max(0, Math.min(w - CARD_W, card.at.x - CARD_W / 2)),
              ...(card.at.y > h - 130 ? { bottom: h - card.at.y + size } : { top: card.at.y + size }),
            }}
          >
            <strong>{card.name}</strong>
            <span>{card.examples ? `${card.category}: ${card.examples}` : card.category}</span>
          </div>
        )}
      </div>

      <div role="group" aria-label="Pick a category" className="map-categories">
        {Object.entries(CATEGORIES).map(([name, { color, path }]) => (
          <button
            key={name}
            type="button"
            className="map-category"
            aria-pressed={category === name}
            onClick={() => { setCategory(category === name ? null : name); setActive(null); }}
          >
            <svg aria-hidden viewBox="0 0 24 24"><path d={path} fill={color} fillRule="evenodd" /></svg>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
