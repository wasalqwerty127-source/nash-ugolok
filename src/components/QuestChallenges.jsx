import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { APP_CONFIG } from "../config";
import { playSound } from "../utils/sound";
import { triggerHaptic } from "../utils/telegram";

// 1. Зажать фонарик на 2 секунды
function LanternChallenge({ onSuccess }) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!holding || doneRef.current) return;
    const started = Date.now() - (progress / 100) * 2000;
    const timer = setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - started) / 2000) * 100));
      setProgress(pct);
      if (pct >= 100 && !doneRef.current) {
        doneRef.current = true;
        clearInterval(timer);
        playSound("stepComplete");
        triggerHaptic([20, 30, 20]);
        onSuccess();
      }
    }, 45);
    return () => clearInterval(timer);
  }, [holding, onSuccess]);

  const startHold = (e) => {
    e.preventDefault();
    if (doneRef.current) return;
    playSound("tap");
    triggerHaptic(14);
    setHolding(true);
  };

  const stopHold = () => {
    if (doneRef.current) return;
    setHolding(false);
    setProgress(0);
  };

  return (
    <div className="flex flex-col items-center gap-4 py-2 text-center">
      <p className="text-xs leading-relaxed text-[#7E6372]">
        Зажми и удерживай фонарик 2 секунды, чтобы зажечь вечерний свет и гирлянду в комнате.
      </p>

      <motion.button
        type="button"
        onPointerDown={startHold}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        animate={holding ? { scale: 1.07 } : { scale: 1 }}
        className="relative flex h-28 w-28 select-none touch-none items-center justify-center rounded-full bg-gradient-to-b from-[#FFF3CE] to-[#F7C68E] text-5xl shadow-[0_12px_28px_rgba(235,172,102,0.45)] ring-4 ring-white"
      >
        🏮
      </motion.button>

      <div className="w-full max-w-[220px]">
        <div className="h-3 overflow-hidden rounded-full bg-[#EFE0E8]">
          <div
            style={{ width: `${progress}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#F6BE7C] to-[#EB8CA8] transition-all duration-75"
          />
        </div>
        <p className="mt-1.5 text-[11px] font-bold text-[#9C6C7D]">
          {holding ? `Зажигаем... ${progress}%` : "Удерживай пальцем"}
        </p>
      </div>
    </div>
  );
}

// 2. Настройка идеальной температуры
function ThermostatChallenge({ onSuccess }) {
  const [temp, setTemp] = useState(14);
  const isCozy = temp >= 22 && temp <= 24;

  const statusText =
    temp < 22
      ? "Бррр, слишком холодно! Кутаемся в три одеяла ❄️"
      : temp > 24
        ? "Ой, уже слишком жарко! Срочно нужен ветерок 🥵"
        : "Идеально тепло и уютно! То, что нужно 🤍";

  const handleConfirm = () => {
    if (!isCozy) {
      playSound("oops");
      triggerHaptic(18);
      return;
    }
    playSound("stepComplete");
    triggerHaptic([20, 30, 20]);
    onSuccess();
  };

  return (
    <div className="flex flex-col items-center gap-4 py-2 text-center">
      <div
        className={`flex h-20 w-20 items-center justify-center rounded-3xl text-2xl font-extrabold shadow-inner transition-colors ${
          temp < 22
            ? "bg-[#E4F0FF] text-[#4C78A8]"
            : temp > 24
              ? "bg-[#FFE8E0] text-[#C45D47]"
              : "bg-[#FFF3DC] text-[#A86B38]"
        }`}
      >
        {temp}°C
      </div>

      <p className="min-h-[34px] text-xs font-semibold leading-relaxed text-[#6E5262]">
        {statusText}
      </p>

      <input
        type="range"
        min={12}
        max={32}
        value={temp}
        onChange={(e) => {
          setTemp(Number(e.target.value));
          playSound("tap");
        }}
        className="w-full accent-[#DF83A3]"
      />

      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={handleConfirm}
        className={`w-full rounded-2xl py-3 text-sm font-bold text-white shadow-md transition-opacity ${
          isCozy
            ? "bg-gradient-to-r from-[#F0A0B8] to-[#DB7E9E]"
            : "bg-[#C7B3BE] opacity-75"
        }`}
      >
        {isCozy ? "Сохранить уют ✨" : "Поймай идеальную температуру"}
      </motion.button>
    </div>
  );
}

// 3. Погладить плюшевого котика 5 раз
function PlushChallenge({ onSuccess }) {
  const TARGET = 5;
  const [pets, setPets] = useState(0);
  const doneRef = useRef(false);

  const handlePet = () => {
    if (doneRef.current) return;
    playSound("purr");
    triggerHaptic(18);
    const next = pets + 1;
    setPets(next);
    if (next >= TARGET) {
      doneRef.current = true;
      setTimeout(() => {
        playSound("stepComplete");
        triggerHaptic([20, 30, 20]);
        onSuccess();
      }, 280);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 py-2 text-center">
      <p className="text-xs leading-relaxed text-[#7E6372]">
        Погладь плюшевого котика 5 раз подряд, чтобы наполнить его теплом.
      </p>

      <motion.button
        type="button"
        whileTap={{ scale: 0.9 }}
        onClick={handlePet}
        className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-gradient-to-b from-[#FFF5EB] to-[#FBDDE6] text-6xl shadow-lg ring-4 ring-white"
      >
        🧸
      </motion.button>

      <div className="flex items-center gap-2">
        {Array.from({ length: TARGET }).map((_, i) => (
          <span
            key={i}
            className={`text-xl transition-transform ${
              i < pets ? "scale-110 opacity-100" : "scale-90 opacity-25"
            }`}
          >
            💗
          </span>
        ))}
      </div>
      <p className="text-[11px] font-bold text-[#9C6C7D]">
        Объятий: {pets} из {TARGET}
      </p>
    </div>
  );
}

// 4. Поймать 5 светлячков в ночном окне
function FirefliesChallenge({ onSuccess }) {
  const TARGET = 5;
  const [caught, setCaught] = useState(0);
  const [bugs, setBugs] = useState([
    { id: 1, x: 24, y: 34 },
    { id: 2, x: 70, y: 28 },
    { id: 3, x: 48, y: 68 }
  ]);
  const doneRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setBugs((prev) =>
        prev.map((b) => ({
          ...b,
          x: 15 + Math.random() * 70,
          y: 18 + Math.random() * 64
        }))
      );
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const catchBug = (id) => {
    if (doneRef.current) return;
    playSound("chime");
    triggerHaptic(16);
    const next = caught + 1;
    setCaught(next);
    setBugs((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, x: 15 + Math.random() * 70, y: 18 + Math.random() * 64 } : b
      )
    );
    if (next >= TARGET) {
      doneRef.current = true;
      setTimeout(() => {
        playSound("stepComplete");
        triggerHaptic([20, 30, 20]);
        onSuccess();
      }, 220);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 py-1 text-center">
      <p className="text-xs font-semibold text-[#7E6372]">
        Поймано светлячков: {caught} из {TARGET}
      </p>

      <div className="relative h-48 w-full overflow-hidden rounded-3xl bg-gradient-to-b from-[#171230] to-[#34295D] shadow-inner ring-2 ring-[#E8D8F0]">
        {bugs.map((bug) => (
          <motion.button
            key={bug.id}
            type="button"
            onClick={() => catchBug(bug.id)}
            animate={{ left: `${bug.x}%`, top: `${bug.y}%`, scale: [0.9, 1.2, 0.9] }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
            style={{ position: "absolute", transform: "translate(-50%, -50%)" }}
            className="flex h-12 w-12 items-center justify-center rounded-full"
            aria-label="Поймать светлячка"
          >
            <span className="h-4 w-4 rounded-full bg-[#FFF0A6] shadow-[0_0_18px_8px_rgba(255,233,140,0.85)]" />
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// 5. Выбрать 3 любимые вкусняшки среди смешных ловушек
const SNACK_OPTIONS = [
  { id: "kinder", label: "Киндер Буэно", emoji: "🍫", good: true },
  { id: "broccoli", label: "Варёная брокколи", emoji: "🥦", good: false },
  { id: "pringles", label: "Принглс", emoji: "🥔", good: true },
  { id: "onion", label: "Кипячёный лук", emoji: "🧅", good: false },
  { id: "adrenaline", label: "Ягодный Adrenaline", emoji: "⚡", good: true },
  { id: "celery", label: "Сырой сельдерей", emoji: "🥬", good: false }
];

function SnacksChallenge({ onSuccess }) {
  const [picked, setPicked] = useState([]);
  const [wrongMsg, setWrongMsg] = useState("");
  const doneRef = useRef(false);

  const handlePick = (item) => {
    if (doneRef.current || picked.includes(item.id)) return;
    if (!item.good) {
      playSound("oops");
      triggerHaptic([20, 20]);
      setWrongMsg(`${item.label}? Точно нет! Ищем твои настоящие любимки 😄`);
      return;
    }

    playSound("chime");
    triggerHaptic(16);
    setWrongMsg("");
    const next = [...picked, item.id];
    setPicked(next);

    if (next.length >= 3) {
      doneRef.current = true;
      setTimeout(() => {
        playSound("stepComplete");
        triggerHaptic([20, 30, 20]);
        onSuccess();
      }, 280);
    }
  };

  return (
    <div className="flex flex-col gap-3 py-1 text-center">
      <p className="text-xs leading-relaxed text-[#7E6372]">
        Выбери 3 твои настоящие любимые вкусняшки ({picked.length}/3):
      </p>

      <div className="grid grid-cols-2 gap-2">
        {SNACK_OPTIONS.map((item) => {
          const isSelected = picked.includes(item.id);
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => handlePick(item)}
              className={`flex items-center gap-2 rounded-2xl border p-3 text-left text-xs font-bold transition-all ${
                isSelected
                  ? "border-[#E38AA9] bg-[#FCE6EE] text-[#8E3F5B] shadow-sm"
                  : "border-[#EFE0E8] bg-white text-[#5A4250]"
              }`}
            >
              <span className="text-xl">{item.emoji}</span>
              <span className="leading-tight">{item.label}</span>
            </motion.button>
          );
        })}
      </div>

      {wrongMsg && (
        <p className="text-[11px] font-semibold text-[#C25E74]">{wrongMsg}</p>
      )}
    </div>
  );
}

// 6. Музыкальная шкатулка — повторить мелодию из 4 звёздочек
const MELODY = [0, 2, 1, 3];
const STARS = [
  { id: 0, label: "До", color: "from-[#F8B8CE] to-[#E687A8]" },
  { id: 1, label: "Ми", color: "from-[#D5BDF8] to-[#B08CEB]" },
  { id: 2, label: "Соль", color: "from-[#FCE0A6] to-[#EBB968]" },
  { id: 3, label: "До+", color: "from-[#AEE2D2] to-[#74BFA9]" }
];

function MusicBoxChallenge({ onSuccess }) {
  const [litStar, setLitStar] = useState(null);
  const [isDemo, setIsDemo] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [status, setStatus] = useState("Слушай и запоминай порядок звёздочек...");
  const timersRef = useRef([]);
  const doneRef = useRef(false);

  const clearAllTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  const playDemo = () => {
    clearAllTimers();
    setIsDemo(true);
    setStepIdx(0);
    setStatus("Слушай и запоминай порядок звёздочек...");

    MELODY.forEach((starId, i) => {
      const t1 = setTimeout(() => {
        setLitStar(starId);
        playSound("note", starId);
      }, 420 + i * 560);
      const t2 = setTimeout(() => {
        setLitStar(null);
      }, 420 + i * 560 + 340);
      timersRef.current.push(t1, t2);
    });

    const tEnd = setTimeout(() => {
      setIsDemo(false);
      setStatus("Твоя очередь! Повтори мелодию (0/4)");
    }, 420 + MELODY.length * 560 + 180);
    timersRef.current.push(tEnd);
  };

  useEffect(() => {
    playDemo();
    return () => clearAllTimers();
  }, []);

  const handleStarTap = (starId) => {
    if (isDemo || doneRef.current) return;
    playSound("note", starId);
    triggerHaptic(16);
    setLitStar(starId);
    const t = setTimeout(() => setLitStar(null), 220);
    timersRef.current.push(t);

    if (starId !== MELODY[stepIdx]) {
      playSound("oops");
      setStepIdx(0);
      setStatus("Упс, другая нотка! Попробуй снова или послушай ещё раз 🎵");
      return;
    }

    const next = stepIdx + 1;
    setStepIdx(next);
    if (next >= MELODY.length) {
      doneRef.current = true;
      setStatus("Идеально! Мелодия звучит ✨");
      const tWin = setTimeout(() => {
        playSound("stepComplete");
        triggerHaptic([20, 30, 20]);
        onSuccess();
      }, 360);
      timersRef.current.push(tWin);
    } else {
      setStatus(`Отлично! Продолжай (${next}/4)`);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 py-1 text-center">
      <p className="min-h-[32px] text-xs font-semibold text-[#7E6372]">{status}</p>

      <div className="grid grid-cols-2 gap-3 w-full max-w-[240px]">
        {STARS.map((s) => {
          const active = litStar === s.id;
          return (
            <motion.button
              key={s.id}
              type="button"
              disabled={isDemo}
              animate={active ? { scale: 1.1 } : { scale: 1 }}
              whileTap={!isDemo ? { scale: 0.93 } : undefined}
              onClick={() => handleStarTap(s.id)}
              className={`flex h-20 flex-col items-center justify-center rounded-3xl bg-gradient-to-br ${s.color} text-white shadow-md transition-all ${
                active ? "ring-4 ring-[#FFF3C4] brightness-110" : "opacity-85"
              }`}
            >
              <span className="text-2xl">⭐</span>
              <span className="mt-0.5 text-[11px] font-bold">{s.label}</span>
            </motion.button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={isDemo}
        onClick={playDemo}
        className="rounded-xl bg-[#F5E4EC] px-4 py-2 text-xs font-bold text-[#8E516A] disabled:opacity-45"
      >
        Послушать мелодию ещё раз 🎵
      </button>
    </div>
  );
}

// 7. Протереть запотевшее стекло рамки 3 раза
function PhotoChallenge({ onSuccess }) {
  const [wipes, setWipes] = useState(0);
  const [imgError, setImgError] = useState(false);
  const doneRef = useRef(false);

  const blurSteps = [
    "blur-xl scale-105 opacity-45",
    "blur-md scale-102 opacity-70",
    "blur-[2px] opacity-90",
    "blur-0 opacity-100"
  ];

  const handleWipe = () => {
    if (doneRef.current) return;
    playSound("chime");
    triggerHaptic(18);
    const next = Math.min(3, wipes + 1);
    setWipes(next);
    if (next >= 3) {
      doneRef.current = true;
      setTimeout(() => {
        playSound("stepComplete");
        triggerHaptic([20, 30, 20]);
        onSuccess();
      }, 520);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 py-1 text-center">
      <p className="text-xs leading-relaxed text-[#7E6372]">
        Стекло рамки слегка запотело. Нажми на него {Math.max(0, 3 - wipes)} раз(а), чтобы протереть кадр!
      </p>

      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={handleWipe}
        className="relative h-56 w-48 overflow-hidden rounded-3xl border-4 border-white bg-[#F6E4EC] shadow-xl"
      >
        {!imgError ? (
          <img
            src={APP_CONFIG.OUR_PHOTO_PATH}
            alt="Наше фото"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-all duration-500 ${blurSteps[wipes]}`}
          />
        ) : (
          <div className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#FCE6EE] to-[#EADAF5] p-4 transition-all duration-500 ${blurSteps[wipes]}`}>
            <span className="text-5xl">🤍</span>
            <p className="mt-2 text-xs font-bold text-[#7A4E66]">Наш любимый кадр</p>
          </div>
        )}

        {wipes < 3 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/30 backdrop-blur-[2px]">
            <span className="rounded-full bg-white/85 px-3 py-1.5 text-xs font-bold text-[#6E485B] shadow-sm">
              Протереть ({wipes}/3) ✨
            </span>
          </div>
        )}
      </motion.button>
    </div>
  );
}

