import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Lock, MailOpen, RotateCcw, Sparkles, X } from "lucide-react";
import { APP_CONFIG } from "../config";
import QuestRoomSvg from "../components/QuestRoomSvg";
import QuestChallenges from "../components/QuestChallenges";
import { playSound } from "../utils/sound";
import { sendTelegramNotification, triggerHaptic } from "../utils/telegram";

const QUEST_STORAGE_KEY = "nash_ugolok_quest_v2";

function loadQuestState() {
  try {
    const raw = localStorage.getItem(QUEST_STORAGE_KEY);
    if (!raw) return { completedIds: [], letterNotified: false };
    const parsed = JSON.parse(raw);
    return {
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      letterNotified: Boolean(parsed.letterNotified)
    };
  } catch {
    return { completedIds: [], letterNotified: false };
  }
}

const FIREFLIES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${6 + ((i * 19) % 88)}%`,
  top: `${8 + ((i * 27) % 82)}%`,
  delay: (i % 5) * 0.45,
  duration: 2.6 + (i % 4) * 0.6
}));

export default function QuestTab({ timeOfDay }) {
  const isNight = timeOfDay === "night";
  const steps = APP_CONFIG.QUEST_STEPS;

  const [questState, setQuestState] = useState(loadQuestState);
  const [activeStep, setActiveStep] = useState(null);
  const [modalMode, setModalMode] = useState(null); // "challenge" | "memory"
  const [toast, setToast] = useState("");
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  const { completedIds, letterNotified } = questState;
  const completedCount = completedIds.length;
  const totalSteps = steps.length;
  const allCompleted = completedCount >= totalSteps;
  const isLit = completedIds.includes("lantern");

  const currentStep = useMemo(
    () => steps.find((s) => !completedIds.includes(s.id)) || null,
    [steps, completedIds]
  );

  useEffect(() => {
    try {
      localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(questState));
    } catch {
      // Игнорируем ограничения приватного режима
    }
  }, [questState]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const cardThemeClass = isNight
    ? "backdrop-blur-md bg-white/15 border border-white/25 glass-surface-night text-[#F9F4FF]"
    : "backdrop-blur-md bg-white/60 border border-white/55 glass-surface text-[#4A3B47]";

  const handleItemClick = (id) => {
    const step = steps.find((s) => s.id === id);
    if (!step) return;

    if (completedIds.includes(id)) {
      playSound("tap");
      triggerHaptic(14);
      setActiveStep(step);
      setModalMode("memory");
      return;
    }

    if (currentStep && currentStep.id === id) {
      playSound("chime");
      triggerHaptic(16);
      setActiveStep(step);
      setModalMode("challenge");
      return;
    }

    playSound("oops");
    triggerHaptic([16, 20]);
    if (currentStep) {
      setToast(`Сначала шаг ${currentStep.stepNumber}: ${currentStep.name} ${currentStep.emoji}`);
    }
  };

  const handleChallengeSuccess = () => {
    if (!activeStep) return;
    const id = activeStep.id;
    setQuestState((prev) => ({
      ...prev,
      completedIds: prev.completedIds.includes(id) ? prev.completedIds : [...prev.completedIds, id]
    }));
    setModalMode("memory");
  };

  const handleOpenLetter = () => {
    playSound("unlock");
    triggerHaptic([20, 30, 20, 30]);
    setActiveStep(null);
    setModalMode(null);
    setIsLetterOpen(true);

    if (!letterNotified) {
      setQuestState((prev) => ({ ...prev, letterNotified: true }));
      sendTelegramNotification(
        `💌 ${APP_CONFIG.GIRLFRIEND_NAME} прошла все 8 этапов квеста и открыла твоё финальное письмо!`
      );
    }
  };

  const handleResetQuest = () => {
    playSound("tap");
    setQuestState({ completedIds: [], letterNotified: false });
    setToast("Квест сброшен — можно пройти приключение заново ✨");
  };

  return (
    <div className="flex flex-col gap-3.5 pb-6">
      {/* Верхняя карточка прогресса и подсказки текущего шага */}
      <div className={`rounded-3xl p-4 ${cardThemeClass}`}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className={`text-[11px] font-bold uppercase tracking-wider ${isNight ? "text-[#E6D4F9]" : "text-[#A76C84]"}`}>
              Вечерняя комната
            </p>
            <h2 className="text-base font-bold">
              {allCompleted ? "Все воспоминания собраны ✨" : `Шаг ${currentStep.stepNumber} из ${totalSteps}: ${currentStep.name}`}
            </h2>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${
              isNight ? "bg-white/15 text-[#FFE6A8]" : "bg-[#FCE7EF] text-[#9A4A69]"
            }`}
          >
            {completedCount}/{totalSteps}
          </span>
        </div>

        {/* Шкала прогресса */}
        <div className={`mt-2.5 h-2 overflow-hidden rounded-full ${isNight ? "bg-white/15" : "bg-[#EFE0E8]"}`}>
          <motion.div
            animate={{ width: `${(completedCount / totalSteps) * 100}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#F4B988] via-[#EC90AC] to-[#BFA2EA]"
          />
        </div>

        {/* Подсказка текущего шага */}
        <p className={`mt-2.5 text-xs leading-relaxed ${isNight ? "text-[#EAE0F8]" : "text-[#6D5262]"}`}>
          {allCompleted
            ? "Замок открыт, комната сияет теплом. Теперь ты можешь в любой момент открыть финальное письмо или перечитать любое воспоминание."
            : `${currentStep.emoji} ${currentStep.hint}`}
        </p>

        {/* Мини-цепочка шагов (можно нажать на текущий или пройденные) */}
        <div className="mt-3 grid grid-cols-8 gap-1.5">
          {steps.map((s) => {
            const done = completedIds.includes(s.id);
            const active = currentStep?.id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleItemClick(s.id)}
                title={s.name}
                className={`flex h-9 items-center justify-center rounded-xl text-sm transition-all active:scale-90 ${
                  done
                    ? "bg-[#9ADAB3]/25 ring-1 ring-[#8CD4A9]"
                    : active
                      ? "bg-gradient-to-b from-[#FFE6A8] to-[#F5B084] text-[#4C313F] shadow-sm ring-2 ring-white"
                      : isNight
                        ? "bg-white/10 opacity-45"
                        : "bg-white/60 opacity-45"
                }`}
              >
                {done ? <Check className="h-4 w-4 text-[#4FA876]" /> : active ? s.emoji : <Lock className="h-3 w-3 opacity-70" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Интерактивная SVG-комната */}
      <div className="relative overflow-hidden rounded-[2rem] border border-white/40 bg-[#1B142E] shadow-[0_20px_46px_-14px_rgba(32,20,56,0.55)]">
        <div className="aspect-[5/4] w-full">
          <QuestRoomSvg
            completedIds={completedIds}
            currentStepId={currentStep?.id}
            onItemClick={handleItemClick}
            isLit={isLit}
          />
        </div>

        {/* Подсказка-тост, если нажали на ещё закрытый предмет */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute inset-x-3 bottom-3 rounded-2xl bg-[#251A3B]/90 px-3.5 py-2.5 text-center text-xs font-semibold text-[#FFF4E0] shadow-lg backdrop-blur-md"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Кнопка открытия финального письма (разблокируется после всех 8 шагов) */}
      {allCompleted ? (
        <div className="flex flex-col gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            animate={{ boxShadow: ["0 10px 26px rgba(236,144,172,0.35)", "0 14px 36px rgba(246,198,128,0.55)", "0 10px 26px rgba(236,144,172,0.35)"] }}
            transition={{ duration: 2.4, repeat: Infinity }}
            onClick={handleOpenLetter}
            className="flex w-full items-center justify-center gap-2.5 rounded-3xl bg-gradient-to-r from-[#F4B982] via-[#EB8CA8] to-[#BE9BE8] py-4 text-sm font-extrabold text-white shadow-xl"
          >
            <MailOpen className="h-5 w-5" />
            Открыть финальное письмо 💌
          </motion.button>

          <button
            type="button"
            onClick={handleResetQuest}
            className={`mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold opacity-70 hover:opacity-100 ${
              isNight ? "text-[#E5D7F7]" : "text-[#7A5B6B]"
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            Пройти квест ещё раз
          </button>
        </div>
      ) : (
        <div className={`flex items-center justify-between rounded-3xl px-4 py-3 text-xs font-semibold ${cardThemeClass}`}>
          <span className="flex items-center gap-2 opacity-85">
            <Lock className="h-4 w-4 shrink-0 text-[#D88AA6]" />
            Финальный конверт откроется после всех 8 шагов
          </span>
          <span className="shrink-0 font-bold opacity-75">
            Осталось {totalSteps - completedCount}
          </span>
        </div>
      )}

      {/* Модалка текущего мини-задания или открытого воспоминания */}
      <AnimatePresence>
        {activeStep && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setActiveStep(null);
              setModalMode(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#150E26]/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[86vh] w-full max-w-sm overflow-y-auto rounded-[2rem] border border-white/75 bg-gradient-to-b from-[#FFFDFB] to-[#FCEFF4] p-5 text-[#4A3846] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#B6768E]">
                    Шаг {activeStep.stepNumber} из {totalSteps}
                  </p>
                  <h3 className="mt-0.5 text-lg font-bold">
                    {activeStep.emoji} {modalMode === "challenge" ? activeStep.name : activeStep.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveStep(null);
                    setModalMode(null);
                  }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4E4EB] text-[#7D5E6E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3">
                {modalMode === "challenge" ? (
                  <QuestChallenges step={activeStep} onSuccess={handleChallengeSuccess} />
                ) : (
                  <div className="flex flex-col gap-4">
                    {activeStep.hasPhoto && !photoError && (
                      <div className="overflow-hidden rounded-3xl border-4 border-white shadow-md">
                        <img
                          src={APP_CONFIG.OUR_PHOTO_PATH}
                          alt="Наш любимый кадр"
                          onError={() => setPhotoError(true)}
                          className="max-h-64 w-full object-cover"
                        />
                      </div>
                    )}

                    <p className="rounded-2xl bg-white/80 p-4 text-[13.5px] leading-relaxed text-[#553F4E] shadow-inner">
                      {activeStep.memoryText}
                    </p>

                    {activeStep.id === "lock" ? (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={handleOpenLetter}
                        className="w-full rounded-2xl bg-gradient-to-r from-[#F4B982] via-[#EB8CA8] to-[#BE9BE8] py-3.5 text-sm font-extrabold text-white shadow-md"
                      >
                        Открыть финальное письмо 💌
                      </motion.button>
                    ) : (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          playSound("tap");
                          setActiveStep(null);
                          setModalMode(null);
                        }}
                        className="w-full rounded-2xl bg-gradient-to-r from-[#F0A0B8] to-[#DB7E9E] py-3 text-sm font-bold text-white shadow-md"
                      >
                        Идём дальше ✨
                      </motion.button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Модалка финального письма с золотыми светлячками */}
      <AnimatePresence>
        {isLetterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsLetterOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#140D24]/80 p-4 backdrop-blur-md"
          >
            {/* Золотые светлячки на фоне */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
              {FIREFLIES.map((f) => (
                <motion.span
                  key={f.id}
                  style={{ left: f.left, top: f.top }}
                  animate={{ opacity: [0.15, 0.95, 0.15], y: [0, -18, 0], scale: [0.8, 1.3, 0.8] }}
                  transition={{ duration: f.duration, delay: f.delay, repeat: Infinity }}
                  className="absolute h-2 w-2 rounded-full bg-[#FFE9A3] shadow-[0_0_12px_4px_rgba(255,233,163,0.75)]"
                />
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[86vh] w-full max-w-md overflow-y-auto rounded-[2rem] border border-[#F8DEC4] bg-gradient-to-b from-[#FFFDF9] via-[#FFF6EE] to-[#FCEEF3] p-6 text-[#4A3642] shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
            >
              <button
                type="button"
                onClick={() => setIsLetterOpen(false)}
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#F4E3EA] text-[#7D5E6E]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-4 flex items-center gap-2 text-[#C87B95]">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Для тебя</span>
              </div>

              <h3 className="text-xl font-extrabold text-[#472F3E]">
                {APP_CONFIG.FINAL_LETTER.title}
              </h3>

              <div className="mt-4 flex flex-col gap-3.5 text-[14px] leading-relaxed text-[#553D4B]">
                {APP_CONFIG.FINAL_LETTER.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <p className="mt-6 text-right text-sm font-extrabold italic text-[#A55271]">
                {APP_CONFIG.FINAL_LETTER.signature}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
