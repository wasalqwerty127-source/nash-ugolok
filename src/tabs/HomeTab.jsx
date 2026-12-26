import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Cookie,
  Gamepad2,
  Lock,
  MessageCircleHeart,
  Moon,
  Pencil,
  Shirt,
  Sparkles,
  Sun,
  Wind,
  X
} from "lucide-react";
import { APP_CONFIG } from "../config";
import RoomScene from "../components/RoomScene";
import PetCharacter from "../components/PetCharacter";
import PetMiniGames from "../components/PetMiniGames";
import { playSound } from "../utils/sound";
import { sendTelegramNotification, triggerHaptic } from "../utils/telegram";

const PET_STORAGE_KEY = "nash_ugolok_pet_v2";
const NAME_SUGGESTIONS = ["Персик", "Буся", "Пушок", "Симба", "Моти"];

function loadPetState() {
  const fallback = {
    petName: null,
    energy: 84,
    happiness: 86,
    careScore: 0,
    accessory: "none",
    isSleeping: false,
    noteIndex: 0
  };

  try {
    const raw = localStorage.getItem(PET_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      petName: typeof parsed.petName === "string" && parsed.petName.trim() ? parsed.petName : null,
      energy: typeof parsed.energy === "number" ? parsed.energy : 84,
      happiness: typeof parsed.happiness === "number" ? parsed.happiness : 86,
      careScore: typeof parsed.careScore === "number" ? parsed.careScore : 0,
      accessory: typeof parsed.accessory === "string" ? parsed.accessory : "none",
      isSleeping: Boolean(parsed.isSleeping),
      noteIndex: typeof parsed.noteIndex === "number" ? parsed.noteIndex : 0
    };
  } catch {
    return fallback;
  }
}

