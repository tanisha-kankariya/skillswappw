import React, { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

interface DigitalCoinProps {
  size?: 'sm' | 'md' | 'lg';
}

export const DigitalCoin: React.FC<DigitalCoinProps> = ({ size = 'md' }) => {
  const dims = {
    sm: 'w-5 h-5 text-[9px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-14 h-14 text-lg',
  }[size];

  return (
    <div className="relative inline-flex items-center justify-center perspective-1000 shrink-0">
      <div
        className={`${dims} shrink-0 rounded-full bg-gradient-to-br from-cyan-300 via-orange-400 to-violet-400 p-[1.5px] shadow-[0_0_16px_rgba(34,211,238,0.45)] animate-coin-spin`}
      >
        <div className="w-full h-full rounded-full bg-[#060C1D] flex items-center justify-center font-mono-code font-bold text-cyan-300">
          ₵
        </div>
      </div>
    </div>
  );
};

interface AnimatedCounterProps {
  value: number;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  className = '',
}) => {
  const spring = useSpring(value, { stiffness: 120, damping: 18 });
  const display = useTransform(spring, (current) => Math.round(current));
  const [rendered, setRendered] = useState(value);

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    const unsub = display.on('change', (v) => setRendered(v));
    return unsub;
  }, [display]);

  return (
    <motion.span className={className} key={value}>
      {rendered}
    </motion.span>
  );
};
