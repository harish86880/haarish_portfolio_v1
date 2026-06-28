import { useState, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { FaPlay } from 'react-icons/fa';
import { FiGithub, FiMonitor, FiCpu, FiDatabase, FiCloud } from 'react-icons/fi';

const buildsData = [
  {
    icon: <FiCloud size={24} className="text-cyber-accent" />,
    title: 'Nebula Dashboard',
    description: 'A premium SaaS dashboard for real-time cloud data monitoring and analytics featuring advanced charting.',
    tags: ['React', 'Chart.js', 'Firebase'],
    github: '#'
  },
  {
    icon: <FiCpu size={24} className="text-cyber-accent" />,
    title: 'Aether DeFi Engine',
    description: 'A Web3 decentralized finance platform enabling fast and secure digital asset transactions.',
    tags: ['Solidity', 'Ethers.js', 'React'],
    github: '#'
  },
  {
    icon: <FiMonitor size={24} className="text-cyber-accent" />,
    title: 'Vortex Mechanical Commerce',
    description: 'An immersive and interactive e-commerce experience for purchasing high-end luxury mechanical goods.',
    tags: ['React', 'Redux', 'Tailwind'],
    github: '#'
  },
  {
    icon: <FiDatabase size={24} className="text-cyber-accent" />,
    title: 'Zenith Portal',
    description: 'An AI-powered team collaboration space facilitating streamlined workspace planning and tasks.',
    tags: ['FastAPI', 'React', 'PostgreSQL'],
    github: '#'
  }
];

const gamesData = [
  {
    id: 'tictactoe',
    title: 'Tic Tac Toe',
    description: 'Experience a premium Tic Tac Toe game. Challenge your friends in local Multiplayer mode or play against an unbeatable minimax computer AI.',
    tags: ['HTML5', 'CSS3', 'Minimax AI'],
    path: '/games/tictactoe/index.html',
    badge: 'Classic',
    image: '/games/tictactoe/logo.jpg',
  },
  {
    id: 'spacerunner',
    title: 'Galactic Fights',
    description: 'Navigate a futuristic starship through dense asteroid belts, fight hostile alien drones, collect crystal shards, and survive epic capital ship boss battles.',
    tags: ['Canvas 2D', 'Web Audio API', 'Physics'],
    path: '/games/spacerunner/index.html',
    badge: 'New Game',
    image: '/games/spacerunner/logo.jpg',
  },
  {
    id: 'perfectcircle',
    title: 'Perfect Circle',
    description: 'Test your drawing precision! Attempt to draw a mathematically perfect circle and get graded on your deviation, timing, and consistency.',
    tags: ['Canvas 2D', 'Local Leaderboard', 'Audio Synthesis'],
    path: '/games/perfectcircle/index.html',
    badge: 'Hot Game',
    image: '/games/perfectcircle/kakashi_logo.png',
  },
  {
    id: 'connect4',
    title: 'Connect 4: Cyber Protocol',
    description: 'A premium AAA-quality take on the classic Connect 4. Challenge the advanced Minimax AI engine or play locally against a friend in a neon cyber arena.',
    tags: ['Minimax AI', 'Glassmorphism', 'Web Audio API'],
    path: '/games/connect4/index.html',
    badge: 'Epic',
    image: '/games/connect4/logo.png',
  }
];

// Apple-like cinematic card with moving lighting
const CinematicGameCard = ({ game, index }) => {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - left) / width;
    const y = (e.clientY - top) / height;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handlePlayGame = (e, path) => {
    e.stopPropagation();
    window.open(path, '_blank');
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative group rounded-3xl overflow-hidden glass-panel border border-white/10 h-[500px] flex flex-col justify-end p-8 md:p-12 cursor-pointer bg-cyber-black"
      onClick={(e) => handlePlayGame(e, game.path)}
    >
      {/* Background Image with animated zoom */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.div
          animate={{ scale: hovered ? 1.05 : 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full h-full"
        >
          <img 
            src={game.image} 
            alt={game.title} 
            className="w-full h-full object-cover opacity-40 mix-blend-screen filter brightness-75 contrast-125"
          />
        </motion.div>
        {/* Gradient Overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-cyber-black/50 to-transparent"></div>
      </div>

      {/* Dynamic Lighting Spotlight */}
      <motion.div
        className="absolute inset-0 z-10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 mix-blend-overlay"
        style={{
          background: useTransform(
            [mouseX, mouseY],
            ([x, y]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255, 255, 255, 0.8) 0%, transparent 50%)`
          )
        }}
      />

      {/* Content */}
      <div className="relative z-20 w-full flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="max-w-xl">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full bg-cyber-accent/20 border border-cyber-accent/30 text-xs font-bold tracking-widest text-cyber-accent uppercase">
              {game.badge}
            </span>
          </div>
          <h3 className="heading-lg text-white mb-4 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-400 transition-all duration-300">
            {game.title}
          </h3>
          <p className="body-elegant text-gray-300">
            {game.description}
          </p>
          <div className="flex flex-wrap gap-2 mt-6">
            {game.tags.map((tag) => (
              <span key={tag} className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                // {tag}
              </span>
            ))}
          </div>
        </div>
        
        {/* Play Button */}
        <div className="shrink-0 w-16 h-16 rounded-full bg-white text-cyber-black flex items-center justify-center text-2xl group-hover:scale-110 group-hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] transition-all duration-500">
          <FaPlay className="ml-1" />
        </div>
      </div>
    </motion.div>
  );
};

const Projects = () => {
  return (
    <section id="projects" className="relative py-32 overflow-hidden bg-cyber-black">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-noise-pattern opacity-5 pointer-events-none z-10"></div>
      
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative z-20">
        
        {/* ===================================
            GAMES SECTION (Cinematic)
            =================================== */}
        <div className="mb-40">
          <div className="flex flex-col items-center text-center mb-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center space-x-4 mb-4"
            >
              <div className="h-[1px] w-12 bg-cyber-accent"></div>
              <span className="text-xs font-semibold tracking-[0.2em] text-cyber-orange uppercase">Interactive Zone</span>
              <div className="h-[1px] w-12 bg-cyber-accent"></div>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="heading-xl text-white"
            >
              Games Arcade
            </motion.h2>
          </div>

          <div className="flex flex-col gap-10">
            {gamesData.map((game, index) => (
              <CinematicGameCard key={game.id} game={game} index={index} />
            ))}
          </div>
        </div>

        {/* ===================================
            PROJECTS BUILD SECTION
            =================================== */}
        <div>
          <div className="flex flex-col items-center text-center mb-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center space-x-4 mb-4"
            >
              <div className="h-[1px] w-12 bg-cyber-accent"></div>
              <span className="text-xs font-semibold tracking-[0.2em] text-cyber-orange uppercase">Production Builds</span>
              <div className="h-[1px] w-12 bg-cyber-accent"></div>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="heading-xl text-white"
            >
              Featured Work
            </motion.h2>
          </div>

          {/* Builds Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {buildsData.map((build, index) => (
              <motion.div
                key={build.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ type: 'spring', stiffness: 100, damping: 15, delay: index * 0.1 }}
                className="glass-panel group relative rounded-3xl p-10 flex flex-col justify-between border border-white/5 bg-white/5 hover:bg-white/10 transition-colors duration-500 text-left"
              >
                {/* Header Icon + Github Link */}
                <div className="flex justify-between items-start mb-10">
                  <div className="w-16 h-16 rounded-2xl bg-cyber-black border border-white/10 flex items-center justify-center group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(217,4,41,0.2)] transition-all duration-500">
                    {build.icon}
                  </div>
                  <a
                    href={build.github}
                    className="w-12 h-12 rounded-full glass-panel border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:border-cyber-accent/50 hover:bg-cyber-accent/10 hover:shadow-[0_0_20px_rgba(217,4,41,0.2)] transition-all duration-300"
                    title="Codebase Repository"
                  >
                    <FiGithub size={20} />
                  </a>
                </div>

                {/* Info */}
                <div>
                  <h3 className="text-2xl font-display font-bold text-white mb-4 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-400 transition-all duration-300">
                    {build.title}
                  </h3>
                  <p className="text-gray-400 font-sans text-sm leading-relaxed mb-8">
                    {build.description}
                  </p>
                </div>

                {/* Badges footer */}
                <div className="flex flex-wrap gap-2 mt-auto">
                  {build.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-cyber-black border border-white/5 text-[10px] font-bold tracking-widest text-gray-500 uppercase"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default Projects;
