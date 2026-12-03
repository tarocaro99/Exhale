// Tone dial track + draggable gold knob (Profile, §6.10). Value 0–1 persisted in useApp.
import { motion, useMotionValue } from 'framer-motion';
import { useApp } from '../../store/app';

const TRACK_W = 328; // frame x 35–363
const TRACK_H = 10;
const HIT = 44; // §7.3: hit area >= 44pt, visual knob unchanged

export function ToneDial() {
  const toneDial = useApp((s) => s.toneDial);
  const setToneDial = useApp((s) => s.setToneDial);
  const x = useMotionValue(toneDial * TRACK_W);

  return (
    <div style={{ position: 'relative', width: TRACK_W, height: TRACK_H }}>
      <div
        style={{ position: 'absolute', inset: 0, borderRadius: 'var(--r-circle)', background: 'var(--grad-tone-dial)' }}
        onPointerDown={(e) => {
          if (e.target !== e.currentTarget) return;
          const r = e.currentTarget.getBoundingClientRect();
          const v = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
          x.set(v * TRACK_W);
          setToneDial(v);
        }}
      />
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: TRACK_W }}
        dragElastic={0}
        dragMomentum={false}
        style={{
          x,
          position: 'absolute',
          left: -HIT / 2,
          top: TRACK_H / 2 - HIT / 2,
          width: HIT,
          height: HIT,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          touchAction: 'none',
          cursor: 'grab',
        }}
        onDrag={() => setToneDial(Math.min(1, Math.max(0, x.get() / TRACK_W)))}
        role="slider"
        aria-label="Tone dial"
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={toneDial}
      >
        {/* knob: gold waveform bars, ~14×22 centred on the track */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 1.5, height: 22 }}>
          {[8, 14, 22, 14, 8].map((h, i) => (
            <span key={i} style={{ width: 2, height: h, borderRadius: 1, background: 'var(--gold)', boxShadow: '0 0 4px var(--gold)' }} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
