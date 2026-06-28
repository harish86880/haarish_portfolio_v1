import { useEffect, useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useScroll, useTransform } from 'framer-motion';
import { FaLinkedinIn, FaGithub, FaInstagram } from 'react-icons/fa';
import { MdEmail } from 'react-icons/md';

const Hero = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const yText = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const yImage = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  // Magnetic Button Effect
  const [hovered, setHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 15, stiffness: 150 };
  const magneticX = useSpring(mouseX, springConfig);
  const magneticY = useSpring(mouseY, springConfig);

  const handleMouseMove = (e) => {
    const { currentTarget, clientX, clientY } = e;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) * 0.2;
    const y = (clientY - (top + height / 2)) * 0.2;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHovered(false);
  };

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center pt-32 pb-16 overflow-hidden"
    >
      <motion.div style={{ opacity }} className="w-full h-full relative z-10 flex flex-col justify-center">
        
        {/* Background Image Integration */}
        <motion.div 
          style={{ y: yImage }}
          className="absolute right-0 top-0 w-[80%] md:w-[50%] h-[120%] z-0 pointer-events-none opacity-40 mix-blend-screen"
        >
          {/* Using a mask image to blend the portrait seamlessly into the background */}
          <div 
            className="w-full h-full bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: 'url(/harish_portrait.png)',
              WebkitMaskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 70%)',
              maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 70%)',
              filter: 'contrast(1.2) brightness(0.8) sepia(0.2) hue-rotate(-10deg)',
            }}
          />
        </motion.div>

        {/* Foreground Content */}
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 w-full relative z-20">
          <motion.div style={{ y: yText }} className="flex flex-col items-start text-left max-w-4xl">
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex items-center space-x-3 mb-8"
            >
              <div className="h-[1px] w-12 bg-cyber-accent"></div>
              <span className="text-sm font-semibold tracking-[0.2em] text-cyber-orange uppercase">
                Available for Freelance
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="heading-xl mb-6 relative"
            >
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyber-white to-gray-500">
                Hi, I'm
              </span>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyber-accent to-cyber-orange drop-shadow-[0_0_30px_rgba(217,4,41,0.5)]">
                Harish
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="body-elegant max-w-2xl mb-12"
            >
              I create cinematic, award-winning web experiences that merge cutting-edge technology with high-end luxury design.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.7 }}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-6 w-full"
            >
              {/* Magnetic Primary Button */}
              <motion.div
                className="magnetic-wrap"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                onMouseEnter={() => setHovered(true)}
                style={{ x: magneticX, y: magneticY }}
              >
                <a
                  href="#contact"
                  className="relative overflow-hidden group flex items-center justify-center px-10 py-5 rounded-full bg-transparent border border-cyber-accent/50 text-white font-bold text-sm uppercase tracking-[0.2em] transition-all duration-300"
                >
                  <span className="relative z-10 transition-colors duration-300 group-hover:text-cyber-black">Hire Me</span>
                  <div className="absolute inset-0 bg-cyber-accent translate-y-[100%] rounded-full group-hover:translate-y-0 transition-transform duration-500 ease-[0.16,1,0.3,1] z-0"></div>
                  <div className="absolute inset-0 bg-cyber-orange translate-y-[100%] rounded-full group-hover:translate-y-0 transition-transform duration-500 delay-75 ease-[0.16,1,0.3,1] z-0"></div>
                  <div className="absolute inset-0 bg-white translate-y-[100%] rounded-full group-hover:translate-y-0 transition-transform duration-500 delay-150 ease-[0.16,1,0.3,1] z-0"></div>
                </a>
              </motion.div>

              {/* Secondary Button */}
              <a
                href="#"
                onClick={(e) => e.preventDefault()}
                className="group relative px-8 py-5 flex items-center space-x-2 text-sm font-semibold uppercase tracking-[0.1em] text-gray-400 hover:text-white transition-colors duration-300"
              >
                <span>Download Resume</span>
                <div className="h-[1px] w-0 bg-white group-hover:w-8 transition-all duration-500 absolute bottom-3 left-8"></div>
              </a>
            </motion.div>

            {/* Social Icons integrated seamlessly */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1 }}
              className="mt-16 flex items-center space-x-6"
            >
              {[
                { icon: FaLinkedinIn, href: "https://linkedin.com/in/harish" },
                { icon: FaGithub, href: "https://github.com/harish" },
                { icon: FaInstagram, href: "https://instagram.com/harish" },
                { icon: MdEmail, href: "mailto:harish@example.com" }
              ].map((social, idx) => (
                <a
                  key={idx}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-500 hover:text-cyber-accent transition-all duration-300 transform hover:scale-110 hover:-translate-y-1"
                >
                  <social.icon size={22} />
                </a>
              ))}
            </motion.div>

          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
