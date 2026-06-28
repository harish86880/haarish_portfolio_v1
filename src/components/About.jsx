import { motion } from 'framer-motion';
import { FaBriefcase, FaGraduationCap } from 'react-icons/fa';

const timelineData = [
  {
    type: 'experience',
    year: '2025 - Present',
    title: 'AI Full Stack Engineer',
    subtitle: 'Freelance & Contract Work',
    description: 'Developing end-to-end web applications, designing RESTful APIs, optimizing SQL databases, and implementing state-of-the-art UI designs with React.',
    icon: <FaBriefcase />,
  },
  {
    type: 'experience',
    year: '2024 - 2025',
    title: 'Frontend Developer',
    subtitle: 'Tech Agency',
    description: 'Collaborated with design teams to build high-performance, pixel-perfect user interfaces using JavaScript, React, and Tailwind CSS.',
    icon: <FaBriefcase />,
  },
  {
    type: 'education',
    year: '2020 - 2024',
    title: "Bachelor's Degree in Computer Science",
    subtitle: 'State University',
    description: 'Acquired strong foundational knowledge in algorithms, database design, software engineering practices, and computer networks.',
    icon: <FaGraduationCap />,
  },
];

const About = () => {
  return (
    <section id="about" className="relative py-32 overflow-hidden bg-cyber-black">
      {/* Cinematic Background elements */}
      <div className="absolute top-0 right-0 w-[60vw] h-full bg-gradient-to-l from-white/5 to-transparent z-0"></div>
      
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 z-20 relative">
        
        {/* Magazine Editorial Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-20 relative">
          
          {/* Top Left Title Block */}
          <div className="md:col-span-5 flex flex-col justify-end pb-12 z-20">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="heading-lg text-white leading-[0.8] tracking-tighter mb-4">
                THE <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-accent to-cyber-orange">MIND</span> <br />
                BEHIND
              </h2>
              <div className="h-[2px] w-24 bg-cyber-accent mb-8"></div>
              <p className="text-sm tracking-[0.2em] uppercase text-gray-500 font-semibold">
                Issue 01 // About Me
              </p>
            </motion.div>
          </div>

          {/* Top Right Main Image */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-7 relative h-[50vh] md:h-[70vh] w-full group overflow-hidden grayscale hover:grayscale-0 transition-all duration-1000 border-l border-b border-white/10"
          >
            <div className="absolute inset-0 bg-cyber-accent/20 mix-blend-overlay group-hover:opacity-0 transition-opacity duration-700 z-10"></div>
            <img 
              src="/about_workspace.png" 
              alt="Futuristic workspace" 
              className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-1000"
            />
            
            {/* Pull Quote Over Image */}
            <div className="absolute bottom-0 left-0 bg-cyber-black p-8 max-w-sm z-20 border-t border-r border-white/10">
              <p className="text-lg md:text-xl font-serif italic text-gray-300 leading-relaxed">
                "Code is art. Performance is key. Detail is absolutely everything."
              </p>
            </div>
          </motion.div>

          {/* Bottom Left Content / Article */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.2 }}
            className="md:col-span-6 md:-mt-32 z-30 glass-panel p-8 md:p-12"
          >
            <p className="text-2xl md:text-3xl font-display font-light text-white leading-snug mb-8">
              Passionate AI Full Stack Engineer with experience building modern web applications.
            </p>
            <div className="columns-1 md:columns-2 gap-8 text-gray-400 font-sans text-sm md:text-base leading-relaxed">
              <p className="mb-6">
                Focused on creating beautiful user experiences and scalable solutions. I enjoy bridging the gap between engineering and design—matching robust backend functionality with sleek, animated frontend interfaces.
              </p>
              <p>
                Every project is an opportunity to push boundary limits. Using React, JavaScript, Python, and SQL, I transform abstract concepts into tangible digital luxury.
              </p>
            </div>
          </motion.div>

          {/* Bottom Right Timeline */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.4 }}
            className="md:col-span-6 mt-12 md:mt-0 px-4 md:pl-16 flex flex-col justify-center"
          >
            <h3 className="text-xs font-semibold tracking-[0.2em] text-cyber-orange uppercase mb-10 border-b border-white/10 pb-4 inline-block">
              Career Trajectory
            </h3>
            
            <div className="space-y-12">
              {timelineData.map((item, index) => (
                <div key={index} className="group relative flex gap-6">
                  {/* Minimal Line & Dot */}
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-cyber-accent group-hover:scale-150 group-hover:shadow-[0_0_15px_#D90429] transition-all duration-300"></div>
                    {index !== timelineData.length - 1 && (
                      <div className="w-[1px] h-full bg-white/10 mt-2"></div>
                    )}
                  </div>
                  
                  {/* Content */}
                  <div className="pb-8">
                    <span className="text-xs font-bold tracking-widest text-gray-500 block mb-2">{item.year}</span>
                    <h4 className="text-xl font-display font-semibold text-white mb-1 group-hover:text-cyber-orange transition-colors">{item.title}</h4>
                    <p className="text-sm font-medium text-cyber-accent mb-3">{item.subtitle}</p>
                    <p className="text-sm text-gray-400 leading-relaxed font-light">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default About;
