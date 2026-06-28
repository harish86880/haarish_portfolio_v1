import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiMenuAlt3, HiX } from 'react-icons/hi';

const navLinks = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Services', href: '#services' },
  { name: 'Projects', href: '#projects' },
  { name: 'Contact', href: '#contact' },
];

const Navbar = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Monitor scroll height for progress and background changes
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress((window.scrollY / totalScroll) * 100);
      }
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Intersection Observer to track current active section
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-40% 0px -50% 0px',
      threshold: 0,
    };

    const handleIntersection = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersection, observerOptions);

    navLinks.forEach((link) => {
      const element = document.querySelector(link.href);
      if (element) observer.observe(element);
    });

    return () => {
      navLinks.forEach((link) => {
        const element = document.querySelector(link.href);
        if (element) observer.unobserve(element);
      });
    };
  }, []);

  return (
    <>
      {/* Scroll Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-[2px] z-[60] bg-cyber-black">
        <motion.div
          className="h-full bg-cyber-accent cyber-glow"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 flex justify-center ${
          scrolled ? 'pt-4' : 'pt-8'
        } px-4`}
      >
        <motion.div 
          layout
          className={`flex items-center justify-between transition-all duration-500 rounded-full glass-panel overflow-hidden ${
            scrolled ? 'w-full max-w-4xl px-6 py-3' : 'w-full max-w-6xl px-8 py-5 border-transparent bg-transparent backdrop-blur-none shadow-none'
          }`}
        >
          {/* Logo */}
          <a href="#home" className="flex items-center space-x-2 group shrink-0">
            <span className="text-xl md:text-2xl font-black font-display tracking-widest text-cyber-white uppercase">
              HAR<span className="text-cyber-accent transition-all duration-300 group-hover:text-accent-glow">ISH</span>
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-cyber-orange group-hover:animate-ping" />
          </a>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-2 lg:space-x-4">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  className={`relative px-4 py-2 text-sm font-medium tracking-wider transition-colors duration-300 rounded-full overflow-hidden ${
                    isActive ? 'text-cyber-white' : 'text-gray-400 hover:text-cyber-white'
                  }`}
                >
                  <span className="relative z-10">{link.name}</span>
                  {/* Underline/Background Indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavBg"
                      className="absolute inset-0 bg-white/5 border border-white/10 rounded-full"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </a>
              );
            })}
          </div>

          {/* Action button */}
          <div className="hidden md:block shrink-0">
            <a
              href="#contact"
              className="relative group overflow-hidden px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest text-white border border-white/20 transition-all duration-500 hover:border-cyber-accent hover:shadow-[0_0_20px_rgba(217,4,41,0.4)] block"
            >
              <span className="relative z-10">Let's Talk</span>
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-cyber-accent via-cyber-orange to-cyber-accent group-hover:animate-gradient-sweep opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"></div>
            </a>
          </div>

          {/* Mobile Hamburguer */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-cyber-white hover:text-cyber-accent transition-colors z-50 relative p-2 bg-white/5 rounded-full"
            aria-label="Toggle Menu"
          >
            <motion.div animate={{ rotate: mobileMenuOpen ? 90 : 0 }}>
              {mobileMenuOpen ? <HiX size={24} /> : <HiMenuAlt3 size={24} />}
            </motion.div>
          </button>
        </motion.div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="absolute top-20 left-4 right-4 glass-panel rounded-3xl overflow-hidden md:hidden shadow-2xl"
            >
              <div className="px-6 py-8 flex flex-col space-y-4">
                {navLinks.map((link, i) => {
                  const isActive = activeSection === link.href.substring(1);
                  return (
                    <motion.a
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`text-lg font-medium tracking-wide flex items-center justify-between p-3 rounded-xl transition-all ${
                        isActive ? 'bg-white/10 text-cyber-white' : 'text-gray-400 hover:bg-white/5 hover:text-cyber-white'
                      }`}
                    >
                      <span>{link.name}</span>
                      {isActive && <motion.span layoutId="mobileActive" className="h-2 w-2 rounded-full bg-cyber-accent cyber-glow" />}
                    </motion.a>
                  );
                })}
                <motion.a
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  href="#contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center mt-4 px-6 py-4 rounded-xl text-sm font-semibold uppercase tracking-widest bg-gradient-to-r from-cyber-accent to-cyber-orange text-white shadow-lg"
                >
                  Contact Me
                </motion.a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
};

export default Navbar;
