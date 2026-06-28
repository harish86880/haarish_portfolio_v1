import { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const statsData = [
  { value: 50, suffix: '+', label: 'Projects Completed', delay: 0 },
  { value: 20, suffix: '+', label: 'Happy Clients', delay: 0.1 },
  { value: 100, suffix: '%', label: 'Client Satisfaction', delay: 0.2 },
];

const StatCard = ({ value, suffix, label, delay }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const end = value;
    const duration = 2000; // 2 seconds
    let startTime = null;

    const animateCount = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 4); // easeOutQuart
      
      setCount(Math.floor(easeProgress * end));

      if (progress < 1) {
        requestAnimationFrame(animateCount);
      }
    };

    requestAnimationFrame(animateCount);
  }, [isInView, value]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 100, damping: 15, delay }}
      className="glass-panel glass-panel-hover rounded-2xl p-8 flex flex-col items-center justify-center text-center relative overflow-hidden group bg-luxury-gray/25"
    >
      {/* Glow highlight */}
      <div className="absolute -top-12 -left-12 w-24 h-24 bg-luxury-red/10 rounded-full blur-xl group-hover:bg-luxury-red/20 transition-all duration-500" />
      
      <div className="text-4xl md:text-6xl font-extrabold text-white tracking-tight mb-2 select-none flex items-center justify-center">
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-luxury-red drop-shadow-md">
          {count}
        </span>
        <span className="text-luxury-red text-glow">{suffix}</span>
      </div>
      
      <div className="h-[2px] w-8 bg-zinc-800 my-4 group-hover:w-16 group-hover:bg-luxury-red transition-all duration-300" />
      
      <p className="text-sm font-semibold tracking-wider text-zinc-400 uppercase">
        {label}
      </p>
    </motion.div>
  );
};

const Stats = () => {
  return (
    <section className="relative py-16 md:py-24 bg-luxury-black overflow-hidden select-none">
      {/* Decorative center mesh */}
      <div className="absolute inset-0 bg-radial-glow opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8">
          {statsData.map((stat, index) => (
            <StatCard
              key={index}
              value={stat.value}
              suffix={stat.suffix}
              label={stat.label}
              delay={stat.delay}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
