import { motion } from "motion/react";
import { Brain, Database, LineChart, Cpu } from "lucide-react";

const SKILLS = [
  {
    icon: Brain,
    title: "Machine Learning",
    items: ["PyTorch", "Keras", "scikit-learn", "OpenCV"],
  },
  {
    icon: Database,
    title: "Data & Analysis",
    items: ["pandas", "NumPy", "R", "Power BI", "MySQL"],
  },
  {
    icon: Cpu,
    title: "Languages",
    items: ["Python", "C/C++", "Java", "Julia", "MATLAB"],
  },
  {
    icon: LineChart,
    title: "Tools",
    items: ["Git", "Docker", "Jupyter", "LaTeX", "Orange"],
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
};

export function About() {
  return (
    <section id="about" className="py-28 px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div {...fadeUp} transition={{ duration: 0.6 }}>
          <p className="font-mono text-cyan-400 text-sm mb-2"># 01</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-12">About Me</h2>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 items-start">
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="space-y-5 text-slate-300 leading-relaxed"
          >
            <p>
              Hi, I'm Filip — a data scientist and ML engineer from Belgrade,
              Serbia. I hold a bachelor's degree in Computer Science from the
              School of Computing and am currently pursuing a master's in
              Computer and Electrical Engineering at the School of Electrical
              Engineering, with coursework in mathematical modeling and
              simulation, AI, machine learning, and statistical signal
              analysis.
            </p>
            <p>
              I like building things from first principles: I've implemented
              backpropagation, SVMs, and ridge regression from scratch, trained
              flow-matching policies for offline imitation learning on MuJoCo
              and D4RL benchmarks, and built forecasting and classification
              pipelines for the COMAP mathematical modeling competition.
            </p>
            <p>
              For a year I worked as a teaching assistant at the School of
              Computing — designing and grading programming assignments and
              leading tutorials and student consultations.
            </p>

            <div className="flex flex-wrap gap-6 pt-4">
              <Stat value="B.Sc." label="Computer Science" />
              <Stat value="M.Sc." label="in progress" />
              <Stat value="1 yr" label="teaching assistant" />
            </div>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-4">
            {SKILLS.map((s, i) => (
              <motion.div
                key={s.title}
                {...fadeUp}
                transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
                className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-5 hover:border-cyan-500/40 transition-colors"
              >
                <s.icon className="text-cyan-400 mb-3" size={22} />
                <h3 className="text-white font-medium mb-3">{s.title}</h3>
                <div className="flex flex-wrap gap-2">
                  {s.items.map((it) => (
                    <span
                      key={it}
                      className="text-xs font-mono px-2 py-1 rounded bg-slate-800 text-slate-300"
                    >
                      {it}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="text-2xl font-bold text-cyan-400">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  );
}
