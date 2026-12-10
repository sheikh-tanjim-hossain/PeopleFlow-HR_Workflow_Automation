import { motion } from "motion/react";

export default function GlobalSpinner() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#f3f8fc]/65 backdrop-blur-[2px]"
      role="status"
      aria-label="Loading page"
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/95 px-5 py-3.5 shadow-lg shadow-primary/10"
      >
        <div className="h-5 w-5 animate-spin rounded-full border-[2.5px] border-primary/20 border-t-primary" />
        <span className="text-xs font-semibold tracking-wide text-slate-600">
          Loading...
        </span>
      </motion.div>
    </motion.div>
  );
}
