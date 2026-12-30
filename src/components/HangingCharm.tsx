"use client";

import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import { X } from "lucide-react";
import type { Product } from "@/data/store";

interface HangingCharmProps {
  instanceId: string;
  product: Product;
  xPercent: number;
  yPercent: number;
  swingTrigger: number;
  initialDirection?: number;
  onNudge: (instanceId: string) => void;
  onRemove: (instanceId: string) => void;
}

export function HangingCharm({
  instanceId,
  product,
  xPercent,
  yPercent,
  swingTrigger,
  initialDirection = 1,
  onNudge,
  onRemove,
}: HangingCharmProps) {
  const controls = useAnimationControls();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) {
      controls.set({ rotate: 0, scale: 1 });
      return;
    }

    const dir = swingTrigger % 2 === 0 ? initialDirection : -initialDirection;
    controls.stop();
    controls.start({
      rotate: [dir * 18, dir * -11, dir * 6.5, dir * -3, dir * 1.2, 0],
      scale: [0.96, 1.03, 1],
      transition: {
        duration: 1.9,
        ease: [0.22, 1, 0.36, 1],
        times: [0, 0.22, 0.44, 0.66, 0.84, 1],
      },
    });
  }, [controls, swingTrigger, initialDirection, shouldReduceMotion]);

  return (
    <div
      className="pointer-events-none absolute z-20"
      style={{
        left: `${xPercent}%`,
        top: `${yPercent}%`,
        width: "24%",
        maxWidth: "108px",
        minWidth: "66px",
        transform: "translate(-50%, -6%)",
      }}
    >
      {/* Spring pendulum anchored right on the top jump ring */}
      <motion.div
        animate={controls}
        style={{ transformOrigin: "50% 6%" }}
        className="pointer-events-auto relative"
      >
        <button
          type="button"
          onClick={() => onNudge(instanceId)}
          aria-label={`Senggol ${product.nama} supaya berayun`}
          title={`Tap untuk menyenggol ${product.nama}`}
          className="group block w-full cursor-pointer select-none rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E] focus-visible:ring-offset-2"
        >
          <img
            src={product.foto[0]}
            alt={product.nama}
            draggable={false}
            className="h-auto w-full select-none object-contain drop-shadow-[0_12px_16px_rgba(17,17,20,0.18)] transition-transform duration-200 group-hover:scale-[1.03] group-active:scale-[0.97]"
          />
        </button>

        {/* Small accessible remove button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(instanceId);
          }}
          aria-label={`Lepas ${product.nama}`}
          className="absolute -right-1.5 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full border border-zinc-200 bg-white/95 text-zinc-700 shadow-sm transition hover:border-[#E0849E] hover:bg-[#E0849E] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </motion.div>
    </div>
  );
}
