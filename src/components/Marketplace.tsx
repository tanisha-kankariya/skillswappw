import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  ArrowUpDown,
  Star,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  X,
  UserCheck,
  Ban,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../data/seedData';
import { CAMPUS_ZONES } from '../data/campusZones';
import {
  getAvailableFutureSlots,
  getMemberById,
  getOfferAverageRating,
} from '../engine/skillswapEngine';
import { Booking, SkillOffer } from '../types/skillswap';
import { formatRelativeTime, formatTimeRange } from '../utils/formatters';
import { DigitalCoin } from './DigitalCoin';

type SortOption = 'rating-desc' | 'cost-asc' | 'cost-desc';

interface TiltCardProps {
  children: React.ReactNode;
  glowColor: string;
}

const TiltCard: React.FC<TiltCardProps> = ({ children, glowColor }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hovered: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 7, ry: nx * 8, hovered: true });
  };

  return (
    <motion.div
      layout
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, hovered: false })}
      animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      style={{
        boxShadow: tilt.hovered ? `0 16px 40px -12px ${glowColor}` : undefined,
      }}
      className="perspective-1000 flex flex-col justify-between rounded-2xl bg-white dark:bg-[#091024]/95 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 hover:border-cyan-500/60 dark:hover:border-cyan-400/45 p-5 transition-colors shadow-sm dark:shadow-none"
    >
      {children}
    </motion.div>
  );
};

