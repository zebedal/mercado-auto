"use client"

import { motion } from "framer-motion"

import { smoothEase } from "@/components/home/motion"

export function RentalHeroAnimation() {
  return (
    <div className="relative mx-auto flex min-h-[320px] w-full max-w-[560px] items-center justify-center overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-app-surface via-app-surface-muted to-app-surface-subtle px-4 py-8 sm:min-h-[420px]">
      <motion.div
        aria-hidden="true"
        animate={{ scale: [1, 1.05, 1], opacity: [0.55, 0.75, 0.55] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute size-72 rounded-full bg-primary/8 blur-3xl sm:size-96"
      />

      <motion.svg
        viewBox="0 0 560 420"
        role="img"
        aria-label="Ilustração animada de uma página de imóvel com candidatos organizados"
        className="relative z-10 h-full w-full"
        initial="hidden"
        animate="show"
      >
        <defs>
          <linearGradient id="homeCardGradient" x1="90" x2="470" y1="70" y2="360" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" />
            <stop offset="1" stopColor="#f3f0eb" />
          </linearGradient>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="#0f172a" floodOpacity="0.13" />
          </filter>
        </defs>

        <motion.circle
          cx="280"
          cy="210"
          r="174"
          fill="#2f6f5e"
          opacity="0.08"
          animate={{ r: [164, 180, 164] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.circle
          cx="452"
          cy="104"
          r="30"
          fill="#2f6f5e"
          opacity="0.18"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.circle
          cx="104"
          cy="318"
          r="22"
          fill="#1f2523"
          opacity="0.08"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
        />

        <motion.g
          filter="url(#softShadow)"
          variants={{
            hidden: { opacity: 0, y: 28, scale: 0.96 },
            show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: smoothEase } },
          }}
        >
          <rect x="116" y="88" width="328" height="248" rx="34" fill="url(#homeCardGradient)" stroke="#ffffff" strokeWidth="3" />
          <rect x="142" y="118" width="276" height="118" rx="24" fill="#1f2523" />
          <path d="M186 183L280 123L374 183V236H186V183Z" fill="#ffffff" opacity="0.96" />
          <path d="M171 183L280 111L389 183" fill="none" stroke="#2f6f5e" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="253" y="185" width="54" height="51" rx="10" fill="#2f6f5e" />
          <rect x="208" y="188" width="30" height="28" rx="8" fill="#f3f0eb" />
          <rect x="322" y="188" width="30" height="28" rx="8" fill="#f3f0eb" />
        </motion.g>

        <motion.g animate={{ y: [0, -7, 0] }} transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }} filter="url(#softShadow)">
          <rect x="76" y="256" width="184" height="82" rx="24" fill="#ffffff" />
          <circle cx="111" cy="297" r="17" fill="#f3f0eb" />
          <path d="M101 300C106 289 116 289 121 300" stroke="#2f6f5e" strokeWidth="5" strokeLinecap="round" fill="none" />
          <rect x="140" y="282" width="82" height="9" rx="4.5" fill="#1f2523" opacity="0.82" />
          <rect x="140" y="302" width="58" height="8" rx="4" fill="#94a3b8" opacity="0.62" />
        </motion.g>

        <motion.g animate={{ y: [0, 8, 0] }} transition={{ duration: 5.1, repeat: Infinity, ease: "easeInOut" }} filter="url(#softShadow)">
          <rect x="306" y="258" width="184" height="82" rx="24" fill="#ffffff" />
          <circle cx="341" cy="299" r="17" fill="#f3f0eb" />
          <path d="M331 302C336 291 346 291 351 302" stroke="#2f6f5e" strokeWidth="5" strokeLinecap="round" fill="none" />
          <rect x="370" y="284" width="78" height="9" rx="4.5" fill="#1f2523" opacity="0.82" />
          <rect x="370" y="304" width="72" height="8" rx="4" fill="#94a3b8" opacity="0.62" />
        </motion.g>

        <motion.g animate={{ x: [-6, 8, -6], opacity: [0.45, 0.9, 0.45] }} transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}>
          <path d="M254 296H304" stroke="#2f6f5e" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 12" />
          <path d="M278 287L303 296L278 305" fill="none" stroke="#2f6f5e" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.g>

        <motion.g
          variants={{
            hidden: { opacity: 0, x: 24 },
            show: { opacity: 1, x: 0, transition: { delay: 0.3, duration: 0.65, ease: smoothEase } },
          }}
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
          filter="url(#softShadow)"
        >
          <rect x="326" y="90" width="148" height="58" rx="20" fill="#ffffff" />
          <circle cx="354" cy="119" r="12" fill="#2f6f5e" />
          <path d="M350 119L354 123L362 114" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="378" y="108" width="62" height="8" rx="4" fill="#1f2523" opacity="0.78" />
          <rect x="378" y="126" width="42" height="7" rx="3.5" fill="#94a3b8" opacity="0.6" />
        </motion.g>
      </motion.svg>
    </div>
  )
}
