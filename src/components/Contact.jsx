import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiMapPin, FiLinkedin, FiGithub, FiInstagram, FiArrowRight, FiCheck } from 'react-icons/fi';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const validateForm = () => {
    const tempErrors = {};
    if (!formData.name.trim()) tempErrors.name = 'Required';
    if (!formData.email.trim()) {
      tempErrors.email = 'Required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = 'Invalid email';
    }
    if (!formData.subject.trim()) tempErrors.subject = 'Required';
    if (!formData.message.trim()) tempErrors.message = 'Required';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    // Simulate API request
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      
      setTimeout(() => setSubmitSuccess(false), 5000);
    }, 1500);
  };

  return (
    <section id="contact" className="relative py-32 overflow-hidden bg-transparent">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12 relative z-20">
        
        {/* Minimal Header */}
        <div className="mb-24 flex flex-col items-center text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="heading-lg text-white mb-6"
          >
            Initiate<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-accent to-cyber-orange">Protocol</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="body-elegant max-w-lg"
          >
            Open a secure channel. Let's discuss architecture, design, and building the future of the web.
          </motion.p>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
          
          {/* Left Column: Direct Connect */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col space-y-12 text-left"
          >
            {/* Minimal Links */}
            <div className="space-y-8 border-l border-white/10 pl-8">
              <a href="mailto:harish@example.com" className="group block">
                <p className="text-xs font-bold tracking-[0.2em] text-gray-500 uppercase mb-1">Direct Line</p>
                <div className="flex items-center space-x-4">
                  <p className="text-2xl font-display font-light text-white group-hover:text-cyber-accent transition-colors duration-300">harish@example.com</p>
                  <FiArrowRight className="text-gray-600 group-hover:text-cyber-accent -translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300" />
                </div>
              </a>

              <div>
                <p className="text-xs font-bold tracking-[0.2em] text-gray-500 uppercase mb-1">Base of Operations</p>
                <p className="text-2xl font-display font-light text-white">Hyderabad, India</p>
              </div>
            </div>

            {/* Minimal Socials */}
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-gray-500 uppercase mb-6 pl-8 border-l border-transparent">Network</p>
              <div className="flex space-x-6 pl-8 border-l border-white/10">
                <a href="https://linkedin.com/in/harish" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors duration-300">
                  <span className="sr-only">LinkedIn</span>
                  <FiLinkedin size={24} strokeWidth={1.5} />
                </a>
                <a href="https://github.com/harish" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors duration-300">
                  <span className="sr-only">GitHub</span>
                  <FiGithub size={24} strokeWidth={1.5} />
                </a>
                <a href="https://instagram.com/harish" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors duration-300">
                  <span className="sr-only">Instagram</span>
                  <FiInstagram size={24} strokeWidth={1.5} />
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Minimal Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative">
              <AnimatePresence mode="wait">
                {!submitSuccess ? (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="space-y-8"
                    noValidate
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Name */}
                      <div className="relative">
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className={`w-full bg-transparent border-b ${errors.name ? 'border-cyber-accent' : 'border-white/20'} py-3 text-white focus:outline-none focus:border-white transition-colors placeholder-transparent peer`}
                          placeholder="Name"
                        />
                        <label htmlFor="name" className="absolute left-0 top-3 text-gray-500 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-white peer-[&:not(:placeholder-shown)]:-top-4 peer-[&:not(:placeholder-shown)]:text-xs peer-[&:not(:placeholder-shown)]:text-white">
                          Name {errors.name && <span className="text-cyber-accent">* {errors.name}</span>}
                        </label>
                      </div>

                      {/* Email */}
                      <div className="relative">
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className={`w-full bg-transparent border-b ${errors.email ? 'border-cyber-accent' : 'border-white/20'} py-3 text-white focus:outline-none focus:border-white transition-colors placeholder-transparent peer`}
                          placeholder="Email"
                        />
                        <label htmlFor="email" className="absolute left-0 top-3 text-gray-500 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-white peer-[&:not(:placeholder-shown)]:-top-4 peer-[&:not(:placeholder-shown)]:text-xs peer-[&:not(:placeholder-shown)]:text-white">
                          Email {errors.email && <span className="text-cyber-accent">* {errors.email}</span>}
                        </label>
                      </div>
                    </div>

                    {/* Subject */}
                    <div className="relative">
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        className={`w-full bg-transparent border-b ${errors.subject ? 'border-cyber-accent' : 'border-white/20'} py-3 text-white focus:outline-none focus:border-white transition-colors placeholder-transparent peer`}
                        placeholder="Subject"
                      />
                      <label htmlFor="subject" className="absolute left-0 top-3 text-gray-500 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-white peer-[&:not(:placeholder-shown)]:-top-4 peer-[&:not(:placeholder-shown)]:text-xs peer-[&:not(:placeholder-shown)]:text-white">
                        Subject {errors.subject && <span className="text-cyber-accent">* {errors.subject}</span>}
                      </label>
                    </div>

                    {/* Message */}
                    <div className="relative">
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        rows={4}
                        className={`w-full bg-transparent border-b ${errors.message ? 'border-cyber-accent' : 'border-white/20'} py-3 text-white focus:outline-none focus:border-white transition-colors placeholder-transparent peer resize-none`}
                        placeholder="Message"
                      />
                      <label htmlFor="message" className="absolute left-0 top-3 text-gray-500 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-white peer-[&:not(:placeholder-shown)]:-top-4 peer-[&:not(:placeholder-shown)]:text-xs peer-[&:not(:placeholder-shown)]:text-white">
                        Message {errors.message && <span className="text-cyber-accent">* {errors.message}</span>}
                      </label>
                    </div>

                    {/* Submit */}
                    <div className="pt-4 flex justify-end">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="group flex items-center space-x-3 text-white disabled:text-gray-600 disabled:cursor-not-allowed"
                      >
                        <span className="text-sm font-bold uppercase tracking-[0.2em]">
                          {isSubmitting ? 'Transmitting' : 'Send'}
                        </span>
                        <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center group-hover:border-white group-hover:bg-white group-hover:text-black transition-all duration-300">
                          {isSubmitting ? (
                            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <FiArrowRight />
                          )}
                        </div>
                      </button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="flex flex-col items-start py-12"
                  >
                    <div className="w-12 h-12 rounded-full border border-cyber-accent flex items-center justify-center text-cyber-accent mb-8">
                      <FiCheck size={20} />
                    </div>
                    <h3 className="text-3xl font-display font-light text-white mb-4">Transmission Successful</h3>
                    <p className="text-gray-400 font-sans mb-12">
                      Secure channel closed. Awaiting response.
                    </p>
                    <button
                      onClick={() => setSubmitSuccess(false)}
                      className="text-xs font-bold tracking-[0.2em] uppercase text-gray-500 hover:text-white transition-colors border-b border-transparent hover:border-white pb-1"
                    >
                      New Message
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