function NamePetModal({ initialName, isFirstTime, onSave, onClose }) {
  const [value, setValue] = useState(initialName || "");

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = value.trim();
    if (!cleaned) return;
    onSave(cleaned);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={!isFirstTime ? onClose : undefined}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181128]/65 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-[2rem] border border-white/75 bg-gradient-to-b from-[#FFFDFB] to-[#FCEFF4] p-6 text-[#4A3846] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#B6768E]">
              {isFirstTime ? "Знакомство" : "Новое имя"}
            </p>
            <h3 className="mt-0.5 text-lg font-bold">
              Как назовём нашего малыша? 🐾
            </h3>
          </div>
          {!isFirstTime && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4E4EB] text-[#7D5E6E]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[#7E6372]">
          Выбери имя для нашего котика — оно сохранится в домике, а позже его всегда можно поменять.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          <input
            type="text"
            maxLength={18}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Например, Персик"
            className="w-full rounded-2xl border border-[#ECCAD6] bg-white px-4 py-3 text-sm font-semibold text-[#4A3846] outline-none focus:border-[#DF88A8]"
          />

          <div className="flex flex-wrap gap-1.5">
            {NAME_SUGGESTIONS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  playSound("tap");
                  setValue(name);
                }}
                className="rounded-xl bg-[#F9E6EE] px-2.5 py-1 text-xs font-semibold text-[#8E4E68] active:scale-95"
              >
                {name}
              </button>
            ))}
          </div>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            disabled={!value.trim()}
            className="mt-1 w-full rounded-2xl bg-gradient-to-r from-[#F0A0B8] to-[#DB7E9E] py-3 text-sm font-bold text-white shadow-md disabled:opacity-45"
          >
            Сохранить имя ✨
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function HomeTab({ timeOfDay }) {
  const isNight = timeOfDay === "night";
  const notes = APP_CONFIG.PET_NOTES;

  const [pet, setPet] = useState(loadPetState);
  const [mood, setMood] = useState(() => (loadPetState().isSleeping ? "sleep" : "idle"));
  const [bubbleText, setBubbleText] = useState(null);
  const [activePanel, setActivePanel] = useState(null);
  const [activeGame, setActiveGame] = useState(null);
  const [commandMode, setCommandMode] = useState(0);
  const [climateAlert, setClimateAlert] = useState(null);
  const [jumpOffset, setJumpOffset] = useState({ x: 0, y: 0 });
  const [isNameModalOpen, setIsNameModalOpen] = useState(() => !loadPetState().petName);

  const moodTimerRef = useRef(null);
  const bubbleTimerRef = useRef(null);
  const jumpTimerRef = useRef(null);

  const displayName = pet.petName || APP_CONFIG.DEFAULT_PET_NAME;

  const cardThemeClass = isNight
    ? "backdrop-blur-md bg-white/15 border border-white/25 glass-surface-night text-[#F9F4FF]"
    : "backdrop-blur-md bg-white/60 border border-white/55 glass-surface text-[#4A3B47]";

  useEffect(() => {
    try {
      localStorage.setItem(PET_STORAGE_KEY, JSON.stringify(pet));
    } catch {
      // Игнорируем ограничения приватного режима
    }
  }, [pet]);

  useEffect(() => {
    return () => {
      clearTimeout(moodTimerRef.current);
      clearTimeout(bubbleTimerRef.current);
      clearTimeout(jumpTimerRef.current);
    };
  }, []);

  // Во сне потихоньку восстанавливается энергия
  useEffect(() => {
    if (!pet.isSleeping) return;
    const timer = setInterval(() => {
      setPet((prev) => ({
        ...prev,
        energy: Math.min(100, prev.energy + 2)
      }));
    }, 5000);
    return () => clearInterval(timer);
  }, [pet.isSleeping]);

  // Периодически включается милая фишка климат-контроля (то мёрзнет, то жарко)
  useEffect(() => {
    if (pet.isSleeping || activeGame || climateAlert) return;
    const timer = setTimeout(() => {
      const nextClimate = Math.random() > 0.5 ? "cold" : "hot";
      setClimateAlert(nextClimate);
      setMood(nextClimate);
    }, 28000);
    return () => clearTimeout(timer);
  }, [pet.isSleeping, activeGame, climateAlert]);

  const showTempBubble = useCallback((text, ms = 4200) => {
    setBubbleText(text);
    clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = setTimeout(() => setBubbleText(null), ms);
  }, []);

  const setTemporaryMood = useCallback((nextMood, ms = 2200) => {
    setMood(nextMood);
    clearTimeout(moodTimerRef.current);
    moodTimerRef.current = setTimeout(() => {
      setMood((curr) => (curr === nextMood ? "idle" : curr));
    }, ms);
  }, []);

  const handleSaveName = (newName) => {
    const isFirst = !pet.petName;
    playSound("win");
    triggerHaptic([18, 25, 18]);
    setPet((prev) => ({ ...prev, petName: newName }));
    setIsNameModalOpen(false);
    showTempBubble(`Привет, ${APP_CONFIG.GIRLFRIEND_NAME}! Теперь меня зовут ${newName} 🐾`);
    sendTelegramNotification(
      isFirst
        ? `🐾 ${APP_CONFIG.GIRLFRIEND_NAME} выбрала имя для котика: ${newName}`
        : `🐾 ${APP_CONFIG.GIRLFRIEND_NAME} переименовала котика в: ${newName}`
    );
  };

  const handlePetTap = () => {
    if (activeGame) return;
    if (pet.isSleeping) {
      playSound("snore");
      triggerHaptic(12);
      showTempBubble(`${displayName} сладко сопит во сне... zZz`);
      return;
    }
    playSound("meow");
    triggerHaptic(18);
    setClimateAlert(null);
    setTemporaryMood("happy", 1800);
    setPet((prev) => ({
      ...prev,
      happiness: Math.min(100, prev.happiness + 4),
      careScore: prev.careScore + 1
    }));
    showTempBubble(`Мяу! ${displayName} рад тебя видеть 🤍`, 2800);
  };

  const handlePetScratch = () => {
    if (activeGame || pet.isSleeping) return;
    playSound("purr");
    triggerHaptic([12, 20, 12]);
    setClimateAlert(null);
    setTemporaryMood("scratch", 1600);
    setPet((prev) => ({
      ...prev,
      happiness: Math.min(100, prev.happiness + 6),
      careScore: prev.careScore + 1
    }));
    showTempBubble(`Муррр... ${displayName} жмурится от почесушек за ушком 💗`, 2600);
  };

  const handleFeedTreat = (treat) => {
    playSound(treat.sound || "crunch");
    triggerHaptic([16, 22, 16]);
    setClimateAlert(null);
    setPet((prev) => ({
      ...prev,
      isSleeping: false,
      energy: Math.min(100, prev.energy + treat.energyBoost),
      happiness: Math.min(100, prev.happiness + treat.moodBoost),
      careScore: prev.careScore + 1
    }));
    setTemporaryMood("eating", 2200);
    showTempBubble(treat.reaction);
    setActivePanel(null);
  };

  const handleCommand = () => {
    if (activeGame) return;
    const nextMode = (commandMode + 1) % 3;
    setCommandMode(nextMode);
    setClimateAlert(null);
    setPet((prev) => ({ ...prev, isSleeping: false }));

    if (nextMode === 1) {
      playSound("meow");
      triggerHaptic(18);
      clearTimeout(moodTimerRef.current);
      setMood("sit");
      showTempBubble(`Команда сидеть выполнена! ${displayName} сидит смирно 😄`);
    } else if (nextMode === 2) {
      playSound("meowLong");
      triggerHaptic([18, 20]);
      clearTimeout(moodTimerRef.current);
      setMood("lie");
      setPet((prev) => ({ ...prev, careScore: prev.careScore + 1 }));
      showTempBubble(`Команда лежать! ${displayName} смешно завалился на бочок 😂`);
    } else {
      playSound("tap");
      setMood("idle");
      showTempBubble(`${displayName} снова на лапках 🐾`, 2200);
    }
  };

  const handleToggleSleep = () => {
    if (activeGame) return;
    setClimateAlert(null);
    setCommandMode(0);
    if (pet.isSleeping) {
      playSound("meow");
      triggerHaptic(15);
      setPet((prev) => ({ ...prev, isSleeping: false }));
      setMood("idle");
      showTempBubble(`Доброе утро! ${displayName} выспался и готов играть ☀️`);
    } else {
      playSound("snore");
      triggerHaptic(15);
      setPet((prev) => ({ ...prev, isSleeping: true }));
      setMood("sleep");
      setActivePanel(null);
      showTempBubble(`Тихо-тихо, ${displayName} свернулся калачиком и уснул 🌙`);
    }
  };

  const handleFixClimate = () => {
    const wasCold = climateAlert === "cold";
    playSound("purr");
    triggerHaptic([15, 25, 15]);
    setClimateAlert(null);
    setTemporaryMood("happy", 2200);
    setPet((prev) => ({
      ...prev,
      happiness: Math.min(100, prev.happiness + 10),
      careScore: prev.careScore + 1
    }));
    showTempBubble(
      wasCold
        ? `Укрыли пледиком! ${displayName} снова в тепле 🧣`
        : `Включили прохладный ветерок! ${displayName} спасён от жары 🌬️`
    );
  };

  const handleStartGame = (gameType) => {
    playSound("jump");
    triggerHaptic(18);
    setClimateAlert(null);
    setCommandMode(0);
    setActivePanel(null);
    setPet((prev) => ({ ...prev, isSleeping: false }));
    setMood("playing");
    setActiveGame(gameType);
  };

  const handleGameComplete = useCallback(
    ({ points, summary }) => {
      setActiveGame(null);
      setJumpOffset({ x: 0, y: 0 });
      setTemporaryMood("happy", 2400);
      setPet((prev) => ({
        ...prev,
        happiness: Math.min(100, prev.happiness + 15),
        energy: Math.max(20, prev.energy - 5),
        careScore: prev.careScore + points
      }));
      showTempBubble(summary, 4600);
    },
    [setTemporaryMood, showTempBubble]
  );

  const handlePetJump = useCallback((offset) => {
    setJumpOffset(offset);
    clearTimeout(jumpTimerRef.current);
    jumpTimerRef.current = setTimeout(() => setJumpOffset({ x: 0, y: 0 }), 320);
  }, []);

  const handleNextNote = () => {
    playSound("chime");
    triggerHaptic(14);
    setBubbleText(null);
    setPet((prev) => ({
      ...prev,
      noteIndex: (prev.noteIndex + 1) % notes.length
    }));
  };

  const togglePanel = (panel) => {
    playSound("tap");
    triggerHaptic(12);
    setActivePanel((prev) => (prev === panel ? null : panel));
  };

  const handleSelectAccessory = (acc) => {
    if (pet.careScore < acc.unlockScore) {
      playSound("oops");
      triggerHaptic(15);
      showTempBubble(`Нужно ещё ${acc.unlockScore - pet.careScore} очков заботы, чтобы открыть ${acc.label} ✨`);
      return;
    }
    playSound("chime");
    triggerHaptic(16);
    setPet((prev) => ({ ...prev, accessory: acc.id }));
    showTempBubble(
      acc.id === "none"
        ? `${displayName} снял аксессуар 🐾`
        : `${displayName} примерил ${acc.label}! Выглядит супер ${acc.emoji}`
    );
  };

  const currentMessage = bubbleText || notes[pet.noteIndex % notes.length];
  const commandLabel = commandMode === 1 ? "Лежать!" : commandMode === 2 ? "Встать" : "Сидеть!";

  return (
    <div className="flex flex-col gap-3.5 pb-6">
      {/* Верхняя карточка с именем котика и шкалами состояния */}
      <div className={`rounded-3xl p-4 ${cardThemeClass}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="truncate text-base font-bold">{displayName}</h2>
            <button
              type="button"
              onClick={() => {
                playSound("tap");
                setIsNameModalOpen(true);
              }}
              aria-label="Переименовать котика"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-colors ${
                isNight ? "bg-white/15 text-[#EADDFB]" : "bg-white/80 text-[#8D687A]"
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
              isNight ? "bg-white/15 text-[#FFE8B6]" : "bg-[#FCE8F0] text-[#9E4E6C]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Забота: {pet.careScore}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <div className="mb-1 flex justify-between text-[11px] font-semibold opacity-85">
              <span>Сытость</span>
              <span>{pet.energy}%</span>
            </div>
            <div className={`h-2 overflow-hidden rounded-full ${isNight ? "bg-white/15" : "bg-[#EFE0E6]"}`}>
              <motion.div
                animate={{ width: `${pet.energy}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#F6BE92] to-[#EC93A8]"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[11px] font-semibold opacity-85">
              <span>Настроение</span>
              <span>{pet.happiness}%</span>
            </div>
            <div className={`h-2 overflow-hidden rounded-full ${isNight ? "bg-white/15" : "bg-[#EFE0E6]"}`}>
              <motion.div
                animate={{ width: `${pet.happiness}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#EFA0B8] to-[#BFA7EB]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Интерактивная комната с котиком и мини-играми */}
      <div className="relative overflow-hidden rounded-[2rem] border border-white/55 shadow-[0_18px_42px_-16px_rgba(128,84,112,0.3)]">
        <div className={`relative h-[300px] md:h-[330px] w-full transition-all duration-700 ${pet.isSleeping ? "brightness-75" : ""}`}>
          <RoomScene timeOfDay={timeOfDay} />

          {/* Персонаж в центре комнаты */}
          <div className="absolute inset-x-0 bottom-4 z-10 flex flex-col items-center">
            <PetCharacter
              mood={mood}
              accessory={pet.accessory}
              petName={displayName}
              onTap={handlePetTap}
              onScratch={handlePetScratch}
              jumpOffset={jumpOffset}
            />
          </div>

          {/* Кнопка климат-контроля, если котику холодно или жарко */}
          <AnimatePresence>
            {climateAlert && !activeGame && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: -10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={handleFixClimate}
                className="absolute top-3 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-4 py-2 text-xs font-bold text-[#6E445A] shadow-lg active:scale-95"
              >
                <Wind className="h-3.5 w-3.5 text-[#D87D9E]" />
                {climateAlert === "cold" ? "Замёрз! Укрыть пледиком 🧣" : "Жарко! Включить ветерок 🌬️"}
              </motion.button>
            )}
          </AnimatePresence>

          {/* Активная мини-игра поверх комнаты */}
          {activeGame && (
            <PetMiniGames
              gameType={activeGame}
              onComplete={handleGameComplete}
              onCancel={() => {
                playSound("tap");
                setActiveGame(null);
                setJumpOffset({ x: 0, y: 0 });
                setMood("idle");
              }}
              onPetJump={handlePetJump}
            />
          )}
        </div>
      </div>

      {/* Облачко с ежедневной запиской (тап меняет записку) */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.985 }}
        onClick={handleNextNote}
        className={`flex items-start gap-3 rounded-3xl p-4 text-left ${cardThemeClass}`}
      >
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FAD3DF] to-[#E8A3BC] text-[#6E2F47] shadow-sm">
          <MessageCircleHeart className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] leading-relaxed font-medium">{currentMessage}</p>
          <p className={`mt-1.5 text-[11px] font-semibold ${isNight ? "text-[#D4C5E8]/80" : "text-[#9A7A8B]"}`}>
            Нажми для новой записки · Поводи пальцем по котику, чтобы почесать за ушком
          </p>
        </div>
      </motion.button>

      {/* Панель действий */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => togglePanel("treats")}
          className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-3 text-xs font-bold transition-all active:scale-95 ${
            activePanel === "treats"
              ? "bg-gradient-to-r from-[#F0A3BA] to-[#DC81A0] text-white shadow-md"
              : cardThemeClass
          }`}
        >
          <Cookie className="h-4 w-4" />
          Угостить
        </button>

        <button
          type="button"
          onClick={() => togglePanel("games")}
          className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-3 text-xs font-bold transition-all active:scale-95 ${
            activePanel === "games"
              ? "bg-gradient-to-r from-[#C3A9EC] to-[#E69CB6] text-white shadow-md"
              : cardThemeClass
          }`}
        >
          <Gamepad2 className="h-4 w-4" />
          Игры
        </button>

        <button
          type="button"
          onClick={handleCommand}
          className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-3 text-xs font-bold transition-all active:scale-95 ${
            commandMode > 0
              ? "bg-gradient-to-r from-[#F3B58E] to-[#E58E9F] text-white shadow-md"
              : cardThemeClass
          }`}
        >
          <Sparkles className="h-4 w-4" />
          {commandLabel}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleToggleSleep}
          className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-bold transition-all active:scale-95 ${
            pet.isSleeping
              ? "bg-gradient-to-r from-[#7F6BA8] to-[#5B4982] text-white shadow-md"
              : cardThemeClass
          }`}
        >
          {pet.isSleeping ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {pet.isSleeping ? "Разбудить" : "Уложить спать"}
        </button>

        <button
          type="button"
          onClick={() => togglePanel("wardrobe")}
          className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-bold transition-all active:scale-95 ${
            activePanel === "wardrobe"
              ? "bg-gradient-to-r from-[#EAA1B8] to-[#C2A3EB] text-white shadow-md"
              : cardThemeClass
          }`}
        >
          <Shirt className="h-4 w-4" />
          Гардероб
        </button>
      </div>

      {/* Выдвижные панели: Угощения / 3 Мини-игры / Гардероб */}
      <AnimatePresence mode="wait">
        {activePanel === "treats" && (
          <motion.div
            key="panel-treats"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`grid grid-cols-3 gap-2 rounded-3xl p-3 ${cardThemeClass}`}
          >
            {APP_CONFIG.PET_TREATS.map((treat) => (
              <button
                key={treat.id}
                type="button"
                onClick={() => handleFeedTreat(treat)}
                className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-xs font-bold active:scale-95 ${
                  isNight ? "bg-white/10" : "bg-white/80 text-[#593F4E]"
                }`}
              >
                <span className="text-2xl">{treat.emoji}</span>
                <span>{treat.label}</span>
              </button>
            ))}
          </motion.div>
        )}

        {activePanel === "games" && (
          <motion.div
            key="panel-games"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`grid grid-cols-3 gap-2 rounded-3xl p-3 ${cardThemeClass}`}
          >
            {[
              { id: "yarn", emoji: "🧶", label: "Клубочек" },
              { id: "laser", emoji: "🔴", label: "Лазер" },
              { id: "treats", emoji: "🍫", label: "Вкусняшки" }
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => handleStartGame(g.id)}
                className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-xs font-bold active:scale-95 ${
                  isNight ? "bg-white/10" : "bg-white/80 text-[#593F4E]"
                }`}
              >
                <span className="text-2xl">{g.emoji}</span>
                <span>{g.label}</span>
              </button>
            ))}
          </motion.div>
        )}

        {activePanel === "wardrobe" && (
          <motion.div
            key="panel-wardrobe"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`rounded-3xl p-3.5 ${cardThemeClass}`}
          >
            <p className={`mb-2.5 text-[11px] font-semibold ${isNight ? "text-[#D8CAEE]" : "text-[#8C6D7D]"}`}>
              Аксессуары открываются за заботу и победы в мини-играх
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {APP_CONFIG.PET_ACCESSORIES.map((acc) => {
                const locked = pet.careScore < acc.unlockScore;
                const selected = pet.accessory === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleSelectAccessory(acc)}
                    className={`relative flex flex-col items-center gap-1 rounded-2xl p-2 text-[10px] font-bold active:scale-95 ${
                      selected
                        ? "bg-gradient-to-b from-[#F3A8BF] to-[#D982A3] text-white shadow-sm"
                        : isNight
                          ? "bg-white/10"
                          : "bg-white/80 text-[#5B4250]"
                    } ${locked ? "opacity-55" : ""}`}
                  >
                    <span className="text-xl">{acc.emoji}</span>
                    <span className="truncate max-w-full">{acc.label}</span>
                    {locked && (
                      <span className="inline-flex items-center gap-0.5 text-[9px]">
                        <Lock className="h-2.5 w-2.5" />
                        {acc.unlockScore}
                      </span>
                    )}
                    {selected && !locked && <Check className="h-3 w-3" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isNameModalOpen && (
          <NamePetModal
            initialName={pet.petName}
            isFirstTime={!pet.petName}
            onSave={handleSaveName}
            onClose={() => setIsNameModalOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
