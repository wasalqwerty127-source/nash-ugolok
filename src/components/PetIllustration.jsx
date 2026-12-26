import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function resolvePetType(rawType = "") {
  const normalized = rawType.toLowerCase().trim();
  if (!normalized || normalized.includes("/")) return "cat";
  if (normalized.includes("капибар")) return "capybara";
  if (normalized.includes("облач")) return "cloud";
  return "cat";
}

function EyeExpression({ cx, cy, isHappy, isBlinking, color = "#43313B" }) {
  if (isHappy) {
    return (
      <path
        d={`M${cx - 8} ${cy + 2} Q${cx} ${cy - 7} ${cx + 8} ${cy + 2}`}
        fill="none"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    );
  }

  if (isBlinking) {
    return (
      <path
        d={`M${cx - 7.5} ${cy + 1} Q${cx} ${cy + 4.5} ${cx + 7.5} ${cy + 1}`}
        fill="none"
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    );
  }

  return (
    <g>
      <ellipse cx={cx} cy={cy} rx="6.2" ry="7.2" fill={color} />
      <circle cx={cx - 2.2} cy={cy - 2.6} r="2.3" fill="#FFFFFF" />
      <circle cx={cx + 2.2} cy={cy + 2.2} r="1.1" fill="#FFFFFF" opacity="0.85" />
    </g>
  );
}

