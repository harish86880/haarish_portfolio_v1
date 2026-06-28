import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FiCode, FiLayers, FiSmartphone, FiMonitor } from 'react-icons/fi';

const servicesData = [
  {
    icon: <FiCode size={28} />,
    title: 'Frontend Development',
    description: 'Building modern, clean, and optimized web structures using HTML5, CSS3, and modern JavaScript standards.',
    features: ['W3C Standards', 'Semantic HTML', 'SEO Friendly Code']
  },
  {
    icon: <FiMonitor size={28} />,
    title: 'React Development',
    description: 'Architecting high-performance Single Page Applications with optimized state management and reusable components.',
    features: ['React Hooks', 'Context API & Redux', 'Virtual DOM Tuning']
  },
  {
    icon: <FiSmartphone size={28} />,
    title: 'Responsive Web Design',
    description: 'Designing fully fluid, mobile-first web interfaces that deliver a seamless experience on any device size.',
    features: ['Tailwind Integration', 'Fluid Breakpoints', 'Cross-Device QA']
  },
  {
    icon: <FiLayers size={28} />,
    title: 'UI/UX Implementation',
    description: 'Transforming custom Figma layouts into pixel-perfect, micro-animated, and highly interactive realities.',
    features: ['Framer Motion', 'Micro-Interactions', 'Aesthetics Focus']
  }
];

const Services = () => {
  const containerRef = useRef(null);
  
  // Horizontal scroll effect setup
  const { scrollYProgress } = useScroll({
    target: containerRef,
  });

  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-50%"]);

  return (
    <section id="services" ref={containerRef} className="relative py-32 h-[300vh] bg-cyber-black">
      
      {/* Sticky container to hold the horizontal scrolling content */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-start overflow-hidden pt-28 pb-8 md:pt-32">
        
        {/* Section title - Now in standard flow, not absolute */}
        <div className="relative max-w-[1400px] mx-auto px-6 lg:px-12 w-full z-30 mb-8 flex-shrink-0">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end">
            <div className="text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="flex items-center space-x-4 mb-4"
              >
                <div className="h-[1px] w-12 bg-cyber-accent"></div>
                <span className="text-xs font-semibold tracking-[0.2em] text-cyber-orange uppercase">My Offerings</span>
              </motion.div>
              <motion.h2
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="heading-lg text-white"
              >
                Core <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-accent to-cyber-orange">Services</span>
              </motion.h2>
            </div>
            
            <motion.p 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="body-elegant max-w-sm text-right hidden md:block"
            >
              Scroll down to explore my specialized disciplines in building the future of the web.
            </motion.p>
          </div>
        </div>

        {/* Horizontal Timeline Track */}
        <div className="relative flex-1 flex flex-col justify-center w-full min-h-[400px]">
          {/* Continuous Line Background */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[200vw] h-[1px] bg-white/10 z-0"></div>
          
          <motion.div style={{ x }} className="flex gap-16 md:gap-32 px-6 lg:px-12 z-10 w-[200vw] h-[2px] items-center">
            {servicesData.map((service, index) => (
              <div 
                key={service.title} 
                className="relative w-[300px] md:w-[450px] shrink-0 group flex flex-col justify-center"
              >
                {/* Node on the timeline */}
                <div className="absolute top-1/2 left-0 -translate-y-1/2 w-4 h-4 rounded-full bg-cyber-black border-2 border-cyber-accent group-hover:bg-cyber-accent group-hover:shadow-[0_0_20px_rgba(217,4,41,0.6)] transition-all duration-500 z-20"></div>

                {/* Content alternating top and bottom */}
                <div className={`pl-12 w-full absolute left-0 ${index % 2 === 0 ? 'bottom-[15px] pb-8' : 'top-[15px] pt-8'}`}>
                  
                  {/* Vertical connector line */}
                  <div className={`absolute left-[7px] w-[1px] bg-white/10 group-hover:bg-cyber-accent transition-colors duration-500 ${index % 2 === 0 ? 'bottom-0 h-8' : 'top-0 h-8'}`}></div>
                  
                  <div className="glass-panel p-8 rounded-3xl border border-white/5 bg-white/5 group-hover:bg-white/10 transition-colors duration-500 hover:-translate-y-2 group-hover:border-white/20 w-full relative z-30">
                    <div className="w-16 h-16 rounded-2xl bg-cyber-black border border-white/10 flex items-center justify-center text-cyber-accent mb-6 group-hover:scale-110 group-hover:text-cyber-orange transition-all duration-500">
                      {service.icon}
                    </div>
                    
                    <h3 className="text-2xl font-display font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-400 transition-all duration-300">
                      {service.title}
                    </h3>
                    
                    <p className="text-gray-400 text-sm leading-relaxed mb-6 font-light">
                      {service.description}
                    </p>

                    <ul className="space-y-3 mt-auto border-t border-white/10 pt-6">
                      {service.features.map((feat, idx) => (
                        <li key={idx} className="flex items-center space-x-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyber-orange/50" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

              </div>
            ))}
          </motion.div>
        </div>

      </div>
    </section>
  );
};

export default Services;
