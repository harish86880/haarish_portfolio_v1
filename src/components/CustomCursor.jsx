import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const CustomCursor = () => {
  const [hovered, setHovered] = useState(false);
  const [cursorText, setCursorText] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  // Position of the cursor
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // Smooth springs for trailing effect
  const springConfig = { damping: 40, stiffness: 400, mass: 0.4 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    const moveCursor = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    window.addEventListener('mousemove', moveCursor);

    // Dynamic hover listeners
    const handleMouseOver = (e) => {
      const target = e.target;
      
      // Check if target or parent is interactive
      const isLink = target.tagName === 'A' || target.closest('a');
      const isButton = target.tagName === 'BUTTON' || target.closest('button');
      const isInteractive = target.closest('[data-cursor="pointer"]');
      const hasTextHover = target.closest('[data-cursor-text]');

      if (isLink || isButton || isInteractive) {
        setHovered(true);
        if (hasTextHover) {
          setCursorText(hasTextHover.getAttribute('data-cursor-text'));
        }
      } else {
        setHovered(false);
        setCursorText('');
      }
    };

    window.addEventListener('mouseover', handleMouseOver);
    
    // Toggle active class on body to hide default cursor
    document.body.classList.add('custom-cursor-active');

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mouseover', handleMouseOver);
      document.body.classList.remove('custom-cursor-active');
    };
  }, [cursorX, cursorY, isVisible]);

  if (!isVisible) return null;

  return (
    <>
      {/* Outer Ring */}
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-cyber-accent pointer-events-none z-[100] mix-blend-difference"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: hovered ? 2.2 : 1,
          backgroundColor: hovered ? 'rgba(217, 4, 41, 0.2)' : 'rgba(217, 4, 41, 0)',
          borderColor: hovered ? 'rgba(217, 4, 41, 0.8)' : '#D90429',
        }}
        transition={{ type: 'tween', ease: 'backOut', duration: 0.2 }}
      >
        {cursorText && (
          <div className="absolute inset-0 flex items-center justify-center text-[5px] font-bold text-white tracking-widest uppercase">
            {cursorText}
          </div>
        )}
      </motion.div>

      {/* Inner Dot */}
      <motion.div
        className="fixed top-0 left-0 w-1.5 h-1.5 bg-cyber-accent rounded-full pointer-events-none z-[100]"
        style={{
          x: cursorX,
          y: cursorY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: hovered ? 0.5 : 1,
        }}
      />
    </>
  );
};

export default CustomCursor;
