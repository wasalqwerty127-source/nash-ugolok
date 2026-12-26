import React from "react";
import { motion } from "framer-motion";

const HOTSPOTS = [
  { id: "lantern", cx: 218, cy: 226, r: 28, label: "Фонарик" },
  { id: "thermostat", cx: 94, cy: 204, r: 30, label: "Плед и термометр" },
  { id: "plush", cx: 184, cy: 192, r: 28, label: "Плюшевый кот" },
  { id: "fireflies", cx: 266, cy: 82, r: 36, label: "Ночное окно" },
  { id: "snacks", cx: 278, cy: 240, r: 26, label: "Коробочка вкусняшек" },
  { id: "musicbox", cx: 326, cy: 130, r: 24, label: "Музыкальная шкатулка" },
  { id: "photo", cx: 98, cy: 84, r: 30, label: "Рамка с фото" },
  { id: "lock", cx: 334, cy: 244, r: 26, label: "Записка и замок" }
];

function ActiveBeacon({ cx, cy, r = 24 }) {
  return (
    <g className="pointer-events-none">
      <motion.circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="#FFE09C"
        strokeWidth="2.4"
        strokeDasharray="5 4"
        animate={{ scale: [0.92, 1.14, 0.92], opacity: [0.45, 0.95, 0.45] }}
        transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: `${cx}px`, originY: `${cy}px` }}
      />
      <motion.circle
        cx={cx}
        cy={cy}
        r={r * 0.55}
        fill="#FFE4A3"
        animate={{ opacity: [0.08, 0.28, 0.08] }}
        transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
      />
    </g>
  );
}

