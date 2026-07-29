"use client"

import Image from "next/image"
import { motion } from "framer-motion"

import { fadeScale, smoothEase } from "@/components/home/motion"
import { processTimeline, processTimelineImages } from "@/components/home/home-data"

export function ProcessTimelineVisual() {
  return (
    <motion.div
      variants={fadeScale}
      className="relative overflow-hidden rounded-[2.5rem] border border-app-border bg-app-surface p-4 shadow-xl shadow-app-shadow/6 sm:p-6 lg:p-8"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_10%,rgba(47,111,94,0.022),transparent_24%),radial-gradient(circle_at_80%_0%,rgba(15,23,42,0.08),transparent_26%)]" />

      <div className="relative z-10 mb-8 hidden lg:block">
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 1000 150"
          className="h-[150px] w-full"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-120px" }}
        >
          <defs>
            <linearGradient id="processRail" x1="90" x2="910" y1="75" y2="75" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2f6f5e" stopOpacity="0.35" />
              <stop offset="0.5" stopColor="#2f6f5e" stopOpacity="1" />
              <stop offset="1" stopColor="#1f2523" stopOpacity="0.42" />
            </linearGradient>
            <filter id="railGlow" x="-10%" y="-80%" width="120%" height="260%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d="M96 76 C244 24 350 126 500 76 C650 24 756 126 904 76"
            fill="none"
            stroke="#d7cbbf"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <motion.path
            d="M96 76 C244 24 350 126 500 76 C650 24 756 126 904 76"
            fill="none"
            stroke="url(#processRail)"
            strokeWidth="4"
            strokeLinecap="round"
            filter="url(#railGlow)"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, margin: "-120px" }}
            transition={{ duration: 1.25, ease: smoothEase }}
          />

          {[
            [96, 76],
            [365, 86],
            [635, 66],
            [904, 76],
          ].map(([cx, cy], index) => (
            <motion.g key={`${cx}-${cy}`}>
              <motion.circle
                cx={cx}
                cy={cy}
                r="19"
                fill="#ffffff"
                stroke="#2f6f5e"
                strokeWidth="3"
                initial={{ scale: 0, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, margin: "-120px" }}
                transition={{ delay: 0.25 + index * 0.12, duration: 0.42, ease: smoothEase }}
              />
              <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#2f6f5e">
                {index + 1}
              </text>
              <motion.circle
                cx={cx}
                cy={cy}
                r="26"
                fill="none"
                stroke="#2f6f5e"
                strokeWidth="1.25"
                opacity="0.24"
                animate={{ r: [24, 31, 24], opacity: [0.1, 0.28, 0.1] }}
                transition={{ delay: index * 0.35, duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.g>
          ))}
        </motion.svg>
      </div>

      <div className="relative z-10 grid gap-4 lg:grid-cols-4">
        {processTimeline.map((item, index) => {
          const TimelineIcon = item.icon

          return (
            <motion.article
              key={item.title}
              variants={fadeScale}
              whileHover={{ y: -6 }}
              className="group relative min-h-[260px] overflow-hidden rounded-[1.75rem] border border-app-surface/55 bg-foreground p-5 text-app-inverse shadow-lg shadow-app-shadow/10 transition-colors hover:border-primary/40 lg:p-5"
            >
              <Image
                src={processTimelineImages[index]}
                alt=""
                fill
                sizes="(min-width: 1024px) 280px, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-app-overlay/86 via-app-overlay/64 to-app-overlay/54" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.22),transparent_26%)] opacity-70" />

              <div className="relative z-10 mb-8 flex items-center justify-between gap-4">
                <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/14 ring-1 ring-app-surface/20">
                  <TimelineIcon className="size-5" />
                </span>
                <span className="rounded-full bg-primary/8 px-3 py-1 text-xs font-semibold text-primary-foreground/78 ring-1 ring-primary/25 backdrop-blur-md">
                  Passo {item.eyebrow}
                </span>
              </div>
              <div className="relative z-10">
                <h3 className="text-xl font-semibold tracking-tight text-app-inverse">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-app-inverse/78">{item.text}</p>
              </div>
            </motion.article>
          )
        })}
      </div>
    </motion.div>
  )
}
