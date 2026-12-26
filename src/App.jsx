import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, Gift, Heart, Home, Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { APP_CONFIG } from "./config";
import HomeTab from "./tabs/HomeTab";
import FirstAidTab from "./tabs/FirstAidTab";
import SurprisesTab from "./tabs/SurprisesTab";
import QuestTab from "./tabs/QuestTab";
import SoundToggle from "./components/SoundToggle";
import { playSound } from "./utils/sound";
import { triggerHaptic } from "./utils/telegram";

const TIME_ORDER = ["morning", "day", "evening", "night"];

function detectTimeOfDay() {
  const h = new Date().getHours();
  if (h >= 6 && h < 12) return "morning";
  if (h >= 12 && h < 17) return "day";
  if (h >= 17 && h < 22) return "evening";
  return "night";
}

const TIME_META = {
  morning: {
    label: "Доброе утро",
    icon: Sunrise,
    bg: "from-[#FFF3EA] via-[#FDE8EF] to-[#F3E9FA]"
  },
  day: {
    label: "Хорошего дня",
    icon: Sun,
    bg: "from-[#FFF8F2] via-[#FCECF3] to-[#EFE8FA]"
  },
  evening: {
    label: "Уютного вечера",
    icon: Sunset,
    bg: "from-[#FBE6DC] via-[#F3D8EA] to-[#DFD4F5]"
  },
  night: {
    label: "Спокойной ночи",
    icon: Moon,
    bg: "from-[#1A132F] via-[#2B1E4A] to-[#3B2654]"
  }
};

const TABS = [
  { id: "home", label: "Домик", icon: Home },
  { id: "firstaid", label: "Аптечка", icon: Heart },
  { id: "surprises", label: "Сюрпризы", icon: Gift },
  { id: "quest", label: "Квест", icon: Compass }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [timeOfDay, setTimeOfDay] = useState(detectTimeOfDay);

  const isNight = timeOfDay === "night";
  const meta = TIME_META[timeOfDay] || TIME_META.day;
  const TimeIcon = meta.icon;

  const greeting = useMemo(
    () => `${meta.label}, ${APP_CONFIG.GIRLFRIEND_NICKNAME} 🤍`,
    [meta.label]
  );

  const handleSwitchTab = (id) => {
    if (id === activeTab) return;
    playSound("tap");
    triggerHaptic(12);
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCycleTime = () => {
    playSound("chime");
    triggerHaptic(14);
    const idx = TIME_ORDER.indexOf(timeOfDay);
    setTimeOfDay(TIME_ORDER[(idx + 1) % TIME_ORDER.length]);
  };

  return (
    <div
      className={`min-h-screen bg-gradient-to-b ${meta.bg} transition-colors duration-700 ${
        isNight ? "text-[#FAF4FF]" : "text-[#4A3B47]"
      }`}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pt-4 pb-24">
        {/* Шапка приложения */}
        <header className="mb-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className={`text-[11px] font-bold uppercase tracking-wider ${isNight ? "text-[#D9C7F2]" : "text-[#A76C84]"}`}>
              Наш уголок
            </p>
            <h1 className="truncate text-lg font-extrabold">{greeting}</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCycleTime}
              aria-label="Сменить время суток"
              title="Сменить время суток"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border transition-all active:scale-90 ${
                isNight
                  ? "border-white/25 bg-white/15 text-[#FFE7A8]"
                  : "border-white/60 bg-white/70 text-[#7A5468] shadow-sm"
              }`}
            >
              <TimeIcon className="h-4 w-4" />
            </button>
            <SoundToggle isNight={isNight} />
          </div>
        </header>

        {/* Основной контент активной вкладки */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {activeTab === "home" && <HomeTab timeOfDay={timeOfDay} />}
              {activeTab === "firstaid" && <FirstAidTab timeOfDay={timeOfDay} />}
              {activeTab === "surprises" && <SurprisesTab timeOfDay={timeOfDay} />}
              {activeTab === "quest" && <QuestTab timeOfDay={timeOfDay} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Нижняя панель навигации */}
      <nav className="fixed inset-x-0 bottom-0 z-40 px-4 pb-4 pt-2">
        <div
          className={`mx-auto grid max-w-md grid-cols-4 gap-1 rounded-[1.75rem] border p-1.5 shadow-xl backdrop-blur-xl ${
            isNight
              ? "border-white/20 bg-[#251A3E]/85"
              : "border-white/75 bg-white/80"
          }`}
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSwitchTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold transition-all active:scale-95 ${
                  active
                    ? "bg-gradient-to-r from-[#F0A0B8] to-[#D97EA0] text-white shadow-sm"
                    : isNight
                      ? "text-[#D7C7EE]"
                      : "text-[#806172]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
