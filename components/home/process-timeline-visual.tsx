"use client"

import Image from "next/image"
import { motion } from "framer-motion"

import { fadeScale, smoothEase } from "@/components/home/motion"
import { processTimeline, processTimelineImages } from "@/components/home/home-data"

export function ProcessTimelineVisual() {
  return (
    <motion.div
      variants={fadeScale}
      className="relative overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/6 sm:p-6"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(242,117,96,0.12),transparent_28%),radial-gradient(circle_at_82%_70%,rgba(15,23,42,0.06),transparent_30%)]" />

      <motion.svg
        aria-hidden="true"
        viewBox="0 0 860 560"
        className="absolute inset-0 hidden h-full w-full lg:block"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-120px" }}
      >
        <defs>
          <linearGradient id="timelinePath" x1="88" x2="776" y1="78" y2="540" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f27560" stopOpacity="0.15" />
            <stop offset="0.48" stopColor="#f27560" stopOpacity="0.72" />
            <stop offset="1" stopColor="#111827" stopOpacity="0.28" />
          </linearGradient>
          <filter id="timelineGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path d="M134 96 C350 12 540 92 706 206 C804 274 746 420 618 474 C462 540 282 452 144 486" fill="none" stroke="#e2e8f0" strokeWidth="18" strokeLinecap="round" />
        <motion.path
          d="M134 96 C350 12 540 92 706 206 C804 274 746 420 618 474 C462 540 282 452 144 486"
          fill="none"
          stroke="url(#timelinePath)"
          strokeWidth="12"
          strokeLinecap="round"
          filter="url(#timelineGlow)"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "-140px" }}
          transition={{ duration: 1.35, ease: smoothEase }}
        />

        {[
          [134, 96],
          [706, 206],
          [618, 474],
          [144, 486],
        ].map(([cx, cy], index) => (
          <motion.g key={`${cx}-${cy}`}>
            <motion.circle
              cx={cx}
              cy={cy}
              r="26"
              fill="#ffffff"
              stroke="#f27560"
              strokeWidth="6"
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, margin: "-120px" }}
              transition={{ delay: 0.25 + index * 0.15, duration: 0.45, ease: smoothEase }}
            />
            <motion.circle
              cx={cx}
              cy={cy}
              r="10"
              fill="#f27560"
              animate={{ scale: [1, 1.35, 1], opacity: [0.85, 1, 0.85] }}
              transition={{ delay: index * 0.28, duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.g>
        ))}

        <motion.g animate={{ x: [0, 28, 0], y: [0, -14, 0], opacity: [0.35, 0.75, 0.35] }} transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}>
          <circle cx="432" cy="104" r="8" fill="#f27560" />
          <circle cx="460" cy="98" r="4" fill="#111827" opacity="0.28" />
        </motion.g>
      </motion.svg>

      <div className="relative z-10 grid gap-4 lg:grid-cols-2 lg:gap-x-8 lg:gap-y-12 lg:py-6">
        {processTimeline.map((item, index) => {
          const TimelineIcon = item.icon

          return (
            <motion.article
              key={item.title}
              variants={fadeScale}
              whileHover={{ y: -6, scale: 1.01 }}
              className="group relative min-h-[220px] overflow-hidden rounded-[1.75rem] border border-white/55 bg-foreground p-5 text-white shadow-lg shadow-slate-900/10 transition-colors hover:border-primary/40 lg:p-6 even:lg:translate-y-12"
            >
              <Image
                src={processTimelineImages[index]}
                alt=""
                fill
                sizes="(min-width: 1024px) 360px, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-slate-950/82 via-slate-950/62 to-primary/58" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.22),transparent_26%)] opacity-70" />

              <div className="relative z-10 mb-8 flex items-center justify-between gap-4">
                <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 ring-1 ring-white/20">
                  <TimelineIcon className="size-5" />
                </span>
                <span className="rounded-full bg-primary/18 px-3 py-1 text-xs font-semibold text-[#ffd7cf] ring-1 ring-primary/25 backdrop-blur-md">
                  Passo {item.eyebrow}
                </span>
              </div>
              <div className="relative z-10">
                <h3 className="max-w-[16rem] text-xl font-semibold tracking-tight text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/78">{item.text}</p>
              </div>

              <motion.div
                aria-hidden="true"
                animate={{ opacity: [0.18, 0.36, 0.18], scale: [0.96, 1.05, 0.96] }}
                transition={{ duration: 3.8 + index * 0.35, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -right-8 -top-8 size-24 rounded-full bg-white/18 blur-2xl"
              />
            </motion.article>
          )
        })}
      </div>
    </motion.div>
  )
}
