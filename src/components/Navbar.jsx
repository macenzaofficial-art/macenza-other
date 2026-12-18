import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const currentPath = location.pathname;

  // Automatically close mobile menu when path changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [currentPath]);

  const navItems = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Solutions", path: "/solutions" },
    { name: "Technology", path: "/technology" },
    { name: "Careers", path: "/careers" },
    { name: "Blog", path: "/blog" },
    { name: "Contact", path: "/contact" }
  ];

  const isHome = currentPath === '/';

  const isActive = (item) => {
    return currentPath === item.path;
  };

  return (
    <>
      <nav
        className={
          isHome
            ? "fixed top-0 left-0 right-0 w-full h-[64px] bg-white/95 backdrop-blur-md border-b border-black/5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] px-4 md:top-6 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-[92%] md:h-[78px] md:glass-morphism md:rounded-full md:px-8 md:shadow-xl flex items-center justify-between z-[9999] pointer-events-auto"
            : "fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 w-[92%] h-[64px] sm:h-[78px] glass-morphism rounded-full px-4 sm:px-8 flex items-center justify-between z-[9999] pointer-events-auto shadow-xl"
        }
      >
        {/* Brand Logo */}
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.svg" alt="Macenza Logo" className="w-8 h-8 sm:w-10 sm:h-10 object-contain rounded-xl glow-blue bg-white p-1" />
            <span className="text-xl sm:text-2xl font-bold tracking-tighter text-black">MACENZA</span>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-8">
          {navItems.map((item) => (
            <Link 
              key={item.name} 
              to={item.path} 
              className={`text-sm font-medium transition-all duration-300 hover:scale-105 ${
                isActive(item) 
                  ? "text-primary font-bold" 
                  : "text-black/70 hover:text-primary"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>

        {/* Get Started Button & Mobile Menu Toggle */}
        <div className="flex items-center gap-3 md:gap-4">
          <Link
            to="/contact"
            className={
              isHome
                ? "px-4 py-2 md:px-6 md:py-3 bg-primary text-white rounded-full font-bold text-xs md:text-sm glow-blue hover:bg-primary-dark transition-all duration-300 active:scale-95 text-center whitespace-nowrap"
                : "hidden md:block px-6 py-3 bg-primary text-white rounded-full font-bold text-sm glow-blue hover:bg-primary-dark transition-all duration-300 active:scale-95 text-center"
            }
          >
            Get Started
          </Link>
          <button 
            className="lg:hidden p-2 text-black"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
          >
            <div className="w-6 h-5 flex flex-col justify-between">
              <span className={`h-0.5 w-full bg-black transition-all ${isMobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
              <span className={`h-0.5 w-full bg-black transition-all ${isMobileMenuOpen ? 'opacity-0' : ''}`} />
              <span className={`h-0.5 w-full bg-black transition-all ${isMobileMenuOpen ? '-rotate-45 -translate-y-2.5' : ''}`} />
            </div>
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer (Sibling to prevent nested backdrop-filter rendering bug) */}
      {isMobileMenuOpen && (
        <div
          className={`fixed ${
            isHome ? 'top-[76px]' : 'top-[114px]'
          } left-1/2 -translate-x-1/2 w-[92%] glass-morphism rounded-3xl p-6 flex flex-col gap-4 lg:hidden pointer-events-auto z-[9998] animate-in fade-in slide-in-from-top-4 duration-300 shadow-2xl`}
        >
          {navItems.map((item) => (
            <Link 
              key={item.name} 
              to={item.path} 
              className={`text-lg font-bold transition-colors ${
                isActive(item) 
                  ? "text-primary" 
                  : "text-black/80 hover:text-primary"
              }`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {item.name}
            </Link>
          ))}
          <Link 
            to="/contact" 
            onClick={() => setIsMobileMenuOpen(false)} 
            className="w-full py-4 bg-primary text-white rounded-2xl font-bold glow-blue mt-2 text-center"
          >
            Get Started
          </Link>
        </div>
      )}
    </>
  );
};

export default Navbar;
