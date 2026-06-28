import { useEffect, useState, useRef } from 'react';
import { motion, useInView, useAnimation } from 'framer-motion';
import { FaReact, FaJsSquare, FaPython, FaHtml5, FaCss3Alt, FaBootstrap, FaDatabase } from 'react-icons/fa';
import { SiTailwindcss } from 'react-icons/si';

const skillsData = [
  { name: 'React', level: 92, icon: <FaReact />, color: '#61dafb' },
  { name: 'JavaScript', level: 90, icon: <FaJsSquare />, color: '#f7df1e' },
  { name: 'Tailwind CSS', level: 95, icon: <SiTailwindcss />, color: '#06b6d4' },
  { name: 'Python', level: 85, icon: <FaPython />, color: '#3776ab' },
  { name: 'SQL', level: 80, icon: <FaDatabase />, color: '#00758f' },
  { name: 'CSS3', level: 88, icon: <FaCss3Alt />, color: '#1572b6' },
  { name: 'HTML5', level: 95, icon: <FaHtml5 />, color: '#e34f26' },
  { name: 'Bootstrap', level: 80, icon: <FaBootstrap />, color: '#7952b3' },
];

const SkillCard = ({ skill, index }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const [animatedLevel, setAnimatedLevel] = useState(0);

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const end = skill.level;
      const duration = 2000;
      let startTime = null;

      const animate = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        // ease out cubic
        const ease = 1 - Math.pow(1 - progress, 3);
        const val = Math.floor(ease * end);
        setAnimatedLevel(val);
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      requestAnimationFrame(animate);
    }
  }, [isInView, skill.level]);

  // Handle 3D Tilt Effect on hover
  const cardRef = useRef(null);
  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - left - width / 2) / 10;
    const y = (e.clientY - top - height / 2) / 10;
    cardRef.current.style.transform = `perspective(1000px) rotateY(${x}deg) rotateX(${-y}deg) translateY(-5px)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = `perspective(1000px) rotateY(0deg) rotateX(0deg) translateY(0px)`;
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
      className="perspective-1000"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="glass-panel p-6 rounded-3xl relative overflow-hidden group flex flex-col justify-between bg-white/5 border-white/10 transition-transform duration-300 ease-out h-full"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Dynamic Glow Background */}
        <div 
          className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-700 blur-xl"
          style={{ background: `radial-gradient(circle at center, ${skill.color}, transparent 70%)` }}
        />

        {/* Top Section: Icon */}
        <div className="flex justify-between items-start mb-8 relative z-10" style={{ transform: 'translateZ(30px)' }}>
          <div 
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg group-hover:scale-110 transition-transform duration-500 bg-cyber-black border border-white/10"
            style={{ color: skill.color, boxShadow: `0 10px 30px -10px ${skill.color}50` }}
          >
            {skill.icon}
          </div>
          <span className="text-3xl font-display font-black text-white/20 group-hover:text-white/40 transition-colors">
            {animatedLevel}
          </span>
        </div>

        {/* Bottom Section: Name & Skill Bar */}
        <div className="text-left w-full mt-auto relative z-10" style={{ transform: 'translateZ(20px)' }}>
          <h3 className="text-lg font-bold text-white tracking-wide mb-3">{skill.name}</h3>
          
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden backdrop-blur-sm">
            <motion.div 
              className="h-full rounded-full relative"
              style={{ backgroundColor: skill.color }}
              initial={{ width: 0 }}
              animate={isInView ? { width: `${skill.level}%` } : {}}
              transition={{ duration: 2, ease: [0.16, 1, 0.3, 1], delay: 0.2 + (index * 0.1) }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/50 w-full h-full"></div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Skills = () => {
  return (
    <section id="skills" className="relative py-32 overflow-hidden bg-transparent">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-cyber-black z-0"></div>
      <div className="absolute top-1/4 left-0 w-1/3 h-1/2 bg-cyber-accent/5 blur-[150px] pointer-events-none rounded-full"></div>
      
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative z-20">
        
        {/* Section title */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-20">
          <div className="text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center space-x-4 mb-4"
            >
              <span className="text-xs font-semibold tracking-[0.2em] text-cyber-orange uppercase">My Arsenal</span>
              <div className="h-[1px] w-12 bg-white/20"></div>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="heading-lg text-white"
            >
              Technical <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-accent to-cyber-orange">Expertise</span>
            </motion.h2>
          </div>
          
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="body-elegant max-w-sm text-right hidden md:block"
          >
            A curated selection of the tools and technologies I use to build premium digital experiences.
          </motion.p>
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {skillsData.map((skill, index) => (
            <SkillCard key={skill.name} skill={skill} index={index} />
          ))}
        </div>

      </div>
    </section>
  );
};

export default Skills;
