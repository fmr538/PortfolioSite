import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";

export function Hero() {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center relative px-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center max-w-3xl"
      >
        <p className="font-mono text-cyan-400 mb-4 text-sm md:text-base">
          {">"} import portfolio as me
        </p>
        <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight mb-6">
          Filip Marčić
        </h1>
        <h2 className="text-xl md:text-2xl text-slate-300 mb-8">
          Data Scientist <span className="text-cyan-400">/</span> ML Engineer
        </h2>
        <p className="text-slate-400 leading-relaxed mb-10 max-w-xl mx-auto">
          M.Sc. student in Belgrade building machine learning from first
          principles — flow-matching policies, RL agents, and classical models
          implemented from scratch.
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() =>
              document.getElementById("playground")?.scrollIntoView({ behavior: "smooth" })
            }
            className="px-6 py-3 rounded-lg bg-cyan-500 text-slate-950 font-medium hover:bg-cyan-400 transition-colors"
          >
            Try the ML Playground
          </button>
          <button
            onClick={() =>
              document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })
            }
            className="px-6 py-3 rounded-lg border border-slate-600 text-slate-200 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
          >
            View Projects
          </button>
        </div>
      </motion.div>

      <motion.button
        onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
        className="absolute bottom-10 text-slate-500 hover:text-cyan-400 transition-colors"
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 1.8 }}
        aria-label="Scroll down"
      >
        <ArrowDown size={24} />
      </motion.button>
    </section>
  );
}