// 8. Кодовый замок (1209 — пасхалка, 1409 — открытие конверта)
function LockChallenge({ step, onSuccess }) {
  const [code, setCode] = useState("");
  const [feedback, setFeedback] = useState("Подсказка: наша главная дата в сентябре 2026 (ДДММ)");
  const [isEaster, setIsEaster] = useState(false);
  const doneRef = useRef(false);

  const handleKey = (digit) => {
    if (doneRef.current || code.length >= 4) return;
    playSound("lockClick");
    triggerHaptic(14);
    const next = code + digit;
    setCode(next);

    if (next.length === 4) {
      const secret = step.secretCode || "1409";
      const easter = step.easterEggCode || "1209";

      if (next === secret) {
        doneRef.current = true;
        setIsEaster(false);
        setFeedback("Замок открыт! 🤍");
        playSound("unlock");
        triggerHaptic([20, 35, 20, 35]);
        setTimeout(() => onSuccess(), 450);
      } else if (next === easter) {
        playSound("chime");
        triggerHaptic([15, 25]);
        setIsEaster(true);
        setFeedback(step.easterEggText);
        setTimeout(() => setCode(""), 550);
      } else {
        playSound("oops");
        triggerHaptic([25, 20, 25]);
        setIsEaster(false);
        setFeedback("Не тот код — попробуй день и месяц в формате ДДММ 💡");
        setTimeout(() => setCode(""), 450);
      }
    }
  };

  const handleClear = () => {
    playSound("tap");
    setCode("");
  };

  const handleBack = () => {
    playSound("tap");
    setCode((prev) => prev.slice(0, -1));
  };

  return (
    <div className="flex flex-col items-center gap-3.5 py-1 text-center">
      <p
        className={`min-h-[38px] rounded-2xl px-3 py-2 text-xs font-semibold leading-relaxed ${
          isEaster
            ? "bg-[#FFF3DA] text-[#986428]"
            : "bg-[#F9EBF1] text-[#7D576A]"
        }`}
      >
        {feedback}
      </p>

      {/* 4 ячейки кода */}
      <div className="flex items-center gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex h-12 w-11 items-center justify-center rounded-2xl border-2 border-[#EBCAD7] bg-white text-lg font-extrabold text-[#573A4A] shadow-sm"
          >
            {code[i] || "•"}
          </div>
        ))}
      </div>

      {/* Цифровая клавиатура */}
      <div className="grid grid-cols-3 gap-2 w-full max-w-[236px]">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <motion.button
            key={d}
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => handleKey(d)}
            className="h-11 rounded-2xl bg-white text-base font-bold text-[#523B49] shadow-sm ring-1 ring-[#F0DCE5] active:bg-[#FCE8F0]"
          >
            {d}
          </motion.button>
        ))}
        <button
          type="button"
          onClick={handleClear}
          className="h-11 rounded-2xl bg-[#F5E4EC] text-xs font-bold text-[#8B556C]"
        >
          Сброс
        </button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={() => handleKey("0")}
          className="h-11 rounded-2xl bg-white text-base font-bold text-[#523B49] shadow-sm ring-1 ring-[#F0DCE5] active:bg-[#FCE8F0]"
        >
          0
        </motion.button>
        <button
          type="button"
          onClick={handleBack}
          className="h-11 rounded-2xl bg-[#F5E4EC] text-sm font-bold text-[#8B556C]"
        >
          ⌫
        </button>
      </div>
    </div>
  );
}

export default function QuestChallenges({ step, onSuccess }) {
  if (!step) return null;
  switch (step.id) {
    case "lantern":
      return <LanternChallenge onSuccess={onSuccess} />;
    case "thermostat":
      return <ThermostatChallenge onSuccess={onSuccess} />;
    case "plush":
      return <PlushChallenge onSuccess={onSuccess} />;
    case "fireflies":
      return <FirefliesChallenge onSuccess={onSuccess} />;
    case "snacks":
      return <SnacksChallenge onSuccess={onSuccess} />;
    case "musicbox":
      return <MusicBoxChallenge onSuccess={onSuccess} />;
    case "photo":
      return <PhotoChallenge onSuccess={onSuccess} />;
    case "lock":
      return <LockChallenge step={step} onSuccess={onSuccess} />;
    default:
      return null;
  }
}
