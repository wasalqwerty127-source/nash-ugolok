import React, { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isSoundEnabled, toggleSound } from "../utils/sound";
import { triggerHaptic } from "../utils/telegram";

export default function SoundToggle({ isNight = false }) {
  const [enabled, setEnabled] = useState(isSoundEnabled);

  useEffect(() => {
    const onSync = (e) => setEnabled(Boolean(e.detail));
    window.addEventListener("nash-sound-change", onSync);
    return () => window.removeEventListener("nash-sound-change", onSync);
  }, []);

  const handleToggle = () => {
    const next = toggleSound();
    setEnabled(next);
    triggerHaptic(14);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={enabled ? "Выключить звук" : "Включить звук"}
      title={enabled ? "Звук включён" : "Звук выключен"}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border transition-all active:scale-90 ${
        isNight
          ? "border-white/25 bg-white/15 text-[#F6ECFF]"
          : "border-white/60 bg-white/70 text-[#6F4C5E] shadow-sm"
      }`}
    >
      {enabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-60" />}
    </button>
  );
}
