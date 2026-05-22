import { motion } from "framer-motion";

export function SplashLoader({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/20 bg-slate-900/70 px-10 py-8">
        <motion.div
          className="h-14 w-14 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600"
          animate={{ scale: [1, 1.12, 1], rotate: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
        />
        <p className="text-sm font-semibold tracking-wide text-white">BIZFLOW</p>
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-white/15">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-blue-400 to-purple-400"
            animate={{ x: ["-110%", "120%"] }}
            transition={{ repeat: Infinity, duration: 1.3, ease: "easeInOut" }}
          />
        </div>
      </div>
    </div>
  );
}
