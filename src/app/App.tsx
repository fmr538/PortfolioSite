import { Background3D } from "./components/three/Background3D";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Playground } from "./components/Playground";
import { Projects } from "./components/Projects";
import { Contact } from "./components/Contact";

export default function App() {
  // ?shot: skip entrance animations so headless screenshots capture content
  const shotMode =
    typeof window !== "undefined" && window.location.search.includes("shot");

  return (
    <div className="relative min-h-screen bg-slate-950 text-white">
      {shotMode && (
        <style>{`main [style] { opacity: 1 !important; transform: none !important; }`}</style>
      )}
      <Background3D />
      <Nav />
      <main className="relative z-10">
        <Hero />
        <About />
        <Playground />
        <Projects />
        <Contact />
      </main>
    </div>
  );
}
