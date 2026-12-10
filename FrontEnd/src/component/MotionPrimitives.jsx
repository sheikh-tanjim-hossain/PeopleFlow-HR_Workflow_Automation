import { motion } from "motion/react";

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

export function PageTransition({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: SMOOTH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function FadeIn({ children, delay = 0, y = 8, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, delay, ease: SMOOTH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerList({
  children,
  stagger = 0.045,
  delayChildren = 0.02,
  className = "",
}) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  y = 10,
  hoverLift = false,
  className = "",
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.24, ease: SMOOTH_EASE },
        },
      }}
      whileHover={
        hoverLift
          ? { y: -2, transition: { duration: 0.18, ease: "easeOut" } }
          : undefined
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedBar({ value = 0, delay = 0.08, className = "" }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${clamped}%` }}
      transition={{ duration: 0.65, delay, ease: SMOOTH_EASE }}
      className={className}
    />
  );
}
