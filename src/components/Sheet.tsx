// Sheet — iOS bottom sheet: grabber, drag-to-dismiss, scrim tap to dismiss. §5.12, §7.5
import type { ReactNode } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { sheetSpring } from '../theme/tokens';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** Sheet height in pt (sharing sheet frame 231:4943 is 402×496). */
  height?: number;
  'aria-label': string;
  children: ReactNode;
}

export function Sheet({ open, onClose, height = 496, children, ...rest }: SheetProps) {
  const controls = useDragControls();
  return (
    <AnimatePresence>
      {open && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 50 }}>
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: 'absolute', inset: 0, background: 'var(--scrim)' }}
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={rest['aria-label']}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={sheetSpring}
            drag="y"
            dragListener={false}
            dragControls={controls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 1 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > height * 0.3 || info.velocity.y > 500) onClose();
            }}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height, // frame 231:4943 is 496 tall in total (safe-area padding sits inside it)
              paddingBottom: 'var(--bottom-inset)',
              // Measured from 231:4943: fill #121212, top radius ~20, 1px hairline.
              // The frame's rim is brightest at the corners (gradient stroke); approximated with a flat hairline.
              background: 'var(--bg)',
              borderTopLeftRadius: 'var(--r-20)',
              borderTopRightRadius: 'var(--r-20)',
              border: '1px solid rgb(255 255 255 / 0.1)',
              borderBottom: 'none',
              overflow: 'hidden',
            }}
          >
            <div
              onPointerDown={(e) => controls.start(e)}
              style={{ height: 30, display: 'flex', justifyContent: 'center', alignItems: 'center', touchAction: 'none', cursor: 'grab' }}
            >
              {/* grabber measured 38×4 at y14 */}
              <span style={{ width: 38, height: 4, borderRadius: 2, background: 'rgb(255 255 255 / 0.22)' }} />
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