function CatSvg({ isHappy, isEating, isBlinking }) {
  return (
    <svg
      viewBox="0 0 220 220"
      className="h-full w-full drop-shadow-[0_14px_20px_rgba(125,84,102,0.18)]"
    >
      <defs>
        <radialGradient id="pet-cat-body" cx="45%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="58%" stopColor="#FCE7D6" />
          <stop offset="100%" stopColor="#ECC3A8" />
        </radialGradient>
        <linearGradient id="pet-cat-ear" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F9C5CF" />
          <stop offset="100%" stopColor="#F19FB1" />
        </linearGradient>
        <radialGradient id="pet-cat-cheek" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F49CB0" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#F49CB0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pet-cat-collar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#EFA2B7" />
          <stop offset="50%" stopColor="#F6B8C8" />
          <stop offset="100%" stopColor="#E48FA7" />
        </linearGradient>
        <radialGradient id="pet-cat-bell" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FFF4B8" />
          <stop offset="100%" stopColor="#EAB95D" />
        </radialGradient>
      </defs>

      <motion.path
        d="M158 158 C186 154 198 130 190 110 C186 100 175 103 176 113 C178 126 170 140 152 146 Z"
        fill="url(#pet-cat-body)"
        style={{ originX: "155px", originY: "152px" }}
        animate={{ rotate: isHappy ? [-8, 12, -8] : [-3, 6, -3] }}
        transition={{
          duration: isHappy ? 0.65 : 2.8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      <path d="M54 90 C46 58 54 38 69 42 C82 46 92 60 95 72 Z" fill="url(#pet-cat-body)" />
      <path d="M61 82 C57 62 62 50 71 53 C79 56 85 65 87 73 Z" fill="url(#pet-cat-ear)" />
      <path d="M166 90 C174 58 166 38 151 42 C138 46 128 60 125 72 Z" fill="url(#pet-cat-body)" />
      <path d="M159 82 C163 62 158 50 149 53 C141 56 135 65 133 73 Z" fill="url(#pet-cat-ear)" />

      <path
        d="M52 142 C46 106 60 66 110 66 C160 66 174 106 168 142 C172 172 152 192 110 192 C68 192 48 172 52 142 Z"
        fill="url(#pet-cat-body)"
      />
      <ellipse cx="110" cy="158" rx="34" ry="26" fill="#FFFDF9" opacity="0.72" />

      <path d="M110 68 C108 75 108 80 110 85" stroke="#D8A78A" strokeWidth="4.2" strokeLinecap="round" opacity="0.55" />
      <path d="M98 70 C97 76 98 81 101 84" stroke="#D8A78A" strokeWidth="3.4" strokeLinecap="round" opacity="0.48" />
      <path d="M122 70 C123 76 122 81 119 84" stroke="#D8A78A" strokeWidth="3.4" strokeLinecap="round" opacity="0.48" />

      <path d="M74 137 Q110 151 146 137" fill="none" stroke="url(#pet-cat-collar)" strokeWidth="7" strokeLinecap="round" />
      <circle cx="110" cy="148" r="7.2" fill="url(#pet-cat-bell)" />
      <circle cx="107.8" cy="145.6" r="2" fill="#FFFFFF" opacity="0.7" />
      <path d="M107 151 H113" stroke="#B68332" strokeWidth="1.3" strokeLinecap="round" />

      <ellipse cx="73" cy="117" rx="13" ry="8" fill="url(#pet-cat-cheek)" />
      <ellipse cx="147" cy="117" rx="13" ry="8" fill="url(#pet-cat-cheek)" />

      <EyeExpression cx={86} cy={106} isHappy={isHappy} isBlinking={isBlinking} />
      <EyeExpression cx={134} cy={106} isHappy={isHappy} isBlinking={isBlinking} />

      <g stroke="#B38A7D" strokeWidth="1.7" strokeLinecap="round" opacity="0.65">
        <path d="M58 109 L42 106" />
        <path d="M58 116 L41 118" />
        <path d="M162 109 L178 106" />
        <path d="M162 116 L179 118" />
      </g>

      <path d="M106 112 Q110 109 114 112 Q110 117 106 112 Z" fill="#EB95A8" />
      {isEating ? (
        <motion.ellipse
          cx="110"
          cy="121"
          rx="5.5"
          ry="4.5"
          fill="#E88D9F"
          animate={{ ry: [2.5, 5.2, 2.5] }}
          transition={{ duration: 0.35, repeat: Infinity }}
        />
      ) : (
        <path
          d="M101 119 Q105.5 124 110 118.5 Q114.5 124 119 119"
          fill="none"
          stroke="#59404A"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      )}

      <ellipse cx="86" cy="183" rx="15" ry="11" fill="#FFF9F3" stroke="#E8C2AA" strokeWidth="1.5" />
      <ellipse cx="134" cy="183" rx="15" ry="11" fill="#FFF9F3" stroke="#E8C2AA" strokeWidth="1.5" />
      <circle cx="86" cy="184" r="3.4" fill="#F4BAC8" opacity="0.7" />
      <circle cx="134" cy="184" r="3.4" fill="#F4BAC8" opacity="0.7" />
    </svg>
  );
}

function CapybaraSvg({ isHappy, isEating, isBlinking }) {
  return (
    <svg
      viewBox="0 0 220 220"
      className="h-full w-full drop-shadow-[0_14px_20px_rgba(116,80,62,0.2)]"
    >
      <defs>
        <radialGradient id="pet-capy-body" cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#E6BE9A" />
          <stop offset="65%" stopColor="#C7946E" />
          <stop offset="100%" stopColor="#A67452" />
        </radialGradient>
        <radialGradient id="pet-capy-snout" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#F2D4B7" />
          <stop offset="100%" stopColor="#D3A27C" />
        </radialGradient>
        <radialGradient id="pet-capy-tangerine" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFD07F" />
          <stop offset="55%" stopColor="#FA9B42" />
          <stop offset="100%" stopColor="#DE6F27" />
        </radialGradient>
        <radialGradient id="pet-capy-cheek" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F097A5" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#F097A5" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="70" cy="79" rx="12" ry="10" transform="rotate(-24 70 79)" fill="#B5825E" />
      <ellipse cx="71" cy="80" rx="6.5" ry="5.5" transform="rotate(-24 71 80)" fill="#E3B59B" />
      <ellipse cx="150" cy="79" rx="12" ry="10" transform="rotate(24 150 79)" fill="#B5825E" />
      <ellipse cx="149" cy="80" rx="6.5" ry="5.5" transform="rotate(24 149 80)" fill="#E3B59B" />

      <path
        d="M48 148 C44 106 62 72 110 72 C158 72 176 106 172 148 C170 179 148 194 110 194 C72 194 50 179 48 148 Z"
        fill="url(#pet-capy-body)"
      />
      <ellipse cx="110" cy="164" rx="38" ry="24" fill="#EBD0B5" opacity="0.55" />
      <rect x="82" y="103" width="56" height="36" rx="18" fill="url(#pet-capy-snout)" />

      <ellipse cx="72" cy="119" rx="12" ry="7.5" fill="url(#pet-capy-cheek)" />
      <ellipse cx="148" cy="119" rx="12" ry="7.5" fill="url(#pet-capy-cheek)" />

      <EyeExpression cx={84} cy={104} isHappy={isHappy} isBlinking={isBlinking} color="#3F2B24" />
      <EyeExpression cx={136} cy={104} isHappy={isHappy} isBlinking={isBlinking} color="#3F2B24" />

      <ellipse cx="103" cy="115" rx="3" ry="2.2" fill="#5D3E32" />
      <ellipse cx="117" cy="115" rx="3" ry="2.2" fill="#5D3E32" />
      <path d="M110 116 V125" stroke="#5D3E32" strokeWidth="2.2" strokeLinecap="round" />

      {isEating ? (
        <motion.ellipse
          cx="110"
          cy="128"
          rx="5"
          ry="4"
          fill="#D97C86"
          animate={{ ry: [2.2, 4.8, 2.2] }}
          transition={{ duration: 0.35, repeat: Infinity }}
        />
      ) : (
        <path
          d="M102 126 Q110 131 118 126"
          fill="none"
          stroke="#5D3E32"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      <motion.g
        animate={{ y: isHappy ? [-2, -6, -2] : [0, -2.5, 0] }}
        transition={{
          duration: isHappy ? 0.55 : 2.6,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <ellipse cx="110" cy="60" rx="16" ry="13.5" fill="url(#pet-capy-tangerine)" />
        <ellipse
          cx="104"
          cy="55"
          rx="4.5"
          ry="2.3"
          transform="rotate(-22 104 55)"
          fill="#FFF2D6"
          opacity="0.65"
        />
        <path d="M110 47 C112 40 120 38 124 42 C121 47 115 49 110 48 Z" fill="#7FB57E" />
        <path d="M110 48 L109 42" stroke="#6E4E34" strokeWidth="2" strokeLinecap="round" />
      </motion.g>

      <ellipse cx="83" cy="186" rx="14" ry="9" fill="#B78562" />
      <ellipse cx="137" cy="186" rx="14" ry="9" fill="#B78562" />
    </svg>
  );
}

function CloudSvg({ isHappy, isEating, isBlinking }) {
  return (
    <svg
      viewBox="0 0 220 220"
      className="h-full w-full drop-shadow-[0_14px_24px_rgba(148,125,176,0.24)]"
    >
      <defs>
        <radialGradient id="pet-cloud-body" cx="44%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="62%" stopColor="#FAF1FF" />
          <stop offset="100%" stopColor="#E9DCF6" />
        </radialGradient>
        <radialGradient id="pet-cloud-cheek" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F5A7BF" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#F5A7BF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pet-cloud-star" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF5BE" />
          <stop offset="100%" stopColor="#F6C873" />
        </linearGradient>
      </defs>

      <path
        d="M54 156 C34 156 26 138 32 122 C36 111 45 105 55 104 C56 80 76 62 102 64 C114 50 139 50 151 67 C167 66 181 79 181 96 C192 103 195 119 189 134 C183 149 170 156 154 156 Z"
        fill="url(#pet-cloud-body)"
      />
      <path
        d="M72 86 C78 74 92 70 104 74"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.85"
      />

      <motion.path
        d="M148 56 L151 64 L159 65 L153 70 L155 78 L148 73.5 L141 78 L143 70 L137 65 L145 64 Z"
        fill="url(#pet-cloud-star)"
        animate={{ rotate: [-6, 8, -6], scale: [1, 1.08, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: "148px", originY: "67px" }}
      />

      <ellipse cx="75" cy="123" rx="13" ry="8" fill="url(#pet-cloud-cheek)" />
      <ellipse cx="145" cy="123" rx="13" ry="8" fill="url(#pet-cloud-cheek)" />

      <EyeExpression cx={88} cy={112} isHappy={isHappy} isBlinking={isBlinking} color="#4A3C5C" />
      <EyeExpression cx={132} cy={112} isHappy={isHappy} isBlinking={isBlinking} color="#4A3C5C" />

      {isEating ? (
        <motion.ellipse
          cx="110"
          cy="124"
          rx="5.5"
          ry="4.5"
          fill="#EC96AE"
          animate={{ ry: [2.2, 5, 2.2] }}
          transition={{ duration: 0.35, repeat: Infinity }}
        />
      ) : (
        <path
          d="M103 121 Q110 128 117 121"
          fill="none"
          stroke="#4A3C5C"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}

      <ellipse cx="89" cy="158" rx="10" ry="6.5" fill="#F2E7FC" />
      <ellipse cx="131" cy="158" rx="10" ry="6.5" fill="#F2E7FC" />
    </svg>
  );
}

export default function PetIllustration({ petType, mood = "idle", onTap }) {
  const [isBlinking, setIsBlinking] = useState(false);
  const resolvedType = resolvePetType(petType);
  const isHappy = mood === "happy" || mood === "playing";
  const isEating = mood === "eating";

  useEffect(() => {
    let blinkTimeout;
    let closeTimeout;

    const scheduleBlink = () => {
      const nextDelay = 2400 + Math.random() * 3200;
      blinkTimeout = setTimeout(() => {
        setIsBlinking(true);
        closeTimeout = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 160);
      }, nextDelay);
    };

    scheduleBlink();
    return () => {
      clearTimeout(blinkTimeout);
      clearTimeout(closeTimeout);
    };
  }, []);

  const getBodyAnimation = () => {
    if (mood === "playing") {
      return {
        y: [0, -24, 0, -14, 0],
        rotate: [0, -7, 7, -4, 0],
        scale: [1, 1.07, 0.96, 1.04, 1]
      };
    }
    if (mood === "happy") {
      return {
        y: [0, -16, 0],
        scale: [1, 1.06, 0.97, 1],
        rotate: [0, -3, 3, 0]
      };
    }
    if (mood === "eating") {
      return {
        y: [0, -5, 0, -4, 0],
        scale: [1, 1.03, 0.99, 1.03, 1]
      };
    }
    return {
      y: resolvedType === "cloud" ? [0, -7, 0] : [0, -3.5, 0],
      scaleY: [1, 1.028, 1],
      scaleX: [1, 0.988, 1]
    };
  };

  const getTransition = () => {
    if (mood === "playing") return { duration: 0.95, ease: "easeInOut" };
    if (mood === "happy") return { duration: 0.6, ease: "easeOut" };
    if (mood === "eating") return { duration: 0.85, ease: "easeInOut" };
    return {
      duration: resolvedType === "cloud" ? 3.4 : 2.9,
      repeat: Infinity,
      ease: "easeInOut"
    };
  };

  return (
    <motion.button
      type="button"
      onClick={onTap}
      aria-label="Погладить питомца"
      whileTap={{ scale: 0.93 }}
      className="relative flex h-44 w-44 md:h-48 md:w-48 cursor-pointer items-center justify-center focus:outline-none"
    >
      <motion.div
        animate={{
          scale: mood === "playing" || mood === "happy" ? [1, 0.78, 1] : [1, 0.94, 1],
          opacity: mood === "playing" ? [0.22, 0.12, 0.22] : [0.22, 0.18, 0.22]
        }}
        transition={getTransition()}
        className="pointer-events-none absolute bottom-3 h-5 w-28 rounded-full bg-[#68475B] blur-sm"
      />

      <motion.div
        animate={getBodyAnimation()}
        transition={getTransition()}
        className="h-full w-full"
      >
        {resolvedType === "capybara" && (
          <CapybaraSvg isHappy={isHappy} isEating={isEating} isBlinking={isBlinking} />
        )}
        {resolvedType === "cloud" && (
          <CloudSvg isHappy={isHappy} isEating={isEating} isBlinking={isBlinking} />
        )}
        {resolvedType === "cat" && (
          <CatSvg isHappy={isHappy} isEating={isEating} isBlinking={isBlinking} />
        )}
      </motion.div>
    </motion.button>
  );
}
