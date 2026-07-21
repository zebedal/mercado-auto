"use client"

import type { ReactNode } from "react"
import { motion } from "framer-motion"

import { fadeScale, fadeUp, smoothEase, stagger } from "@/components/home/motion"

type MotionBoxProps = {
  children: ReactNode
  className?: string
}

export function FadeUpBox({ children, className }: MotionBoxProps) {
  return <motion.div variants={fadeUp} className={className}>{children}</motion.div>
}

export function FadeScaleBox({ children, className }: MotionBoxProps) {
  return <motion.div variants={fadeScale} className={className}>{children}</motion.div>
}

export function StaggerBox({ children, className }: MotionBoxProps) {
  return <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-120px" }} className={className}>{children}</motion.div>
}

export function HeroStaggerBox({ children, className }: MotionBoxProps) {
  return <motion.div variants={stagger} initial="hidden" animate="show" className={className}>{children}</motion.div>
}

export function HoverLift({ children, className }: MotionBoxProps) {
  return <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className={className}>{children}</motion.div>
}

export function HeroVisualBox({ children, className }: MotionBoxProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.14, duration: 0.72, ease: smoothEase }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function InViewBox({ children, className }: MotionBoxProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-120px" }}
      transition={{ duration: 0.62, ease: smoothEase }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function FinalCtaBox({ children, className }: MotionBoxProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-120px" }}
      transition={{ duration: 0.55, ease: smoothEase }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
