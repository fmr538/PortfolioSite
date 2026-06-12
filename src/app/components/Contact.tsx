import { motion } from "motion/react";
import { Mail, Github, Linkedin, FileText } from "lucide-react";

const LINKS = [
  { icon: Mail, label: "Email", href: "mailto:filipmarcic@hotmail.com" },
  { icon: Github, label: "GitHub", href: "https://github.com/fmr538" },
  { icon: Linkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/FilipMarcic" },
  { icon: FileText, label: "Résumé", href: "/Filip_Marcic_CV.pdf" },
];

export function Contact() {
  return (
    <section id="contact" className="py-28 px-6">
      <div className="mx-auto max-w-3xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <p className="font-mono text-cyan-400 text-sm mb-2"># 04</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Get in Touch</h2>
          <p className="text-slate-400 mb-10 max-w-xl mx-auto">
            Open to data science and ML engineering roles, research
            collaborations, and interesting problems. The fastest way to reach
            me is email.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-700 text-slate-200 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
              >
                <l.icon size={18} />
                {l.label}
              </a>
            ))}
          </div>
        </motion.div>
      </div>

      <footer className="mt-24 text-center text-xs text-slate-600 font-mono">
        © {new Date().getFullYear()} Filip Marčić · built with React, Three.js
        & gradient descent
      </footer>
    </section>
  );
}
