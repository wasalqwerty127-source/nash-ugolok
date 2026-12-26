import React from "react";
import { motion } from "framer-motion";

export function getTimeOfDay(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 6 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "day";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

const ROOM_THEMES = {
  morning: {
    wallTop: "#FFF7EE",
    wallBottom: "#FBE5D8",
    floorTop: "#F1D4C2",
    floorBottom: "#E3BEA9",
    skyTop: "#FFE0C4",
    skyBottom: "#FFF5DF",
    windowFrame: "#FFFDF9",
    curtainMain: "#F7D5DC",
    curtainShade: "#E9BAC4",
    rugOuter: "#F9E6EA",
    rugInner: "#FCEFF2",
    lampGlowOpacity: 0.16,
    sunRaysOpacity: 0.48,
    starsOpacity: 0,
    isNight: false
  },
  day: {
    wallTop: "#FFFBF6",
    wallBottom: "#F6E7E3",
    floorTop: "#EED6C8",
    floorBottom: "#DFC0AE",
    skyTop: "#CFE9FA",
    skyBottom: "#F6F1FF",
    windowFrame: "#FFFFFF",
    curtainMain: "#EFE4F7",
    curtainShade: "#DCD0EB",
    rugOuter: "#F7E1E6",
    rugInner: "#FDF2F4",
    lampGlowOpacity: 0.08,
    sunRaysOpacity: 0.36,
    starsOpacity: 0,
    isNight: false
  },
  evening: {
    wallTop: "#F1D6DF",
    wallBottom: "#D9B9CC",
    floorTop: "#C6A4B6",
    floorBottom: "#A9879C",
    skyTop: "#7B6B9E",
    skyBottom: "#F6B59C",
    windowFrame: "#F8ECEB",
    curtainMain: "#DFBFD0",
    curtainShade: "#C69FB6",
    rugOuter: "#EBD0DC",
    rugInner: "#F5E2EB",
    lampGlowOpacity: 0.72,
    sunRaysOpacity: 0.2,
    starsOpacity: 0.62,
    isNight: true
  },
  night: {
    wallTop: "#3A3154",
    wallBottom: "#28223D",
    floorTop: "#332B49",
    floorBottom: "#241E36",
    skyTop: "#17142B",
    skyBottom: "#352D5A",
    windowFrame: "#D8CEE8",
    curtainMain: "#6A5C88",
    curtainShade: "#51446C",
    rugOuter: "#574B73",
    rugInner: "#6B5D8A",
    lampGlowOpacity: 0.92,
    sunRaysOpacity: 0,
    starsOpacity: 1,
    isNight: true
  }
};

const WINDOW_STARS = [
  { cx: 158, cy: 52, r: 1.8, delay: 0.1 },
  { cx: 184, cy: 40, r: 2.3, delay: 0.7 },
  { cx: 215, cy: 58, r: 1.5, delay: 1.2 },
  { cx: 238, cy: 46, r: 2.1, delay: 0.4 },
  { cx: 168, cy: 84, r: 1.6, delay: 1.5 },
  { cx: 228, cy: 90, r: 1.9, delay: 0.9 },
  { cx: 196, cy: 76, r: 1.4, delay: 1.8 }
];

export default function RoomScene({ timeOfDay = "day" }) {
  const theme = ROOM_THEMES[timeOfDay] || ROOM_THEMES.day;

  return (
    <svg
      viewBox="0 0 400 330"
      className="h-full w-full select-none object-cover"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="home-room-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.wallTop} />
          <stop offset="100%" stopColor={theme.wallBottom} />
        </linearGradient>

        <linearGradient id="home-room-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.floorTop} />
          <stop offset="100%" stopColor={theme.floorBottom} />
        </linearGradient>

        <linearGradient id="home-room-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.skyTop} />
          <stop offset="100%" stopColor={theme.skyBottom} />
        </linearGradient>

        <linearGradient id="home-room-sunbeam" x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#FFF6DC" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFEAD1" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="home-room-lamp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE3A3" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#FFCA8A" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FFCA8A" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="home-room-curtain" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={theme.curtainShade} />
          <stop offset="55%" stopColor={theme.curtainMain} />
          <stop offset="100%" stopColor={theme.curtainShade} />
        </linearGradient>

        <linearGradient id="home-room-lamp-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF2DC" />
          <stop offset="100%" stopColor="#F5C7A9" />
        </linearGradient>

        <linearGradient id="home-room-pot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E9A89B" />
          <stop offset="100%" stopColor="#C97E73" />
        </linearGradient>

        <clipPath id="home-window-arch-clip">
          <path d="M135 162 V96 C135 52 164 26 200 26 C236 26 265 52 265 96 V162 Z" />
        </clipPath>
      </defs>

      {/* Стена */}
      <rect x="0" y="0" width="400" height="232" fill="url(#home-room-wall)" />

      {/* Мягкий плинтус */}
      <rect
        x="0"
        y="222"
        width="400"
        height="12"
        fill={theme.isNight ? "#483E65" : "#FFF8F2"}
        opacity="0.72"
      />

      {/* Пол */}
      <rect x="0" y="232" width="400" height="98" fill="url(#home-room-floor)" />

      {/* Арочное окно */}
      <g>
        <path
          d="M128 166 V95 C128 47 160 19 200 19 C240 19 272 47 272 95 V166 Z"
          fill={theme.windowFrame}
          opacity="0.92"
        />

        <g clipPath="url(#home-window-arch-clip)">
          <rect x="130" y="20" width="140" height="146" fill="url(#home-room-sky)" />

          {timeOfDay !== "night" && (
            <circle
              cx={timeOfDay === "evening" ? 200 : 225}
              cy={timeOfDay === "evening" ? 136 : 74}
              r={timeOfDay === "evening" ? 24 : 18}
              fill={timeOfDay === "evening" ? "#FFD6A5" : "#FFF6CC"}
              opacity="0.92"
            />
          )}

          {(timeOfDay === "morning" || timeOfDay === "day") && (
            <g opacity="0.82">
              <path
                d="M144 106 C144 98 154 94 162 98 C166 90 180 90 184 98 C191 96 198 101 198 107 C198 112 192 115 186 115 H151 C146 115 144 111 144 106 Z"
                fill="#FFFFFF"
              />
              <path
                d="M210 124 C210 118 218 115 224 118 C227 112 238 112 241 118 C247 117 252 121 252 125 C252 129 248 131 243 131 H215 C212 131 210 128 210 124 Z"
                fill="#FFFFFF"
                opacity="0.82"
              />
            </g>
          )}

          {theme.starsOpacity > 0 && (
            <g opacity={theme.starsOpacity}>
              {timeOfDay === "night" && (
                <g>
                  <circle cx="230" cy="64" r="18" fill="#FFF2C6" opacity="0.16" />
                  <path
                    d="M233 50 C223 52 218 62 221 71 C224 80 234 83 242 78 C234 79 227 73 227 65 C227 58 229 53 233 50 Z"
                    fill="#FFF4CE"
                  />
                </g>
              )}

              {WINDOW_STARS.map((star, idx) => (
                <motion.circle
                  key={idx}
                  cx={star.cx}
                  cy={star.cy}
                  r={star.r}
                  fill="#FFF7DC"
                  animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.25, 0.85] }}
                  transition={{
                    duration: 2.6 + (idx % 3) * 0.7,
                    delay: star.delay,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </g>
          )}

          <rect x="197" y="24" width="6" height="140" fill={theme.windowFrame} opacity="0.92" />
          <rect x="132" y="102" width="136" height="6" fill={theme.windowFrame} opacity="0.92" />
        </g>

        <rect x="120" y="162" width="160" height="11" rx="5.5" fill={theme.windowFrame} />
        <rect x="124" y="173" width="152" height="4" rx="2" fill="#6E5365" opacity="0.12" />

        <path
          d="M124 28 C142 36 146 84 140 124 C136 146 124 166 116 178 C108 156 106 86 112 34 C113 28 119 26 124 28 Z"
          fill="url(#home-room-curtain)"
          opacity="0.92"
        />
        <path
          d="M276 28 C258 36 254 84 260 124 C264 146 276 166 284 178 C292 156 294 86 288 34 C287 28 281 26 276 28 Z"
          fill="url(#home-room-curtain)"
          opacity="0.92"
        />
      </g>

      {/* Мягкие лучи света */}
      {theme.sunRaysOpacity > 0 && (
        <motion.polygon
          points="148,162 252,162 325,310 75,310"
          fill="url(#home-room-sunbeam)"
          animate={{
            opacity: [
              theme.sunRaysOpacity * 0.85,
              theme.sunRaysOpacity,
              theme.sunRaysOpacity * 0.85
            ]
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* Картина с сердечком слева */}
      <g transform="translate(36, 78)">
        <rect
          x="0"
          y="0"
          width="48"
          height="58"
          rx="10"
          fill={theme.isNight ? "#4B4168" : "#FFFDFB"}
          stroke={theme.isNight ? "#7A6C9C" : "#EBCAC2"}
          strokeWidth="2.5"
        />
        <rect
          x="7"
          y="7"
          width="34"
          height="44"
          rx="6"
          fill={theme.isNight ? "#3A3154" : "#FCEEEF"}
        />
        <path
          d="M24 37 C24 37 15 31 15 24.5 C15 21 17.8 18.8 20.6 19.2 C22.3 19.4 23.4 20.5 24 21.6 C24.6 20.5 25.7 19.4 27.4 19.2 C30.2 18.8 33 21 33 24.5 C33 31 24 37 24 37 Z"
          fill="#EA9AB2"
        />
      </g>

      {/* Растение на подоконнике */}
      <g transform="translate(226, 134)">
        <path d="M12 14 C6 8 7 1 13 0 C17 4 17 10 15 15 Z" fill="#8FB996" />
        <path d="M17 15 C22 7 28 6 30 10 C27 14 22 17 17 17 Z" fill="#A7CFAF" />
        <path d="M14 15 C14 6 19 1 23 2 C24 7 21 13 16 16 Z" fill="#79A682" />
        <path d="M8 14 H26 L23 28 H11 Z" fill="url(#home-room-pot)" />
        <rect x="6" y="12" width="22" height="4" rx="2" fill="#F0B9AE" />
      </g>

      {/* Тумбочка и тёплый ночник справа */}
      <g transform="translate(306, 148)">
        {theme.lampGlowOpacity > 0 && (
          <motion.circle
            cx="30"
            cy="32"
            r="68"
            fill="url(#home-room-lamp-glow)"
            animate={{
              opacity: [
                theme.lampGlowOpacity * 0.85,
                theme.lampGlowOpacity,
                theme.lampGlowOpacity * 0.85
              ]
            }}
            transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          />
        )}

        <rect
          x="6"
          y="58"
          width="50"
          height="42"
          rx="10"
          fill={theme.isNight ? "#50446D" : "#E8C7B6"}
        />
        <rect
          x="12"
          y="65"
          width="38"
          height="13"
          rx="4"
          fill={theme.isNight ? "#605280" : "#F3D9CB"}
        />
        <circle cx="31" cy="71.5" r="2.2" fill={theme.isNight ? "#F4D3A1" : "#C99A85"} />

        <path
          d="M24 58 C24 47 26 42 30 42 C34 42 36 47 36 58 Z"
          fill={theme.isNight ? "#EFE6DC" : "#FFF8F0"}
        />
        <path
          d="M14 44 C14 31 21 24 30 24 C39 24 46 31 46 44 C46 46 44 47 41 47 H19 C16 47 14 46 14 44 Z"
          fill="url(#home-room-lamp-shade)"
        />
        <ellipse cx="25" cy="33" rx="4.5" ry="2.2" fill="#FFFFFF" opacity="0.45" />
      </g>

      {/* Вязаный коврик */}
      <g transform="translate(200, 276)">
        <ellipse cx="0" cy="4" rx="126" ry="34" fill="#6D4C5E" opacity="0.12" />
        <ellipse cx="0" cy="0" rx="124" ry="32" fill={theme.rugOuter} />
        <ellipse
          cx="0"
          cy="0"
          rx="104"
          ry="24"
          fill={theme.rugInner}
          stroke={theme.isNight ? "#8E7EB0" : "#E9BCC7"}
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
      </g>
    </svg>
  );
}
