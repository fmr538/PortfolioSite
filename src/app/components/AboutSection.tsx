import { Github, Linkedin, Mail } from 'lucide-react';

export function AboutSection() {
  return (
    <section
      id="about"
      className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white"
    >
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl mb-6 animate-fade-in">
            Hi, I'm <span className="text-yellow-300">Your Name</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-100">
            A passionate developer & data scientist creating innovative solutions
          </p>
          <p className="text-lg mb-12 text-gray-200 max-w-2xl mx-auto">
            I specialize in building beautiful web applications and extracting
            meaningful insights from data. Welcome to my portfolio where I
            showcase my journey through code, data, and design.
          </p>
          
          <div className="flex gap-6 justify-center">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-sm"
            >
              <Github size={24} />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-sm"
            >
              <Linkedin size={24} />
            </a>
            <a
              href="mailto:your.email@example.com"
              className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-sm"
            >
              <Mail size={24} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
