import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Stats from './components/Stats';
import Skills from './components/Skills';
import Services from './components/Services';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CustomCursor from './components/CustomCursor';
import CanvasParticles from './components/CanvasParticles';

function App() {
  return (
    <div className="relative min-h-screen bg-cyber-black text-cyber-white selection:bg-cyber-accent selection:text-white overflow-clip overflow-x-clip">
      
      {/* Cinematic Background Layers */}
      <div className="cinematic-vignette"></div>
      <div className="noise-overlay"></div>
      
      {/* Animated Light Rays / Blobs */}
      <div className="bg-blob bg-blob-accent w-[800px] h-[800px] top-[-20%] left-[-10%] animate-pulse-slow"></div>
      <div className="bg-blob bg-blob-orange w-[600px] h-[600px] bottom-[-10%] right-[-5%] animate-float-slow"></div>
      
      {/* Background Interactive Particles */}
      <CanvasParticles />

      {/* Custom Trailing Cursor */}
      <CustomCursor />

      <AnimatePresence mode="wait">
        <div key="main-app">
          {/* Fixed Header Elements */}
          <Navbar />

          {/* Main Sections */}
          <main className="relative z-20">
            <Hero />
            <About />
            <Stats />
            <Skills />
            <Services />
            <Projects />
            <Contact />
          </main>

          {/* Footer */}
          <Footer />
        </div>
      </AnimatePresence>
    </div>
  );
}

export default App;
