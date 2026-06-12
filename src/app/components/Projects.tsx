import { motion } from "motion/react";
import { Github } from "lucide-react";

const GH = "https://github.com/fmr538";

const PROJECTS = [
  {
    title: "Flow Matching Behavioral Cloning",
    description:
      "Flow Matching Policy using continuous-time normalizing flows to model multimodal action distributions in offline imitation learning. State-conditioned neural ODE policies benchmarked against Gaussian baselines on MuJoCo and D4RL.",
    tags: ["Flow Matching", "Neural ODE", "MuJoCo", "D4RL"],
    github: GH,
  },
  {
    title: "COMAP Wordle Mathematical Model",
    description:
      "Forecasted Wordle player counts with exponential Ridge regression, predicted full guess distributions from engineered linguistic features (Ridge vs. softmax vs. CatBoost, compared via KL divergence), and tiered word difficulty with a regression-then-classify pipeline.",
    tags: ["Ridge", "CatBoost", "Time Series", "Feature Engineering"],
    github: GH,
  },
  {
    title: "RL: Q-Learning & Policy Gradients",
    description:
      "Stochastic grid-world simulator with agents trained via Q-learning and REINFORCE. ε-greedy exploration, learning-rate strategies, convergence under different discount factors, and visualized training dynamics.",
    tags: ["Reinforcement Learning", "Q-Learning", "REINFORCE"],
    github: GH,
  },
  {
    title: "MLP with Backpropagation",
    description:
      "Multilayer perceptron and the full backpropagation algorithm implemented from scratch — no autograd, just NumPy and the chain rule.",
    tags: ["NumPy", "Neural Networks", "From Scratch"],
    github: `${GH}/MLP_with_backpropagation`,
  },
  {
    title: "SVM: Primal & Dual Solvers",
    description:
      "Support vector machine implementation with both primal and dual formulations, exploring margins, kernels, and the optimization behind the classifier.",
    tags: ["SVM", "Optimization", "Kernels"],
    github: `${GH}/SVM`,
  },
  {
    title: "Multinomial Ridge Regression",
    description:
      "N-th degree polynomial ridge regression with multiple k-fold cross-validation strategies for degree and regularization selection.",
    tags: ["Ridge", "Cross-Validation", "Python"],
    github: `${GH}/MultinomialRegression`,
  },
  {
    title: "Gene Expression Clustering",
    description:
      "Functional pipeline for normalizing and filtering gene-expression data, then clustering expression profiles with k-means.",
    tags: ["K-Means", "Bioinformatics", "Python"],
    github: `${GH}/Gene-expression-normalization-and-clustering-using-k-means-in-Python`,
  },
  {
    title: "Smith-Waterman on CUDA",
    description:
      "Diagonal (anti-diagonal wavefront) variant of the Smith-Waterman local alignment algorithm implemented on the GPU with CUDA.",
    tags: ["CUDA", "GPU", "Bioinformatics"],
    github: `${GH}/Diagonal-Smith-Waterman-algorithm-CUDA-implementation`,
  },
  {
    title: "This Site",
    description:
      "The page you're on — Three.js parallax background plus the neural network, k-means, and regression demos above, all implemented from scratch in TypeScript.",
    tags: ["TypeScript", "Three.js", "React"],
    github: `${GH}/PortfolioSite`,
  },
];

export function Projects() {
  return (
    <section id="projects" className="py-28 px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <p className="font-mono text-cyan-400 text-sm mb-2"># 03</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Projects</h2>
          <p className="text-slate-400 mb-12">
            Selected work — more on{" "}
            <a href={GH} className="text-cyan-400 hover:underline">
              github.com/fmr538
            </a>
            .
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PROJECTS.map((p, i) => (
            <motion.article
              key={p.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              className="group rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-6 flex flex-col hover:border-cyan-500/40 hover:-translate-y-1 transition-all duration-300"
            >
              <h3 className="text-white font-semibold text-lg mb-3 group-hover:text-cyan-400 transition-colors">
                {p.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed flex-1 mb-4">
                {p.description}
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {p.tags.map((t) => (
                  <span
                    key={t}
                    className="text-xs font-mono px-2 py-1 rounded bg-slate-800 text-cyan-300/80"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <a
                href={p.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-cyan-400 transition-colors"
                aria-label={`${p.title} on GitHub`}
              >
                <Github size={16} /> View on GitHub
              </a>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
