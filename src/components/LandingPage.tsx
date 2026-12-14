import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAMPUS_ZONES } from '../data/campusZones';
import {
  getAvailableFutureSlots,
  getMemberById,
  getOfferAverageRating,
} from '../engine/skillswapEngine';
import { DigitalCoin, AnimatedCounter } from './DigitalCoin';

const PARTICLES = [
  { id: 1, x: '8%', y: '18%', size: 4, dur: 9, color: 'bg-cyan-400' },
  { id: 2, x: '22%', y: '72%', size: 3, dur: 11, color: 'bg-orange-400' },
  { id: 3, x: '45%', y: '14%', size: 5, dur: 13, color: 'bg-violet-300' },
  { id: 4, x: '68%', y: '80%', size: 4, dur: 10, color: 'bg-cyan-300' },
  { id: 5, x: '84%', y: '26%', size: 3, dur: 12, color: 'bg-orange-400' },
  { id: 6, x: '91%', y: '62%', size: 5, dur: 8, color: 'bg-cyan-400' },
  { id: 7, x: '34%', y: '48%', size: 3, dur: 14, color: 'bg-violet-300' },
  { id: 8, x: '58%', y: '34%', size: 4, dur: 9, color: 'bg-orange-300' },
];

export const LandingPage: React.FC = () => {
  const {
    state,
    activeMember,
    activeBalance,
    setActiveTab,
    openMarketplaceZone,
  } = useApp();

  const heroRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 10, y: nx * 12 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const totalOffers = state.offers.length;
  const totalOpenSlots = state.offers.reduce(
    (sum, o) => sum + getAvailableFutureSlots(o).length,
    0
  );
  const completedCount = state.bookings.filter(
    (b) => b.status === 'Completed'
  ).length;

  const zones = Object.values(CAMPUS_ZONES);
  const featuredOffers = state.offers.slice(0, 3);

  return (
    <div className="space-y-14 pb-24 lg:pb-14">
      {/* HERO SECTION — 3D DIGITAL CAMPUS + ABOVE THE FOLD ROLL NO */}
      <section
        ref={heroRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        className="relative overflow-hidden rounded-3xl bg-[#050A19] text-white border border-cyan-400/20 shadow-[0_20px_80px_rgba(3,7,18,0.75)] p-6 sm:p-10 lg:p-12 skillverse-grid"
      >
        {/* Moving Background Particles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {PARTICLES.map((p) => (
            <motion.div
              key={p.id}
              className={`absolute rounded-full ${p.color} opacity-50 blur-[0.5px]`}
              style={{
                left: p.x,
                top: p.y,
                width: p.size,
                height: p.size,
              }}
              animate={{
                y: [0, -24, 0],
                x: [0, 12, 0],
                opacity: [0.25, 0.75, 0.25],
              }}
              transition={{
                duration: p.dur,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
          <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-cyan-500/15 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-orange-500/15 blur-3xl" />
        </div>

        <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* OS Status Pill */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="flex flex-wrap items-center gap-2.5"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-400/15 border border-violet-300/30 text-violet-200 text-xs font-mono-code">
                <Zap className="w-3.5 h-3.5 text-cyan-300" />
                SKILLORBIT OS v2.6
              </span>
            </motion.div>

            {/* Animated Editorial Headline Reveal */}
            <div className="space-y-2">
              <motion.p
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                className="font-mono-code text-xs sm:text-sm uppercase tracking-[0.22em] text-cyan-300"
              >
                SKILLORBIT – THE FUTURE OF CAMPUS LEARNING
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.14 }}
                className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[54px] tracking-tight leading-[1.05]"
              >
                Your Skills Are{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-violet-300 to-orange-400 bg-clip-text text-transparent">
                  Your Currency.
                </span>
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed"
            >
              Step into a 3D peer-powered digital campus where students trade
              knowledge across specialized skill zones using{' '}
              <span className="text-cyan-300 font-semibold">
                verified Time Credits
              </span>{' '}
              — zero money, full ledger transparency.
            </motion.p>

            {/* Primary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <button
                onClick={() => setActiveTab('marketplace')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-cyan-300 hover:to-orange-300 text-slate-950 font-bold text-sm shadow-[0_0_28px_rgba(34,211,238,0.4)] transition-all cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                Enter Skill Marketplace
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveTab('dashboard')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-violet-300/30 text-violet-100 font-semibold text-sm backdrop-blur-md transition-all cursor-pointer"
              >
                Command Center
              </button>
              <button
                onClick={() => setActiveTab('mentor')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-orange-300 hover:text-orange-200 hover:bg-orange-500/10 font-semibold text-sm transition-all cursor-pointer"
              >
                <GraduationCap className="w-4 h-4" />
                Mentor Desk
              </button>
            </motion.div>

            {/* Live Mini Telemetry */}
            <div className="grid grid-cols-3 gap-3 pt-2 max-w-md">
              <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
                <div className="font-mono-code text-lg font-bold text-cyan-300">
                  {totalOffers}
                </div>
                <div className="text-[11px] text-slate-400">Active Offers</div>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
                <div className="font-mono-code text-lg font-bold text-orange-300">
                  {totalOpenSlots}
                </div>
                <div className="text-[11px] text-slate-400">Open Slots</div>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
                <div className="font-mono-code text-lg font-bold text-violet-300">
                  {completedCount}
                </div>
                <div className="text-[11px] text-slate-400">Swaps Done</div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive 3D Digital Campus Illustration */}
          <div className="lg:col-span-5 perspective-1000">
            <motion.div
              animate={{ rotateX: tilt.x, rotateY: tilt.y }}
              transition={{ type: 'spring', stiffness: 180, damping: 20 }}
              className="relative preserve-3d rounded-3xl bg-gradient-to-br from-[#0B142C]/90 to-[#090F22]/95 border border-cyan-400/30 p-6 shadow-[0_0_50px_rgba(34,211,238,0.18)]"
            >
              {/* Glowing Orbital Rings */}
              <div className="relative h-64 sm:h-72 flex items-center justify-center">
                <div className="absolute w-56 h-56 rounded-full border border-cyan-400/25 animate-pulse-ring" />
                <div className="absolute w-40 h-40 rounded-full border border-dashed border-orange-400/35" />

                {/* Central 3D Digital Coin Core */}
                <div className="relative z-10 flex flex-col items-center text-center">
                  <DigitalCoin size="lg" />
                  <div className="mt-3 font-mono-code text-xs uppercase tracking-widest text-cyan-300">
                    {activeMember.name}
                  </div>
                  <div className="font-mono-code text-2xl font-extrabold text-white">
                    <AnimatedCounter value={activeBalance} />{' '}
                    <span className="text-xs text-orange-300">CREDITS</span>
                  </div>
                </div>

                {/* Floating Campus Zone Icons */}
                {zones.map((z, idx) => {
                  const Icon = z.icon;
                  const angle = (idx / zones.length) * Math.PI * 2 - Math.PI / 2;
                  const radiusX = 108;
                  const radiusY = 92;
                  const x = Math.cos(angle) * radiusX;
                  const y = Math.sin(angle) * radiusY;

                  return (
                    <motion.button
                      key={z.category}
                      type="button"
                      onClick={() => openMarketplaceZone(z.category)}
                      title={`Explore ${z.zoneName} (${z.category})`}
                      animate={{ y: [y - 4, y + 4, y - 4] }}
                      transition={{
                        duration: 3.5 + idx * 0.4,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      style={{ x }}
                      className={`absolute w-11 h-11 rounded-2xl ${z.accentBg} border ${z.accentBorder} backdrop-blur-md flex items-center justify-center shadow-lg hover:scale-115 transition-transform cursor-pointer`}
                    >
                      <Icon className={`w-5 h-5 ${z.accentText}`} />
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-2 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono-code text-slate-300">
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  3D Campus Node Online
                </span>
                <button
                  onClick={() => setActiveTab('wallet')}
                  className="text-orange-300 hover:underline cursor-pointer"
                >
                  Open Vault →
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FUTURISTIC CAMPUS ZONES (Asymmetric Interactive Grid) */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.45 }}
        className="space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="font-mono-code text-xs uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
              Interactive Sectors
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white mt-1">
              Explore Futuristic Campus Zones
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md">
            Click any sector to teleport directly into its peer-mentored skill
            offers in the Marketplace.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {zones.map((z, idx) => {
            const Icon = z.icon;
            const zoneOffers = state.offers.filter(
              (o) => o.category === z.category
            );
            return (
              <motion.button
                key={z.category}
                type="button"
                onClick={() => openMarketplaceZone(z.category)}
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className={`group text-left rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border ${
                  z.accentBorder
                } p-5 relative overflow-hidden cursor-pointer shadow-md dark:shadow-lg transition-colors ${
                  idx === 0 || idx === 3 ? 'lg:translate-y-0' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-11 h-11 rounded-xl ${z.accentBg} border ${z.accentBorder} flex items-center justify-center`}
                  >
                    <Icon className={`w-5 h-5 ${z.accentText}`} />
                  </div>
                  <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                    {z.sectorCode} · {zoneOffers.length} offer
                    {zoneOffers.length === 1 ? '' : 's'}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
                  {z.zoneName}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{z.tagline}</p>
                <div className="mt-4 flex items-center justify-between text-xs font-mono-code">
                  <span className={z.accentText}>{z.category}</span>
                  <span className="text-slate-500 dark:text-slate-400 group-hover:translate-x-1 transition-transform">
                    Enter →
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.section>

      {/* FEATURED TRANSMISSIONS (Skill Offers Preview) */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5 }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-orange-400" />
            Featured Live Sessions
          </h2>
          <button
            onClick={() => setActiveTab('marketplace')}
            className="text-xs sm:text-sm font-mono-code font-semibold text-cyan-600 dark:text-cyan-300 hover:underline cursor-pointer"
          >
            ALL {totalOffers} OFFERS →
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {featuredOffers.map((offer) => {
            const mentor = getMemberById(state, offer.mentorId);
            const avg = getOfferAverageRating(offer);
            const openCount = getAvailableFutureSlots(offer).length;
            const zone = CAMPUS_ZONES[offer.category];

            return (
              <motion.div
                key={offer.id}
                whileHover={{ y: -4 }}
                onClick={() => setActiveTab('marketplace')}
                className="cursor-pointer rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 hover:border-cyan-500/50 dark:hover:border-cyan-400/45 p-5 transition-colors shadow-md dark:shadow-lg"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`text-[10px] font-mono-code uppercase px-2.5 py-1 rounded-full ${zone.accentBg} ${zone.accentText} border ${zone.accentBorder}`}
                  >
                    {zone.zoneName}
                  </span>
                  <span className="font-mono-code text-xs font-bold text-orange-600 dark:text-orange-300">
                    {offer.cost} CR · {offer.duration}M
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  {offer.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 line-clamp-2">
                  {offer.description}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-300 font-medium">
                    {mentor?.name}
                  </span>
                  <span className="flex items-center gap-2 font-mono-code">
                    <span className="flex items-center gap-1 text-orange-600 dark:text-orange-300">
                      <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
                      {avg > 0 ? avg.toFixed(1) : 'NEW'}
                    </span>
                    <span className="text-cyan-700 dark:text-cyan-300">· {openCount} slots</span>
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>
    </div>
  );
};
