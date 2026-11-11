"use client";

import { useEffect, useRef } from "react";
import { motion, useInView, useSpring, useTransform } from "framer-motion";

interface StatCardProps {
  value: number;
  label: string;
  suffix?: string;
  prefix?: string;
}

export default function StatCard({
  value,
  label,
  suffix = "",
  prefix = "",
}: StatCardProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const spring = useSpring(0, { mass: 0.8, stiffness: 75, damping: 15 });
  const displayValue = useTransform(spring, (current) => {
    const rounded = Math.round(current);
    if (rounded < 10) return rounded.toString();
    if (rounded < 100) return (Math.floor(rounded / 5) * 5).toString();
    if (rounded < 1000) return (Math.floor(rounded / 10) * 10).toString();
    if (rounded < 10000) {
      const k = rounded / 1000;
      return `${k.toFixed(1)}K`;
    }
    if (rounded < 1000000) {
      const k = Math.floor(rounded / 1000);
      return `${k}K`;
    }
    const m = rounded / 1000000;
    return `${m.toFixed(1)}M`;
  });

  useEffect(() => {
    if (isInView) spring.set(value);
  }, [isInView, value, spring]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="group relative p-8 rounded-2xl bg-primary-dark/50 backdrop-blur-sm border border-primary-dark/40 hover:border-primary-dark/60 transition-colors overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-green-800/10 via-green-700/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-80 transition-opacity pointer-events-none" />

      <div className="relative text-center">
        <div className="text-4xl sm:text-5xl lg:text-6xl font-light text-white mb-2 tracking-tight flex justify-center items-baseline gap-1">
          {prefix && <span>{prefix}</span>}
          <motion.span>{displayValue}</motion.span>
          {suffix && (
            <span className="text-3xl sm:text-4xl text-neutral-400">
              {suffix}
            </span>
          )}
        </div>
        <div className="text-sm sm:text-base text-neutral-400 font-medium tracking-wide uppercase">
          {label}
        </div>
      </div>
    </motion.div>
  );
}