export default function QuestRoomSvg({
  completedIds = [],
  currentStepId,
  onItemClick,
  isLit = false
}) {
  const isDone = (id) => completedIds.includes(id);
  const isCurrent = (id) => currentStepId === id;

  return (
    <svg
      viewBox="0 0 400 320"
      className="h-full w-full select-none"
      role="img"
      aria-label="Вечерняя комната с воспоминаниями"
    >
      <defs>
        <linearGradient id="qr-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isLit ? "#342750" : "#1C1430"} />
          <stop offset="100%" stopColor={isLit ? "#563B67" : "#2C1E42"} />
        </linearGradient>
        <linearGradient id="qr-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isLit ? "#4B3553" : "#2B1E38"} />
          <stop offset="100%" stopColor={isLit ? "#372640" : "#1D1429"} />
        </linearGradient>
        <radialGradient id="qr-lantern-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE19C" stopOpacity="0.68" />
          <stop offset="55%" stopColor="#F5A87E" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#F5A87E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="qr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#120F28" />
          <stop offset="100%" stopColor="#2E2656" />
        </linearGradient>
      </defs>

      {/* Стена и пол */}
      <rect x="0" y="0" width="400" height="232" fill="url(#qr-wall)" />
      <rect x="0" y="232" width="400" height="88" fill="url(#qr-floor)" />
      <line x1="0" y1="232" x2="400" y2="232" stroke="#6F517D" strokeWidth="2" opacity="0.45" />

      {/* Мягкий ковёр */}
      <ellipse cx="205" cy="276" rx="158" ry="34" fill={isLit ? "#6B4C73" : "#3E2B4B"} opacity="0.82" />
      <ellipse cx="205" cy="276" rx="134" ry="24" fill={isLit ? "#855D88" : "#4E375C"} opacity="0.55" />

      {/* Гирлянда под потолком — загорается после шага 1 */}
      <path d="M18 16 Q110 42 200 22 Q295 44 385 16" fill="none" stroke="#6E5787" strokeWidth="1.8" opacity="0.7" />
      {[42, 82, 126, 172, 218, 264, 310, 354].map((x, idx) => {
        const y = idx % 2 === 0 ? 28 : 34;
        return (
          <g key={x}>
            {isLit && (
              <motion.circle
                cx={x}
                cy={y}
                r="9"
                fill="#FFE3A3"
                animate={{ opacity: [0.18, 0.45, 0.18] }}
                transition={{ duration: 2.2, delay: idx * 0.2, repeat: Infinity }}
              />
            )}
            <circle cx={x} cy={y} r="3.4" fill={isLit ? "#FFF0BD" : "#5D4B74"} />
          </g>
        );
      })}

      {/* 4. НОЧНОЕ ОКНО СО СВЕТЛЯЧКАМИ */}
      <g
        onClick={() => onItemClick("fireflies")}
        className="cursor-pointer"
        role="button"
        aria-label="Ночное окно"
      >
        <rect x="202" y="34" width="144" height="106" rx="14" fill="url(#qr-sky)" stroke="#7F6495" strokeWidth="4" />
        {/* Луна и звёзды */}
        <circle cx="234" cy="60" r="10" fill="#FFF2C6" />
        <circle cx="239" cy="57" r="8.5" fill="#181332" />
        <circle cx="272" cy="54" r="1.8" fill="#FFF5D6" />
        <circle cx="316" cy="64" r="1.5" fill="#FFF5D6" />
        <circle cx="290" cy="78" r="1.4" fill="#FFF5D6" />
        {/* Рама окна */}
        <line x1="274" y1="34" x2="274" y2="140" stroke="#7F6495" strokeWidth="3" />
        <line x1="202" y1="88" x2="346" y2="88" stroke="#7F6495" strokeWidth="3" />
        {/* Светлячки за окном */}
        {(isCurrent("fireflies") || isDone("fireflies")) &&
          [
            { x: 242, y: 102, d: 0 },
            { x: 288, y: 66, d: 0.4 },
            { x: 312, y: 108, d: 0.8 }
          ].map((f, i) => (
            <motion.circle
              key={i}
              cx={f.x}
              cy={f.y}
              r="3.2"
              fill="#FFE99B"
              animate={{ opacity: [0.25, 1, 0.25], y: [0, -6, 0] }}
              transition={{ duration: 2, delay: f.d, repeat: Infinity }}
            />
          ))}
        {/* Подоконник */}
        <rect x="192" y="138" width="164" height="9" rx="4.5" fill="#8B688E" />
      </g>

      {/* 7. ПОЛКА И РАМКА С ФОТО */}
      <g
        onClick={() => onItemClick("photo")}
        className="cursor-pointer"
        role="button"
        aria-label="Рамка на полке"
      >
        <rect x="44" y="106" width="112" height="9" rx="4.5" fill="#8C6782" />
        {/* Маленький цветок рядом */}
        <rect x="128" y="92" width="15" height="14" rx="4" fill="#D58A9D" />
        <path d="M135 92 Q130 80 124 83 M136 92 Q142 79 147 84" stroke="#7DC09E" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        {/* Рамка */}
        <rect x="70" y="58" width="50" height="48" rx="7" fill="#E9B8C6" stroke="#FFF0F4" strokeWidth="2" />
        <rect x="76" y="64" width="38" height="36" rx="4" fill={isDone("photo") ? "#F9D6DF" : "#B8A9C6"} />
        {isDone("photo") ? (
          <text x="95" y="88" textAnchor="middle" fontSize="16">🤍</text>
        ) : (
          <path d="M82 74 L108 74 M84 82 L106 82 M86 90 L102 90" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
        )}
      </g>

      {/* 6. МУЗЫКАЛЬНАЯ ШКАТУЛКА НА ПОДОКОННИКЕ */}
      <g
        onClick={() => onItemClick("musicbox")}
        className="cursor-pointer"
        role="button"
        aria-label="Музыкальная шкатулка"
      >
        <rect x="308" y="117" width="34" height="21" rx="5" fill="#F2B8C8" stroke="#FFE7EF" strokeWidth="1.5" />
        <path d="M308 124 L342 124" stroke="#C97B95" strokeWidth="2" />
        <circle cx="325" cy="129" r="3" fill="#FFE6A3" />
        {(isCurrent("musicbox") || isDone("musicbox")) && (
          <motion.text
            x="325"
            y="112"
            textAnchor="middle"
            fontSize="12"
            fill="#FFE6A8"
            animate={{ y: [112, 102, 112], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            ♪
          </motion.text>
        )}
      </g>

      {/* УЮТНЫЙ ДИВАН */}
      <g>
        <rect x="44" y="160" width="194" height="72" rx="22" fill={isLit ? "#7B567D" : "#4A3256"} />
        <rect x="52" y="196" width="178" height="38" rx="14" fill={isLit ? "#936A94" : "#5A3E68"} />
        <rect x="36" y="182" width="22" height="52" rx="11" fill={isLit ? "#875F89" : "#523860"} />
        <rect x="224" y="182" width="22" height="52" rx="11" fill={isLit ? "#875F89" : "#523860"} />
        <rect x="58" y="232" width="10" height="12" rx="3" fill="#462F48" />
        <rect x="214" y="232" width="10" height="12" rx="3" fill="#462F48" />
      </g>

      {/* 2. ПЛЕД И ТЕРМОМЕТР НА ДИВАНЕ */}
      <g
        onClick={() => onItemClick("thermostat")}
        className="cursor-pointer"
        role="button"
        aria-label="Плед и термометр"
      >
        <path
          d="M68 182 Q94 176 118 188 L112 232 Q88 238 66 228 Z"
          fill="#E89CB4"
          stroke="#FCD7E2"
          strokeWidth="1.6"
        />
        <line x1="76" y1="194" x2="112" y2="198" stroke="#FCE5EC" strokeWidth="2" opacity="0.6" />
        <line x1="73" y1="208" x2="110" y2="212" stroke="#FCE5EC" strokeWidth="2" opacity="0.6" />
        <circle cx="108" cy="184" r="10" fill={isDone("thermostat") ? "#FFE2A0" : "#D6E8FF"} stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="108" y="188" textAnchor="middle" fontSize="10">🌡️</text>
      </g>

      {/* 3. ПЛЮШЕВЫЙ КОТИК НА ДИВАНЕ */}
      <g
        onClick={() => onItemClick("plush")}
        className="cursor-pointer"
        role="button"
        aria-label="Плюшевый кот"
      >
        <ellipse cx="184" cy="204" rx="22" ry="18" fill="#F9E3D2" />
        <path d="M167 183 L164 167 L179 175 Z" fill="#F4D3BD" />
        <path d="M201 183 L204 167 L189 175 Z" fill="#F4D3BD" />
        <circle cx="184" cy="186" r="17" fill="#FFF0E3" />
        <circle cx="178" cy="185" r="2.2" fill="#4E3845" />
        <circle cx="190" cy="185" r="2.2" fill="#4E3845" />
        <path d="M181 190 Q184 193 187 190" stroke="#D97E98" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <ellipse cx="172" cy="189" rx="3.2" ry="2" fill="#F5A6B9" opacity="0.7" />
        <ellipse cx="196" cy="189" rx="3.2" ry="2" fill="#F5A6B9" opacity="0.7" />
      </g>

      {/* ЖУРНАЛЬНЫЙ СТОЛИК */}
      <g>
        <rect x="190" y="250" width="176" height="16" rx="8" fill={isLit ? "#8F6579" : "#563B52"} />
        <rect x="206" y="266" width="10" height="24" rx="4" fill="#4E3449" />
        <rect x="340" y="266" width="10" height="24" rx="4" fill="#4E3449" />
      </g>

      {/* 1. УЮТНЫЙ ФОНАРИК НА СТОЛИКЕ */}
      <g
        onClick={() => onItemClick("lantern")}
        className="cursor-pointer"
        role="button"
        aria-label="Уютный фонарик"
      >
        {isLit && (
          <motion.circle
            cx="218"
            cy="230"
            r="68"
            fill="url(#qr-lantern-glow)"
            animate={{ scale: [0.95, 1.07, 0.95], opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 3, repeat: Infinity }}
            style={{ originX: "218px", originY: "230px" }}
          />
        )}
        <path d="M210 212 Q218 202 226 212" fill="none" stroke="#D9A87E" strokeWidth="2.5" />
        <rect x="206" y="213" width="24" height="32" rx="6" fill={isLit ? "#FFF1C4" : "#5B4A6D"} stroke="#D6A47A" strokeWidth="2.5" />
        <rect x="203" y="244" width="30" height="6" rx="3" fill="#B57E5C" />
        {isLit && <ellipse cx="218" cy="231" rx="4.5" ry="7" fill="#FFB85C" />}
      </g>

      {/* 5. КОРОБОЧКА ВКУСНЯШЕК НА СТОЛИКЕ */}
      <g
        onClick={() => onItemClick("snacks")}
        className="cursor-pointer"
        role="button"
        aria-label="Коробочка вкусняшек"
      >
        <rect x="258" y="228" width="40" height="22" rx="5" fill="#F5B3C5" stroke="#FFE7EE" strokeWidth="1.5" />
        <rect x="264" y="219" width="11" height="12" rx="2" fill="#C4775A" transform="rotate(-8 264 219)" />
        <rect x="279" y="217" width="9" height="14" rx="3" fill="#89C9E8" />
        <path d="M258 238 L298 238" stroke="#DE7E9A" strokeWidth="2.5" />
      </g>

      {/* 8. ЗАПИСКА И ЗАМОК НА СТОЛИКЕ */}
      <g
        onClick={() => onItemClick("lock")}
        className="cursor-pointer"
        role="button"
        aria-label="Записка и замок"
      >
        <rect x="315" y="232" width="38" height="20" rx="4" fill="#FFF4E6" stroke="#E5C1B0" strokeWidth="1.5" />
        <path d="M316 233 L334 244 L352 233" fill="none" stroke="#E2A4B5" strokeWidth="1.8" />
        <circle cx="334" cy="243" r="4.5" fill={isDone("lock") ? "#8AD1A8" : "#EB8CA8"} />
      </g>

      {/* Подсветка текущего шага и отметки пройденных */}
      {HOTSPOTS.map((spot) => (
        <g key={spot.id}>
          {isCurrent(spot.id) && <ActiveBeacon cx={spot.cx} cy={spot.cy} r={spot.r} />}
          {isDone(spot.id) && (
            <circle
              cx={spot.cx + spot.r * 0.58}
              cy={spot.cy - spot.r * 0.58}
              r="6"
              fill="#95DAB0"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              className="pointer-events-none"
            />
          )}
          {/* Невидимая увеличенная область нажатия для удобного тапа с телефона */}
          <circle
            cx={spot.cx}
            cy={spot.cy}
            r={spot.r + 4}
            fill="transparent"
            onClick={() => onItemClick(spot.id)}
            className="cursor-pointer"
          />
        </g>
      ))}
    </svg>
  );
}
