"use client";

import { Star } from "lucide-react";
import { motion } from "motion/react";

interface PointsBadgeProps {
  points: number;
}

export default function PointsBadge({ points }: PointsBadgeProps) {
  return (
    <motion.span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ background: "rgba(234,179,8,0.15)", color: "rgba(250,204,21,0.9)" }}
      key={points}
      initial={{ scale: 1.2 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    >
      <Star className="w-3 h-3 fill-current" />
      {points}
    </motion.span>
  );
}
