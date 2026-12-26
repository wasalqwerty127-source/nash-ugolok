import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Heart, RefreshCw, Send, Sparkles } from "lucide-react";
import { APP_CONFIG } from "../config";
import { playSound } from "../utils/sound";
import { sendTelegramNotification, triggerHaptic } from "../utils/telegram";

const PARTICLES = [
  { id: 1, x: -72, y: -48, d: 0 },
  { id: 2, x: 64, y: -56, d: 0.08 },
  { id: 3, x: -34, y: -74, d: 0.14 },
  { id: 4, x: 38, y: -70, d: 0.2 },
  { id: 5, x: 0, y: -82, d: 0.12 }
];

export default function FirstAidTab({ timeOfDay }) {
  const isNight = timeOfDay === "night";
  const moods = APP_CONFIG.MOOD_DATA;

  const [selectedId, setSelectedId] = useState(moods[0]?.id || "sad");
  const [msgIndexes, setMsgIndexes] = useState({});
  const [burstKey, setBurstKey] = useState(0);
  const [pingSent, setPingSent] = useState(false);

  const selectedMood = moods.find((m) => m.id === selectedId) || moods[0];
  const currentIdx = msgIndexes[selectedMood.id] || 0;
  const currentMessage = selectedMood.messages[currentIdx % selectedMood.messages.length];

  const cardThemeClass = isNight
    ? "backdrop-blur-md bg-white/15 border border-white/25 glass-surface-night text-[#F9F4FF]"
    : "backdrop-blur-md bg-white/65 border border-white/60 glass-surface text-[#4A3B47]";

  const handleSelectMood = (mood) => {
    playSound("chime");
    triggerHaptic(16);
    setSelectedId(mood.id);
    setBurstKey((k) => k + 1);
    setPingSent(false);
    sendTelegramNotification(
      `🩺 ${APP_CONFIG.GIRLFRIEND_NAME} открыла в Аптечке: ${mood.emoji} ${mood.label}`
    );
  };

  const handleNextMessage = () => {
    playSound("tap");
    triggerHaptic(14);
    setBurstKey((k) => k + 1);
    setMsgIndexes((prev) => ({
      ...prev,
      [selectedMood.id]: ((prev[selectedMood.id] || 0) + 1) % selectedMood.messages.length
    }));
  };

  const handlePingBoyfriend = () => {
    if (pingSent) return;
    playSound("win");
    triggerHaptic([20, 30, 20]);
    setPingSent(true);
    sendTelegramNotification(
      `💌 Срочный сигнал из Аптечки! ${APP_CONFIG.GIRLFRIEND_NAME} нажала «Мне нужно твоё внимание прямо сейчас» (${selectedMood.emoji} ${selectedMood.label})`
    );
  };

  return (
    <div className="flex flex-col gap-3.5 pb-6">
      <div className={`rounded-3xl p-4 ${cardThemeClass}`}>
        <div className="flex items-center gap-2">
          <Heart className="h-4 w-4 text-[#DF83A3]" />
          <h2 className="text-base font-bold">Эмоциональная аптечка</h2>
        </div>
        <p className={`mt-1.5 text-xs leading-relaxed ${isNight ? "text-[#E5D9F6]" : "text-[#7A5E6E]"}`}>
          Выбери, что сейчас чувствуешь — я всегда рядом, даже если между нами экран.
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          {moods.map((mood) => {
            const active = mood.id === selectedMood.id;
            return (
              <motion.button
                key={mood.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleSelectMood(mood)}
                className={`flex items-center gap-2 rounded-2xl px-3.5 py-3 text-left text-xs font-bold transition-all ${
                  active
                    ? `bg-gradient-to-r ${mood.buttonGradient} text-white shadow-md`
                    : isNight
                      ? "bg-white/10 text-[#F4EBFF]"
                      : "bg-white/80 text-[#593F4E] shadow-sm"
                }`}
              >
                <span className="text-lg">{mood.emoji}</span>
                <span className="leading-tight">{mood.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Карточка поддержки под выбранное настроение */}
      <div
        className={`relative overflow-hidden rounded-[2rem] border p-5 shadow-lg transition-colors ${
          isNight
            ? "border-white/25 bg-white/15 text-[#FAF5FF] backdrop-blur-md"
            : `border-white/70 bg-gradient-to-br ${selectedMood.bgGradient} text-[#4A3644]`
        }`}
      >
        {/* Вылетающие частицы при смене настроения или фразы */}
        <div className="pointer-events-none absolute inset-x-0 top-12 flex justify-center">
          <AnimatePresence>
            {PARTICLES.map((p) => (
              <motion.span
                key={`${burstKey}-${p.id}`}
                initial={{ opacity: 0, x: 0, y: 0, scale: 0.6 }}
                animate={{ opacity: [0, 1, 0], x: p.x, y: p.y, scale: 1.15 }}
                transition={{ duration: 0.95, delay: p.d, ease: "easeOut" }}
                className="absolute text-base"
              >
                {selectedMood.particleType === "heart" ? "💗" : "✨"}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              isNight ? "bg-white/15 text-[#FFE7F0]" : selectedMood.accentSoftClass
            }`}
          >
            <span>{selectedMood.emoji}</span>
            {selectedMood.label}
          </span>
          <span className="text-[11px] font-bold opacity-65">
            {(currentIdx % selectedMood.messages.length) + 1}/{selectedMood.messages.length}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={`${selectedMood.id}-${currentIdx}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="mt-4 min-h-[84px] text-[15px] leading-relaxed font-semibold"
          >
            {currentMessage}
          </motion.p>
        </AnimatePresence>

        <div className="mt-4 flex flex-col gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleNextMessage}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r ${selectedMood.buttonGradient} py-3 text-xs font-extrabold text-white shadow-md`}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Ещё тёплые слова
          </motion.button>

          <motion.button
            type="button"
            whileTap={!pingSent ? { scale: 0.97 } : undefined}
            disabled={pingSent}
            onClick={handlePingBoyfriend}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-bold transition-all ${
              pingSent
                ? "bg-[#8CD4A9]/25 text-[#3B8B5E]"
                : isNight
                  ? "bg-white/15 text-[#FFF2F7]"
                  : "bg-white/80 text-[#7C4960] shadow-sm"
            }`}
          >
            {pingSent ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Сигнал отправлен котику в Telegram
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Позвать меня прямо сейчас 💌
              </>
            )}
          </motion.button>
        </div>
      </div>

      <div className={`flex items-center gap-2 rounded-3xl px-4 py-3 text-xs font-medium ${cardThemeClass}`}>
        <Sparkles className="h-4 w-4 shrink-0 text-[#E097B1]" />
        <span>Каждое твоё нажатие здесь аккуратно подсказывает мне, как тебя поддержать.</span>
      </div>
    </div>
  );
}
