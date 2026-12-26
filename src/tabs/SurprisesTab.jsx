import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Gift, Heart, Sparkles, Ticket } from "lucide-react";
import { APP_CONFIG } from "../config";
import ScratchCardCanvas from "../components/ScratchCardCanvas";
import { playSound } from "../utils/sound";
import { sendTelegramNotification, triggerHaptic } from "../utils/telegram";

const SURPRISES_STORAGE_KEY = "nash_ugolok_surprises_v2";

function loadSurprisesState() {
  try {
    const raw = localStorage.getItem(SURPRISES_STORAGE_KEY);
    if (!raw) return { revealedIds: [], activatedIds: [] };
    const parsed = JSON.parse(raw);
    return {
      revealedIds: Array.isArray(parsed.revealedIds) ? parsed.revealedIds : [],
      activatedIds: Array.isArray(parsed.activatedIds) ? parsed.activatedIds : []
    };
  } catch {
    return { revealedIds: [], activatedIds: [] };
  }
}

export default function SurprisesTab({ timeOfDay }) {
  const isNight = timeOfDay === "night";
  const cards = APP_CONFIG.SCRATCH_CARDS;
  const [state, setState] = useState(loadSurprisesState);

  useEffect(() => {
    try {
      localStorage.setItem(SURPRISES_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Игнорируем ограничения приватного режима
    }
  }, [state]);

  const cardThemeClass = isNight
    ? "backdrop-blur-md bg-white/15 border border-white/25 glass-surface-night text-[#F9F4FF]"
    : "backdrop-blur-md bg-white/65 border border-white/60 glass-surface text-[#4A3B47]";

  const handleReveal = (card) => {
    playSound("win");
    triggerHaptic([16, 24, 16]);
    setState((prev) => ({
      ...prev,
      revealedIds: prev.revealedIds.includes(card.id)
        ? prev.revealedIds
        : [...prev.revealedIds, card.id]
    }));
  };

  const handleActivateCoupon = (card) => {
    if (state.activatedIds.includes(card.id)) return;
    playSound("stepComplete");
    triggerHaptic([20, 30, 20]);
    setState((prev) => ({
      ...prev,
      activatedIds: [...prev.activatedIds, card.id]
    }));
    sendTelegramNotification(
      `🎟️ ${APP_CONFIG.GIRLFRIEND_NAME} активировала купон: ${card.emoji} ${card.title}`
    );
  };

  return (
    <div className="flex flex-col gap-3.5 pb-6">
      <div className={`rounded-3xl p-4 ${cardThemeClass}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gift className="h-4 w-4 text-[#DF83A3]" />
            <h2 className="text-base font-bold">Сюрпризы и купоны</h2>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-extrabold ${
              isNight ? "bg-white/15 text-[#FFE5A8]" : "bg-[#FCE7EF] text-[#9A4A69]"
            }`}
          >
            {state.revealedIds.length}/{cards.length}
          </span>
        </div>
        <p className={`mt-1.5 text-xs leading-relaxed ${isNight ? "text-[#E5D9F6]" : "text-[#7A5E6E]"}`}>
          Стирай защитный слой пальцем, чтобы открыть купон или обещание. Когда захочешь использовать купон — нажми кнопку активации.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {cards.map((card) => {
          const isRevealed = state.revealedIds.includes(card.id);
          const isActivated = state.activatedIds.includes(card.id);
          const isCoupon = card.type === "coupon";

          return (
            <div
              key={card.id}
              className={`relative min-h-[168px] overflow-hidden rounded-3xl p-4 ${cardThemeClass}`}
            >
              <div className="flex h-full flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xl">{card.emoji}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        isCoupon
                          ? isNight
                            ? "bg-[#F3A8C1]/20 text-[#FFD4E3]"
                            : "bg-[#FCE7EF] text-[#9C4C6A]"
                          : isNight
                            ? "bg-[#C9B3F2]/20 text-[#E8DCFF]"
                            : "bg-[#EFE6FA] text-[#6E519E]"
                      }`}
                    >
                      {isCoupon ? <Ticket className="h-3 w-3" /> : <Heart className="h-3 w-3" />}
                      {isCoupon ? "Купон" : "Обещание"}
                    </span>
                  </div>

                  <h3 className="mt-2 text-sm font-extrabold leading-snug">{card.title}</h3>
                  <p className={`mt-1 text-xs leading-relaxed ${isNight ? "text-[#E6DAF7]" : "text-[#6D5262]"}`}>
                    {card.description}
                  </p>
                </div>

                {isRevealed && isCoupon && (
                  <motion.button
                    type="button"
                    whileTap={!isActivated ? { scale: 0.96 } : undefined}
                    disabled={isActivated}
                    onClick={() => handleActivateCoupon(card)}
                    className={`flex w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold transition-all ${
                      isActivated
                        ? "bg-[#8CD4A9]/25 text-[#3F8D60]"
                        : "bg-gradient-to-r from-[#F0A0B8] to-[#DB7E9E] text-white shadow-sm"
                    }`}
                  >
                    {isActivated ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Купон активирован
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        Активировать купон
                      </>
                    )}
                  </motion.button>
                )}

                {isRevealed && !isCoupon && (
                  <div className={`flex items-center gap-1.5 text-[11px] font-bold ${isNight ? "text-[#E5D4FA]" : "text-[#9A617A]"}`}>
                    <Heart className="h-3.5 w-3.5 fill-current" />
                    Действует всегда
                  </div>
                )}
              </div>

              {!isRevealed && (
                <ScratchCardCanvas isNight={isNight} onReveal={() => handleReveal(card)} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
