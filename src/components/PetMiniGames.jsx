import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { playSound } from "../utils/sound";
import { triggerHaptic } from "../utils/telegram";

function randomPos() {
  return {
    x: 16 + Math.random() * 68,
    y: 22 + Math.random() * 56
  };
}

function YarnGame({ onComplete, onCancel, onPetJump }) {
  const TARGET = 5;
  const [caught, setCaught] = useState(0);
  const [pos, setPos] = useState(() => randomPos());
  const doneRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setPos(randomPos());
    }, 2300);
    return () => clearInterval(timer);
  }, []);

  const handleCatch = (e) => {
    e.stopPropagation();
    if (doneRef.current) return;
    playSound("pop");
    playSound("jump");
    triggerHaptic(18);
    onPetJump?.({ x: (pos.x - 50) * 1.1, y: -18 });

    const next = caught + 1;
    setCaught(next);
    if (next >= TARGET) {
      doneRef.current = true;
      playSound("win");
      triggerHaptic([20, 30, 20]);
      onComplete({
        game: "yarn",
        points: 2,
        summary: "Клубочек пойман 5 раз! Котик в восторге 🧶"
      });
    } else {
      setPos(randomPos());
    }
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between bg-[#251A36]/25 p-3 backdrop-blur-[1px]">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-[#5C4152] shadow-sm">
          🧶 Клубочек: {caught}/{TARGET}
        </span>
        <button
          type="button"
          onClick={onCancel}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-[#5C4152] shadow-sm"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <motion.button
        type="button"
        onClick={handleCatch}
        animate={{ left: `${pos.x}%`, top: `${pos.y}%`, rotate: [0, 20, -20, 0] }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        style={{ position: "absolute", transform: "translate(-50%, -50%)" }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FFE3EC]/90 text-3xl shadow-[0_8px_20px_rgba(214,114,148,0.45)] ring-2 ring-white active:scale-90"
      >
        🧶
      </motion.button>

      <p className="pointer-events-none text-center text-[11px] font-bold text-white drop-shadow">
        Нажимай на розовый клубочек!
      </p>
    </div>
  );
}

function LaserGame({ onComplete, onCancel, onPetJump }) {
  const TARGET = 7;
  const [hits, setHits] = useState(0);
  const [pos, setPos] = useState(() => randomPos());
  const doneRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setPos(randomPos());
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const handleHit = (e) => {
    e.stopPropagation();
    if (doneRef.current) return;
    playSound("pop");
    triggerHaptic(15);
    onPetJump?.({ x: (pos.x - 50) * 1.3, y: -12 });

    const next = hits + 1;
    setHits(next);
    if (next >= TARGET) {
      doneRef.current = true;
      playSound("win");
      triggerHaptic([20, 30, 20]);
      onComplete({
        game: "laser",
        points: 2,
        summary: "Огонёк лазера пойман 7 раз! Настоящий охотник 🔴"
      });
    } else {
      setPos(randomPos());
    }
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between bg-[#1D1430]/35 p-3 backdrop-blur-[1px]">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-[#5C4152] shadow-sm">
          🔴 Лазер: {hits}/{TARGET}
        </span>
        <button
          type="button"
          onClick={onCancel}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-[#5C4152] shadow-sm"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <motion.button
        type="button"
        onClick={handleHit}
        animate={{ left: `${pos.x}%`, top: `${pos.y}%`, scale: [0.9, 1.2, 0.9] }}
        transition={{ duration: 0.35 }}
        style={{ position: "absolute", transform: "translate(-50%, -50%)" }}
        className="flex h-12 w-12 items-center justify-center rounded-full"
        aria-label="Поймать лазер"
      >
        <span className="h-5 w-5 rounded-full bg-[#FF4D6D] shadow-[0_0_18px_8px_rgba(255,77,109,0.85)] ring-2 ring-[#FFD6DE]" />
      </motion.button>

      <p className="pointer-events-none text-center text-[11px] font-bold text-white drop-shadow">
        Лови красную точку, пока не убежала!
      </p>
    </div>
  );
}

const FALLING_POOL = [
  { emoji: "🐟", good: true },
  { emoji: "🍫", good: true },
  { emoji: "💗", good: true },
  { emoji: "🍪", good: true },
  { emoji: "👟", good: false },
  { emoji: "💧", good: false }
];

function TreatCatcherGame({ onComplete, onCancel, onPetJump }) {
  const [timeLeft, setTimeLeft] = useState(15);
  const [score, setScore] = useState(0);
  const [items, setItems] = useState([]);
  const scoreRef = useRef(0);
  const doneRef = useRef(false);
  const nextIdRef = useRef(1);

  useEffect(() => {
    const countdown = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(countdown);
          if (!doneRef.current) {
            doneRef.current = true;
            playSound("win");
            triggerHaptic([20, 30, 20]);
            const finalScore = scoreRef.current;
            setTimeout(() => {
              onComplete({
                game: "treats",
                points: finalScore >= 6 ? 3 : 2,
                summary: `Поймано вкусняшек: ${finalScore}! Котик доволен 🍫`
              });
            }, 150);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [onComplete]);

  useEffect(() => {
    const spawner = setInterval(() => {
      if (doneRef.current) return;
      const picked = FALLING_POOL[Math.floor(Math.random() * FALLING_POOL.length)];
      const now = Date.now();
      const id = nextIdRef.current++;
      const x = 14 + Math.random() * 72;

      setItems((prev) => [
        ...prev.filter((it) => now - it.createdAt < 2700),
        { id, x, emoji: picked.emoji, good: picked.good, createdAt: now }
      ]);
    }, 580);

    return () => clearInterval(spawner);
  }, []);

  const handleTapItem = (item, e) => {
    e.stopPropagation();
    if (doneRef.current) return;
    setItems((prev) => prev.filter((it) => it.id !== item.id));

    if (item.good) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      playSound("chime");
      triggerHaptic(15);
      onPetJump?.({ x: (item.x - 50) * 0.9, y: -14 });
    } else {
      scoreRef.current = Math.max(0, scoreRef.current - 1);
      setScore(scoreRef.current);
      playSound("oops");
      triggerHaptic([25, 20, 25]);
    }
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between overflow-hidden bg-[#221833]/30 p-3 backdrop-blur-[1px]">
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-[#5C4152] shadow-sm">
            🍫 Счёт: {score}
          </span>
          <span className="rounded-full bg-[#FFE8EF]/90 px-2.5 py-1 text-xs font-bold text-[#9C4966] shadow-sm">
            ⏱ {timeLeft}с
          </span>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-[#5C4152] shadow-sm"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {items.map((item) => (
        <motion.button
          key={item.id}
          type="button"
          onClick={(e) => handleTapItem(item, e)}
          initial={{ top: "-8%", opacity: 1, scale: 0.9 }}
          animate={{ top: "108%", opacity: 1, scale: 1.05 }}
          transition={{ duration: 2.5, ease: "linear" }}
          style={{ position: "absolute", left: `${item.x}%`, transform: "translateX(-50%)" }}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/75 text-2xl shadow-md active:scale-75"
        >
          {item.emoji}
        </motion.button>
      ))}

      <p className="pointer-events-none relative z-10 text-center text-[11px] font-bold text-white drop-shadow">
        Лови вкусняшки и не нажимай на тапок и капли!
      </p>
    </div>
  );
}

export default function PetMiniGames({ gameType, onComplete, onCancel, onPetJump }) {
  if (gameType === "yarn") {
    return <YarnGame onComplete={onComplete} onCancel={onCancel} onPetJump={onPetJump} />;
  }
  if (gameType === "laser") {
    return <LaserGame onComplete={onComplete} onCancel={onCancel} onPetJump={onPetJump} />;
  }
  if (gameType === "treats") {
    return <TreatCatcherGame onComplete={onComplete} onCancel={onCancel} onPetJump={onPetJump} />;
  }
  return null;
}
