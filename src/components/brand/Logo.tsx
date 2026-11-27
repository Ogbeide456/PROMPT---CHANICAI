"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

export const LOGO_ASSET_PATH = "/brand/promptchanic-logo.png";

export type LogoVariant = "sm" | "md" | "lg";

interface LogoProps {
  variant?: LogoVariant;
  href?: string | null;
  className?: string;
}

const VARIANT_DIMENSIONS: Record<LogoVariant, string> = {
  sm: "h-10 w-auto",
  md: "h-12 w-auto",
  lg: "h-16 w-auto",
};

export function Logo({
  variant = "md",
  href = "/",
  className = "",
}: LogoProps) {
  const mark = (
    <motion.span
      whileHover={{ scale: 1.03 }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      className={`inline-flex items-center p-1 ${className}`}
    >
      <Image
        src={LOGO_ASSET_PATH}
        alt="PromptChanic logo"
        width={580}
        height={282}
        priority
        className={VARIANT_DIMENSIONS[variant]}
      />
    </motion.span>
  );

  if (!href) {
    return mark;
  }

  return (
    <Link
      href={href}
      aria-label="PromptChanic — Home"
      className="inline-flex items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
    >
      {mark}
    </Link>
  );
}
