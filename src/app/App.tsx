import { Navbar } from "./components/Navbar";
import { NewAboutSection } from "./components/NewAboutSection";
import { InteractiveDemoSection } from "./components/InteractiveDemoSection";
import { NewProjectsSection } from "./components/NewProjectsSection";
import { NewContactSection } from "./components/NewContactSection";
import { ParallaxBackground } from "./components/ParallaxBackground";

export default function App() {
  return (
    <div className="min-h-screen bg-black" style={{ position: "relative" }}>
    <ParallaxBackground intensity={0.7} imageUrl="/background.jpg" zIndex={0} />

    <Navbar />

    <main style={{ position: "relative", zIndex: 1 }}>
    <NewAboutSection />
    <InteractiveDemoSection />
    <NewProjectsSection />
    <NewContactSection />
    </main>
    </div>
  );
}
