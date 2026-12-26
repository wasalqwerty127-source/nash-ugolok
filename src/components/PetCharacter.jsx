import React, { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const POSE_ANIMATE = {
  idle: { y: [0, -3, 0], rotate: 0, scaleX: 1, scaleY: [1, 1.025, 1] },
  happy: { y: [0, -10, 0], rotate: [0, -3, 3, 0], scaleX: 1.03, scaleY: 1.02 },
  scratch: { y: [0, -2, 0], rotate: [-2, 2, -2], scaleX: 1.04, scaleY: 0.97 },
  eating: { y: [0, -4, 0], rotate: [0, -2, 2, 0], scaleX: [1, 1.04, 1], scaleY: [1, 0.95, 1] },
  playing: { y: [0, -16, 0], rotate: [0, -5, 5, 0], scaleX: 1.02, scaleY: 1.04 },
  sit: { y: 4, rotate: 0, scaleX: 0.94, scaleY: 1.06 },
  lie: { y: 18, rotate: -18, scaleX: 1.07, scaleY: 0.92 },
  sleep: { y: 16, rotate: 0, scaleX: 1.08, scaleY: 0.86 },
  cold: { y: 2, x: [-2.5, 2.5, -2.5], rotate: 0, scaleX: 0.96, scaleY: 0.98 },
  hot: { y: 4, rotate: [-2.5, 2.5, -2.5], scaleX: 1.04, scaleY: 0.96 }
};

function getPoseTransition(mood) {
  if (mood === "cold") return { duration: 0.24, repeat: Infinity, ease: "linear" };
  if (mood === "playing") return { duration: 0.55, repeat: Infinity, ease: "easeInOut" };
  if (mood === "eating" || mood === "scratch") return { duration: 0.45, repeat: Infinity, ease: "easeInOut" };
  if (mood === "idle" || mood === "hot") return { duration: 2.8, repeat: Infinity, ease: "easeInOut" };
  return { type: "spring", stiffness: 240, damping: 20 };
}

function AccessoryLayer({ accessory }) {
  if (accessory === "bow") {
    return (
      <g transform="translate(132, 45) rotate(14)">
        <ellipse cx="-10" cy="0" rx="10" ry="7" fill="#F289A9" />
        <ellipse cx="10" cy="0" rx="10" ry="7" fill="#F289A9" />
        <circle cx="0" cy="0" r="4.5" fill="#FFCADB" />
      </g>
    );
  }
  if (accessory === "glasses") {
    return (
      <g>
        <rect x="64" y="88" width="28" height="19" rx="9" fill="#3B2E46" opacity="0.88" stroke="#F8D5E0" strokeWidth="2.2" />
        <rect x="108" y="88" width="28" height="19" rx="9" fill="#3B2E46" opacity="0.88" stroke="#F8D5E0" strokeWidth="2.2" />
        <path d="M92 96 Q100 92 108 96" fill="none" stroke="#F8D5E0" strokeWidth="2.4" />
        <line x1="70" y1="93" x2="77" y2="93" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        <line x1="114" y1="93" x2="121" y2="93" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      </g>
    );
  }
  if (accessory === "scarf") {
    return (
      <g>
        <path
          d="M66 130 Q100 144 134 130 Q138 142 130 147 Q100 158 70 147 Q62 142 66 130 Z"
          fill="#E889A4"
        />
        <rect x="112" y="139" width="15" height="26" rx="7" fill="#F2A4BA" />
        <line x1="115" y1="158" x2="124" y2="158" stroke="#FFF1F5" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }
  if (accessory === "crown") {
    return (
      <g transform="translate(100, 34) rotate(-5)">
        <path
          d="M-22 14 L-26 -8 L-10 4 L0 -14 L10 4 L26 -8 L22 14 Z"
          fill="#FFD77A"
          stroke="#E5A843"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="4" r="3" fill="#F48AA8" />
        <circle cx="-12" cy="7" r="2.2" fill="#FFF7DF" />
        <circle cx="12" cy="7" r="2.2" fill="#FFF7DF" />
      </g>
    );
  }
  return null;
}

export default function PetCharacter({
  mood = "idle",
  accessory = "none",
  petName = "Котик",
  onTap,
  onScratch,
  jumpOffset = { x: 0, y: 0 }
}) {
  const dragRef = useRef({ down: false, dist: 0, lastX: 0, lastY: 0, scratched: false, lastEmit: 0 });

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { down: true, dist: 0, lastX: e.clientX, lastY: e.clientY, scratched: false, lastEmit: 0 };
  };

  const handlePointerMove = (e) => {
    const state = dragRef.current;
    if (!state.down) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.dist += Math.hypot(dx, dy);
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    const now = Date.now();
    if (state.dist > 34 && now - state.lastEmit > 520) {
      state.scratched = true;
      state.dist = 0;
      state.lastEmit = now;
      onScratch?.();
    }
  };

  const handlePointerUp = () => {
    const state = dragRef.current;
    if (state.down && !state.scratched) {
      onTap?.();
    }
    state.down = false;
  };

  const isClosedEyes = mood === "happy" || mood === "scratch" || mood === "sleep" || mood === "lie";
  const showHearts = mood === "happy" || mood === "scratch";

  return (
    <motion.div
      animate={{ x: jumpOffset.x || 0, y: jumpOffset.y || 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { dragRef.current.down = false; }}
      role="button"
      aria-label={`Погладить питомца ${petName}`}
      className="relative flex h-44 w-44 md:h-48 md:w-48 cursor-pointer select-none touch-none items-center justify-center"
    >
      {/* Эффекты поверх котика */}
      <AnimatePresence>
        {showHearts && (
          <motion.span
            key="pet-hearts"
            initial={{ opacity: 0, y: 8, scale: 0.7 }}
            animate={{ opacity: [0, 1, 0], y: -24, scale: 1.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, repeat: Infinity }}
            className="pointer-events-none absolute -top-1 right-3 text-xl"
          >
            💗
          </motion.span>
        )}
        {mood === "sleep" && (
          <motion.span
            key="pet-zzz"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: [0.2, 1, 0.2], y: [-2, -16, -2] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.2, repeat: Infinity }}
            className="pointer-events-none absolute top-0 right-2 text-base font-bold text-[#DCD0FF]"
          >
            zZz
          </motion.span>
        )}
        {mood === "cold" && (
          <motion.span
            key="pet-cold"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.5, 1, 0.5], y: [0, -6, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="pointer-events-none absolute top-1 left-2 text-xl"
          >
            ❄️
          </motion.span>
        )}
        {mood === "hot" && (
          <motion.span
            key="pet-hot"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.5, 1, 0.5], y: [0, -6, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="pointer-events-none absolute top-1 right-2 text-xl"
          >
            💧
          </motion.span>
        )}
      </AnimatePresence>

      <motion.svg
        viewBox="0 0 200 200"
        className="h-full w-full drop-shadow-[0_14px_20px_rgba(98,66,88,0.22)]"
        animate={POSE_ANIMATE[mood] || POSE_ANIMATE.idle}
        transition={getPoseTransition(mood)}
      >
        <defs>
          <radialGradient id="cat-fur" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFF9F2" />
            <stop offset="68%" stopColor="#FCE7D6" />
            <stop offset="100%" stopColor="#F2CEB8" />
          </radialGradient>
        </defs>

        {/* Тень на полу */}
        <ellipse cx="100" cy="180" rx="54" ry="11" fill="#5D4258" opacity="0.16" />

        {/* Хвостик */}
        <motion.path
          d="M144 156 C174 152 180 120 164 108"
          fill="none"
          stroke="#F4D3BD"
          strokeWidth="13"
          strokeLinecap="round"
          animate={
            mood === "sleep"
              ? { rotate: 0 }
              : { rotate: mood === "playing" ? [-14, 16, -14] : [-6, 8, -6] }
          }
          transition={{ duration: mood === "playing" ? 0.55 : 2.4, repeat: Infinity, ease: "easeInOut" }}
          style={{ originX: "144px", originY: "156px" }}
        />

        {/* Тельце */}
        <ellipse cx="100" cy="144" rx="46" ry="37" fill="url(#cat-fur)" />
        <ellipse cx="100" cy="150" rx="28" ry="22" fill="#FFFDF9" opacity="0.82" />

        {/* Ушки */}
        <path d="M58 84 L50 42 L86 64 Z" fill="#F6D7C2" stroke="#EBC3AA" strokeWidth="2" strokeLinejoin="round" />
        <path d="M142 84 L150 42 L114 64 Z" fill="#F6D7C2" stroke="#EBC3AA" strokeWidth="2" strokeLinejoin="round" />
        <path d="M62 77 L58 52 L79 65 Z" fill="#F7B7C7" />
        <path d="M138 77 L142 52 L121 65 Z" fill="#F7B7C7" />

        {/* Голова */}
        <ellipse cx="100" cy="94" rx="50" ry="43" fill="url(#cat-fur)" />

        {/* Полоски на лбу */}
        <path d="M92 56 L94 67 M100 54 L100 68 M108 56 L106 67" stroke="#E5B698" strokeWidth="3.2" strokeLinecap="round" />

        {/* Щёчки */}
        <ellipse cx="67" cy="106" rx="9" ry="5.5" fill="#F5A3B8" opacity={mood === "hot" ? 0.85 : 0.55} />
        <ellipse cx="133" cy="106" rx="9" ry="5.5" fill="#F5A3B8" opacity={mood === "hot" ? 0.85 : 0.55} />

        {/* Глазки */}
        {isClosedEyes ? (
          <g stroke="#4D3947" strokeWidth="3.4" strokeLinecap="round" fill="none">
            <path d={mood === "sleep" ? "M71 97 Q80 104 89 97" : "M71 98 Q80 90 89 98"} />
            <path d={mood === "sleep" ? "M111 97 Q120 104 129 97" : "M111 98 Q120 90 129 98"} />
          </g>
        ) : (
          <g>
            <circle cx="80" cy="96" r="6.8" fill="#463342" />
            <circle cx="120" cy="96" r="6.8" fill="#463342" />
            <circle cx="77.8" cy="93.5" r="2.3" fill="#FFFFFF" />
            <circle cx="117.8" cy="93.5" r="2.3" fill="#FFFFFF" />
          </g>
        )}

        {/* Носик и ротик */}
        <path d="M96 104 L104 104 L100 109 Z" fill="#E88DA4" />
        {mood === "eating" || mood === "hot" ? (
          <ellipse cx="100" cy="115" rx="6" ry="5" fill="#E7879E" />
        ) : (
          <path d="M92 112 Q96 117 100 112 Q104 117 108 112" fill="none" stroke="#5D4454" strokeWidth="2.4" strokeLinecap="round" />
        )}

        {/* Усики */}
        <g stroke="#B89587" strokeWidth="1.8" strokeLinecap="round" opacity="0.65">
          <line x1="48" y1="100" x2="62" y2="103" />
          <line x1="46" y1="108" x2="62" y2="108" />
          <line x1="152" y1="100" x2="138" y2="103" />
          <line x1="154" y1="108" x2="138" y2="108" />
        </g>

        {/* Лапки */}
        <ellipse cx="78" cy={mood === "sit" ? 168 : 172} rx="12" ry="8" fill="#FFF7EE" stroke="#ECC8B2" strokeWidth="1.5" />
        <ellipse cx="122" cy={mood === "sit" ? 168 : 172} rx="12" ry="8" fill="#FFF7EE" stroke="#ECC8B2" strokeWidth="1.5" />

        {/* Аксессуары из гардероба */}
        <AccessoryLayer accessory={accessory} />
      </motion.svg>
    </motion.div>
  );
}
