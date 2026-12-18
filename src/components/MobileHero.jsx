import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, Rocket, Globe, Shield } from 'lucide-react';

const stats = [
  { icon: <Users className="w-4 h-4 text-accent" />, title: '28', subtitle: 'Software Engineers' },
  { icon: <Rocket className="w-4 h-4 text-accent" />, title: '100%', subtitle: 'Code Ownership' },
  { icon: <Globe className="w-4 h-4 text-accent" />, title: 'AWS Cloud', subtitle: 'Hosting Infrastructure' },
  { icon: <Shield className="w-4 h-4 text-accent" />, title: '99.9%', subtitle: 'Uptime SLA' },
];

const MobileHero = () => {
  return (
    <section className="relative w-full bg-white pt-[88px] pb-8 px-4 overflow-hidden">
      {/* Subtle ambient top glow matching the clean light aesthetic */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-70"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 15%, rgba(219, 234, 254, 0.75) 0%, rgba(255, 255, 255, 0) 75%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md mx-auto">
        <h1 className="font-faculty font-normal text-[1.95rem] min-[360px]:text-[2.2rem] leading-[1.15] tracking-normal text-black">
          Custom Web Apps
        </h1>
        <h1 className="font-faculty font-normal text-[1.95rem] min-[360px]:text-[2.2rem] leading-[1.15] tracking-normal text-primary mt-0.5">
          Development
        </h1>

        <Link
          to="/contact"
          className="mt-5 inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-semibold text-sm shadow-[0_8px_20px_rgba(37,99,235,0.32)] hover:bg-primary-dark transition-colors active:scale-95"
        >
          Contact Us <ArrowRight className="w-4 h-4" />
        </Link>

        {/* Static Robot Visual */}
        <div className="relative w-full max-w-[300px] min-[390px]:max-w-[330px] mt-3 flex justify-center">
          <img
            src="/hero-robot.webp"
            alt="Macenza AI"
            className="w-full h-auto object-contain select-none pointer-events-none -scale-x-100 mix-blend-multiply"
          />
        </div>

        {/* 2x2 Stats Grid */}
        <div className="relative z-10 -mt-10 grid grid-cols-2 gap-3 w-full">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="bg-white/95 backdrop-blur-md rounded-2xl p-3.5 flex items-center gap-2.5 text-left shadow-[0_8px_24px_rgba(15,23,42,0.06)] border border-black/[0.04]"
            >
              <div className="w-9 h-9 rounded-xl bg-[#eef2ff] flex items-center justify-center flex-shrink-0">
                {stat.icon}
              </div>
              <div className="min-w-0">
                <div className="text-[15px] min-[380px]:text-base font-bold text-black leading-tight tracking-tight truncate">
                  {stat.title}
                </div>
                <div className="text-[9px] min-[380px]:text-[10px] font-medium text-black/50 uppercase tracking-wider leading-tight mt-0.5">
                  {stat.subtitle}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MobileHero;