export const Marketplace: React.FC = () => {
  const {
    state,
    activeMember,
    activeBalance,
    activeBookingsCount,
    marketplaceCategory,
    setMarketplaceCategory,
    handleBookSession,
    setActiveTab,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');
  const [bookingOffer, setBookingOffer] = useState<SkillOffer | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(
    null
  );

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return state.offers
      .filter((offer) => {
        if (
          marketplaceCategory !== 'ALL' &&
          offer.category !== marketplaceCategory
        ) {
          return false;
        }
        if (selectedLevel !== 'ALL' && offer.level !== selectedLevel) {
          return false;
        }
        if (q) {
          const mentor = getMemberById(state, offer.mentorId);
          const matchTitle = offer.title.toLowerCase().includes(q);
          const matchMentor = mentor?.name.toLowerCase().includes(q) ?? false;
          const matchDesc = offer.description.toLowerCase().includes(q);
          if (!matchTitle && !matchMentor && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'cost-asc') return a.cost - b.cost;
        if (sortBy === 'cost-desc') return b.cost - a.cost;
        const rA = getOfferAverageRating(a);
        const rB = getOfferAverageRating(b);
        if (rB !== rA) return rB - rA;
        return a.cost - b.cost;
      });
  }, [state, searchQuery, marketplaceCategory, selectedLevel, sortBy]);

  const openModal = (offer: SkillOffer) => {
    setBookingOffer(offer);
    const available = getAvailableFutureSlots(offer);
    setSelectedSlotId(available[0]?.id ?? '');
    setModalError(null);
    setConfirmedBooking(null);
  };

  const closeModal = () => {
    setBookingOffer(null);
    setSelectedSlotId('');
    setModalError(null);
    setConfirmedBooking(null);
  };

  const confirmBooking = () => {
    if (!bookingOffer) return;
    if (!selectedSlotId) {
      setModalError('Please select a time slot to book.');
      return;
    }
    const res = handleBookSession(bookingOffer.id, selectedSlotId);
    if (res.ok && res.data) {
      setConfirmedBooking(res.data);
    } else {
      setModalError(res.message);
    }
  };

  const levelBadgeColor = (level: SkillOffer['level']) => {
    switch (level) {
      case 'Beginner':
        return 'bg-cyan-500/10 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/35 dark:border-cyan-400/35';
      case 'Intermediate':
        return 'bg-violet-500/10 dark:bg-violet-400/15 text-violet-700 dark:text-violet-200 border-violet-500/35 dark:border-violet-300/35';
      case 'Advanced':
        return 'bg-orange-500/10 dark:bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/35 dark:border-orange-400/35';
    }
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      {/* Campus Zone Quick-Teleporter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setMarketplaceCategory('ALL')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-mono-code font-semibold border transition-all cursor-pointer ${
            marketplaceCategory === 'ALL'
              ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.4)]'
              : 'bg-white dark:bg-[#091024] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-cyan-400/50'
          }`}
        >
          ALL SECTORS
        </button>
        {SKILL_CATEGORIES.map((cat) => {
          const z = CAMPUS_ZONES[cat];
          const Icon = z.icon;
          const active = marketplaceCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setMarketplaceCategory(cat)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-cyan-400 to-orange-300 text-slate-950 border-transparent shadow-md'
                  : 'bg-white dark:bg-[#091024] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-cyan-400/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {z.zoneName}
            </button>
          );
        })}
      </div>

      {/* Filter & Search HUD */}
      <div className="rounded-2xl bg-white dark:bg-[#091024]/95 text-slate-900 dark:text-white border border-slate-200 dark:border-cyan-400/20 p-4 sm:p-5 shadow-md dark:shadow-xl space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-cyan-600 dark:text-cyan-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>

          <div className="md:col-span-3 relative">
            <Filter className="w-4 h-4 text-cyan-600 dark:text-cyan-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={marketplaceCategory}
              onChange={(e) => setMarketplaceCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              aria-label="Filter by level"
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 cursor-pointer"
            >
              <option value="ALL">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 relative">
            <ArrowUpDown className="w-4 h-4 text-orange-600 dark:text-orange-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort offers"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 cursor-pointer"
            >
              <option value="rating-desc">Top Rated</option>
              <option value="cost-asc">Cost: Low → High</option>
              <option value="cost-desc">Cost: High → Low</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-code text-slate-500 dark:text-slate-400">
          <span>
            SHOWING <strong className="text-cyan-700 dark:text-cyan-300">{filteredOffers.length}</strong>{' '}
            OF {state.offers.length} SKILL OFFERS
          </span>
          <div className="flex items-center gap-4">
            <span>
              ACTIVE BOOKINGS:{' '}
              <strong className="text-slate-900 dark:text-white">{activeBookingsCount}/3</strong>
            </span>
            <span>
              BALANCE:{' '}
              <strong className="text-orange-600 dark:text-orange-300">{activeBalance} CR</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl bg-[#091024] text-white border border-white/10 p-12 text-center space-y-3">
          <p className="text-base font-display font-bold">
            No matching skill offers in this sector
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setMarketplaceCategory('ALL');
              setSelectedLevel('ALL');
            }}
            className="px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 text-xs font-bold hover:bg-cyan-300 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredOffers.map((offer) => {
            const mentor = getMemberById(state, offer.mentorId);
            const openSlots = getAvailableFutureSlots(offer);
            const isFullyBooked = openSlots.length === 0;
            const isSelfOffer = offer.mentorId === activeMember.id;
            const avgRating = getOfferAverageRating(offer);
            const zone = CAMPUS_ZONES[offer.category];

            return (
              <TiltCard key={offer.id} glowColor={zone.glowColor}>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-[10px] font-mono-code uppercase px-2.5 py-1 rounded-full border ${zone.accentBg} ${zone.accentText} ${zone.accentBorder}`}
                    >
                      {zone.zoneName} · {offer.category}
                    </span>
                    <span
                      className={`text-[10px] font-mono-code font-semibold px-2.5 py-1 rounded-full border ${levelBadgeColor(
                        offer.level
                      )}`}
                    >
                      {offer.level}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white leading-snug">
                    {offer.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {offer.description}
                  </p>

                  <div className="flex items-center gap-2.5 mt-4">
                    <div
                      className={`w-7 h-7 rounded-lg bg-gradient-to-br ${
                        mentor?.avatarColor ?? 'from-cyan-500 to-violet-600'
                      } flex items-center justify-center text-[10px] font-bold text-white shrink-0`}
                    >
                      {mentor?.avatarInitials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {mentor?.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {mentor?.major}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-mono-code font-semibold text-orange-600 dark:text-orange-300">
                      <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
                      <span>
                        {avgRating > 0 ? avgRating.toFixed(1) : 'NEW'}
                      </span>
                      {offer.ratings.length > 0 && (
                        <span className="text-[11px] text-slate-400 font-normal">
                          ({offer.ratings.length})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                      <span className="flex items-center gap-1 font-mono-code">
                        <Clock className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-300" />
                        {offer.duration}m
                      </span>
                      <span className="flex items-center gap-1.5 font-mono-code font-bold text-cyan-700 dark:text-cyan-300">
                        <DigitalCoin size="sm" />
                        {offer.cost} cr
                      </span>
                    </div>

                    {isFullyBooked ? (
                      <span className="text-[10px] font-mono-code font-semibold px-2 py-0.5 rounded bg-rose-500/15 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-400/35">
                        Fully Booked
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono-code font-medium text-cyan-700 dark:text-cyan-300">
                        {openSlots.length} slot
                        {openSlots.length === 1 ? '' : 's'} open
                      </span>
                    )}
                  </div>

                  {isSelfOffer ? (
                    <button
                      disabled
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 text-xs font-semibold flex items-center justify-center gap-2 cursor-not-allowed border border-slate-200 dark:border-white/10"
                    >
                      <UserCheck className="w-4 h-4" />
                      Your Offer (No Self-Booking)
                    </button>
                  ) : isFullyBooked ? (
                    <button
                      disabled
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 text-xs font-semibold flex items-center justify-center gap-2 cursor-not-allowed border border-slate-200 dark:border-white/10"
                    >
                      <Ban className="w-4 h-4" />
                      Fully Booked
                    </button>
                  ) : (
                    <button
                      onClick={() => openModal(offer)}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-400 to-orange-400 hover:from-cyan-300 hover:to-orange-300 text-slate-950 text-xs font-bold shadow-[0_0_20px_rgba(34,211,238,0.25)] transition-all cursor-pointer"
                    >
                      Select Slot & Book ({offer.cost} cr)
                    </button>
                  )}
                </div>
              </TiltCard>
            );
          })}
        </div>
      )}

      {/* Booking Modal + Animated Confirmation */}
      {bookingOffer &&
        createPortal(
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#02050E]/92 backdrop-blur-md"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 12 }}
                className="w-full max-w-lg rounded-3xl bg-[#091024] text-white border border-cyan-400/40 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
              >
                {confirmedBooking ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-8 text-center space-y-5"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: [0, 1.18, 1] }}
                      transition={{ duration: 0.45 }}
                      className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-cyan-400 to-orange-400 flex items-center justify-center text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.5)]"
                    >
                      <Sparkles className="w-8 h-8" />
                    </motion.div>
                    <div>
                      <span className="font-mono-code text-xs uppercase tracking-widest text-cyan-300">
                        Transmission Confirmed
                      </span>
                      <h3 className="font-display font-extrabold text-2xl text-white mt-1">
                        Session Locked In!
                      </h3>
                      <p className="text-xs text-slate-300 mt-1">
                        {confirmedBooking.skillTitle} ·{' '}
                        <span className="font-mono-code text-orange-300">
                          {confirmedBooking.id}
                        </span>
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-xs space-y-1.5 font-mono-code">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Time Slot</span>
                        <span className="text-white">
                          {formatTimeRange(
                            confirmedBooking.startTime,
                            confirmedBooking.endTime
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Credits Escrowed</span>
                        <span className="text-orange-300">
                          -{confirmedBooking.credits} CR
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-3 pt-2">
                      <button
                        onClick={closeModal}
                        className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
                      >
                        Back to Marketplace
                      </button>
                      <button
                        onClick={() => {
                          closeModal();
                          setActiveTab('sessions');
                        }}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-orange-400 text-slate-950 text-xs font-bold cursor-pointer"
                      >
                        View in My Sessions →
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <>
                    <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                      <div>
                        <h3 className="font-display font-bold text-base text-white">
                          Reserve Time Slot
                        </h3>
                        <p className="text-xs text-cyan-300 font-mono-code">
                          {bookingOffer.title} · {bookingOffer.duration}m ·{' '}
                          {bookingOffer.cost} cr
                        </p>
                      </div>
                      <button
                        onClick={closeModal}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="p-6 space-y-4">
                      {modalError && (
                        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs font-medium">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{modalError}</span>
                        </div>
                      )}

                      <div>
                        <label className="block text-[11px] font-mono-code uppercase tracking-wider text-slate-400 mb-2.5">
                          Available Slots (Next 7 Days)
                        </label>
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                          {bookingOffer.slots.map((slot) => {
                            const isPast =
                              new Date(slot.startTime).getTime() <= Date.now();
                            const isOccupied = slot.bookingId !== null;
                            const disabled = isPast || isOccupied;
                            const selected = selectedSlotId === slot.id;

                            return (
                              <button
                                key={slot.id}
                                type="button"
                                disabled={disabled}
                                onClick={() => {
                                  setSelectedSlotId(slot.id);
                                  setModalError(null);
                                }}
                                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all ${
                                  disabled
                                    ? 'bg-slate-950/60 border-white/5 text-slate-500 cursor-not-allowed'
                                    : selected
                                    ? 'bg-cyan-500/15 border-cyan-400 text-white ring-1 ring-cyan-400 cursor-pointer'
                                    : 'bg-slate-950/50 border-white/10 hover:border-cyan-400/50 cursor-pointer'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <Calendar className="w-4 h-4 shrink-0 text-cyan-300" />
                                  <div>
                                    <div className="text-xs font-semibold">
                                      {formatTimeRange(
                                        slot.startTime,
                                        slot.endTime
                                      )}
                                    </div>
                                    <div className="text-[11px] font-mono-code text-slate-400">
                                      {formatRelativeTime(slot.startTime)}
                                    </div>
                                  </div>
                                </div>

                                {isOccupied ? (
                                  <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-white/5 text-slate-400">
                                    Occupied
                                  </span>
                                ) : isPast ? (
                                  <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-white/5 text-slate-400">
                                    Past
                                  </span>
                                ) : selected ? (
                                  <CheckCircle2 className="w-4 h-4 text-cyan-300" />
                                ) : (
                                  <span className="text-[11px] font-mono-code text-cyan-300">
                                    Open
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-950/70 border border-white/10 p-3.5 flex items-center justify-between text-xs font-mono-code">
                        <span className="text-slate-400">
                          Balance after booking:
                        </span>
                        <span className="font-bold text-cyan-300">
                          {activeBalance} → {activeBalance - bookingOffer.cost}{' '}
                          CR
                        </span>
                      </div>
                    </div>

                    <div className="px-6 py-4 bg-slate-950/60 border-t border-white/10 flex items-center justify-end gap-2.5">
                      <button
                        onClick={closeModal}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={confirmBooking}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-orange-400 hover:from-cyan-300 hover:to-orange-300 text-slate-950 text-xs font-bold cursor-pointer"
                      >
                        Confirm Booking (-{bookingOffer.cost} cr)
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </motion.div>
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
