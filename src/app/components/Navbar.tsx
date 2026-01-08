import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const [navHeight, setNavHeight] = useState(0);

  // Measure navbar height so we can push the page content down by exactly that much
  useLayoutEffect(() => {
    const el = navRef.current;
    if (!el) return;

    const update = () => setNavHeight(el.offsetHeight);

    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);

    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Re-measure after scrolled state changes (padding changes)
  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    requestAnimationFrame(() => setNavHeight(el.offsetHeight));
  }, [scrolled]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;

    const EXTRA_GAP_PX = 16; // change this to increase/decrease the gap below navbar
    const y = el.getBoundingClientRect().top + window.scrollY - navHeight - EXTRA_GAP_PX;

    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    setMobileMenuOpen(false);
  };

  return (
    <>
    <nav
    ref={navRef}
    className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? "bg-white/90 backdrop-blur-md shadow-lg py-4" : "bg-transparent py-6"
    }`}
    >
    <div className="mx-auto w-full max-w-28xl px-6 flex items-center justify-between">
    <div className={`text-2xl transition-all duration-300 ${scrolled ? "text-gray-900" : "text-white"}`}>
    Filip Marčić
    </div>

    <div className="hidden md:flex gap-8">
    {["About", "Data Science", "Projects", "Contact"].map((item) => (
      <button
      key={item}
      onClick={() => scrollToSection(item.toLowerCase().replace(" ", "-"))}
      className={`transition-colors duration-300 hover:text-blue-500 ${
        scrolled ? "text-gray-700" : "text-white"
      }`}
      >
      {item}
      </button>
    ))}
    </div>

    <button
    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
    className={`md:hidden ${scrolled ? "text-gray-900" : "text-white"}`}
    >
    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
    </button>
    </div>

    {mobileMenuOpen && (
      <div className="md:hidden absolute top-full left-0 right-0 bg-white shadow-lg">
      <div className="flex flex-col p-6 gap-4">
      {["About", "Data Science", "Projects", "Contact"].map((item) => (
        <button
        key={item}
        onClick={() => scrollToSection(item.toLowerCase().replace(" ", "-"))}
        className="text-gray-700 hover:text-blue-500 text-left"
        >
        {item}
        </button>
      ))}
      </div>
      </div>
    )}
    </nav>

    {/* Spacer that prevents the first section from starting under the fixed navbar */}
    <div style={{ height: navHeight }} aria-hidden="true" />
    </>
  );
}
