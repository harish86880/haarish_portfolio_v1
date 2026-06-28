import { FiLinkedin, FiGithub, FiInstagram, FiMail } from 'react-icons/fi';
import { motion } from 'framer-motion';

const socialLinks = [
  { icon: <FiLinkedin size={20} strokeWidth={1.5} />, href: 'https://linkedin.com/in/harish', label: 'LinkedIn' },
  { icon: <FiGithub size={20} strokeWidth={1.5} />, href: 'https://github.com/harish', label: 'GitHub' },
  { icon: <FiInstagram size={20} strokeWidth={1.5} />, href: 'https://instagram.com/harish', label: 'Instagram' },
  { icon: <FiMail size={20} strokeWidth={1.5} />, href: 'mailto:harish@example.com', label: 'Email' },
];

const quickLinks = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Services', href: '#services' },
  { name: 'Projects', href: '#projects' },
  { name: 'Contact', href: '#contact' },
];

const Footer = () => {
  return (
    <footer className="relative bg-cyber-black pt-20 pb-10 border-t border-white/10 select-none overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative z-20 flex flex-col items-center">
        
        <div className="w-full flex flex-col md:flex-row items-center justify-between gap-12 pb-16 border-b border-white/10">
          
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <a href="#home" className="group">
              <h2 className="text-3xl font-display font-light text-white tracking-tight mb-2">
                HARI<span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyber-accent to-cyber-orange">SH</span>
              </h2>
            </a>
            <p className="text-xs text-gray-500 font-sans tracking-[0.2em] uppercase">
              AI Full Stack Engineer
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            {quickLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-xs font-semibold text-gray-400 hover:text-white transition-colors duration-300 tracking-[0.15em] uppercase relative group"
              >
                {link.name}
                <span className="absolute -bottom-2 left-0 w-0 h-[1px] bg-cyber-accent transition-all duration-300 group-hover:w-full"></span>
              </a>
            ))}
          </div>

          {/* Socials */}
          <div className="flex items-center space-x-6">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors duration-300 hover:scale-110 transform"
                aria-label={social.label}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="w-full flex flex-col md:flex-row items-center justify-between gap-6 pt-10 text-center md:text-left">
          <p className="text-[10px] font-bold text-gray-600 tracking-[0.2em] uppercase">
            &copy; 2026 Harish. All Rights Reserved.
          </p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyber-accent animate-pulse shadow-[0_0_10px_rgba(217,4,41,0.5)]"></span>
            <p className="text-[10px] font-bold text-gray-600 tracking-[0.2em] uppercase">
              Systems Nominal
            </p>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
