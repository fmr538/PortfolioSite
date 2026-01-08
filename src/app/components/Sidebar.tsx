import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth' });
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-6 left-6 z-50 md:hidden bg-orange-600 p-3 rounded-full text-white"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen bg-o text-white p-8 z-40 transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } w-64 flex flex-col justify-between`}
      >
        <div>
          <h1 className="text-2xl mb-2">Filip Marcic</h1>
          <p className="text-orange-500 text-sm mb-12">
            Master of Computer and<br />
            Information Sciences
          </p>

          <nav className="space-y-4">
            <button
              onClick={() => scrollToSection('about')}
              className="block text-left hover:text-orange-500 transition-colors uppercase text-sm tracking-wider"
            >
              About
            </button>
            <button
              onClick={() => scrollToSection('demo')}
              className="block text-left hover:text-orange-500 transition-colors uppercase text-sm tracking-wider"
            >
              Interactive Demo
            </button>
            <button
              onClick={() => scrollToSection('projects')}
              className="block text-left hover:text-orange-500 transition-colors uppercase text-sm tracking-wider"
            >
              Projects
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="block text-left hover:text-orange-500 transition-colors uppercase text-sm tracking-wider"
            >
              Contact
            </button>
          </nav>
        </div>

        <div className="text-xs text-gray-500">
          © 2026 Portfolio
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
