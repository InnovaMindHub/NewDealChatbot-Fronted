import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface TabTransitionProps {
  children: React.ReactNode;
  activeTab: string;
  direction?: 'horizontal' | 'vertical';
  duration?: number;
  className?: string;
}

const TabTransition: React.FC<TabTransitionProps> = ({
  children,
  activeTab,
  direction = 'horizontal',
  duration = 0.3,
  className = ''
}) => {
  const [previousTab, setPreviousTab] = useState(activeTab);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (activeTab !== previousTab) {
      setIsAnimating(true);
      const timer = setTimeout(() => {
        setPreviousTab(activeTab);
        setIsAnimating(false);
      }, duration * 1000);
      return () => clearTimeout(timer);
    }
  }, [activeTab, previousTab, duration]);

  const variants = {
    enter: {
      x: direction === 'horizontal' ? 300 : 0,
      y: direction === 'vertical' ? 300 : 0,
      opacity: 0,
      scale: 0.95
    },
    center: {
      x: 0,
      y: 0,
      opacity: 1,
      scale: 1
    },
    exit: {
      x: direction === 'horizontal' ? -300 : 0,
      y: direction === 'vertical' ? -300 : 0,
      opacity: 0,
      scale: 0.95
    }
  };

  const transition = {
    type: 'tween' as const,
    ease: [0.4, 0, 0.2, 1] as [number, number, number, number],
    duration: duration
  };

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTab}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={transition}
          className="w-full"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default TabTransition;

// Composant alternatif sans framer-motion pour éviter les dépendances
export const SimpleTabTransition: React.FC<TabTransitionProps> = ({
  children,
  activeTab,
  className = ''
}) => {
  const [displayedTab, setDisplayedTab] = useState(activeTab);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (activeTab !== displayedTab) {
      setIsTransitioning(true);
      
      // Fade out
      const fadeOutTimer = setTimeout(() => {
        setDisplayedTab(activeTab);
        
        // Fade in
        const fadeInTimer = setTimeout(() => {
          setIsTransitioning(false);
        }, 150);
        
        return () => clearTimeout(fadeInTimer);
      }, 150);
      
      return () => clearTimeout(fadeOutTimer);
    }
  }, [activeTab, displayedTab]);

  return (
    <div 
      className={`transition-all duration-300 ease-in-out ${
        isTransitioning ? 'opacity-0 transform translate-y-2' : 'opacity-100 transform translate-y-0'
      } ${className}`}
    >
      {children}
    </div>
  );
};

// Hook pour gérer les animations de métriques
export const useMetricsAnimation = (value: number, duration: number = 1000) => {
  const [displayValue, setDisplayValue] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (value !== displayValue) {
      setIsAnimating(true);
      const startValue = displayValue;
      const difference = value - startValue;
      const startTime = Date.now();

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (ease-out)
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        
        const currentValue = startValue + (difference * easedProgress);
        setDisplayValue(currentValue);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setDisplayValue(value);
          setIsAnimating(false);
        }
      };

      requestAnimationFrame(animate);
    }
  }, [value, displayValue, duration]);

  return { displayValue, isAnimating };
};

// Hook pour les animations de chargement
export const useLoadingAnimation = () => {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => {
        if (prev.length >= 3) return '';
        return prev + '.';
      });
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return dots;
};

// Composant pour les animations de skeleton
export const SkeletonLoader: React.FC<{
  width?: string;
  height?: string;
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
}> = ({ 
  width = '100%', 
  height = '1rem', 
  className = '',
  variant = 'rectangular'
}) => {
  const baseClasses = 'animate-shimmer bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]';
  
  const variantClasses = {
    text: 'rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-md'
  };

  return (
    <div 
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      style={{ width, height }}
    />
  );
};

// Composant pour les animations de progression
export const AnimatedProgress: React.FC<{
  value: number;
  max?: number;
  className?: string;
  color?: string;
  showValue?: boolean;
  duration?: number;
}> = ({ 
  value, 
  max = 100, 
  className = '',
  color = 'bg-blue-500',
  showValue = false,
  duration = 1000
}) => {
  const { displayValue } = useMetricsAnimation(value, duration);
  const percentage = Math.min((displayValue / max) * 100, 100);

  return (
    <div className={`relative ${className}`}>
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div 
          className={`h-full ${color} transition-all duration-1000 ease-out relative overflow-hidden`}
          style={{ width: `${percentage}%` }}
        >
          {/* Shimmer effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
        </div>
      </div>
      {showValue && (
        <div className="text-xs text-gray-600 mt-1 text-right">
          {displayValue.toFixed(1)}{max === 100 ? '%' : `/${max}`}
        </div>
      )}
    </div>
  );
};

// Composant pour les animations de badges
export const AnimatedBadge: React.FC<{
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info';
  pulse?: boolean;
  className?: string;
}> = ({ 
  children, 
  variant = 'info', 
  pulse = false,
  className = ''
}) => {
  const variantClasses = {
    success: 'bg-green-100 text-green-800 border-green-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    error: 'bg-red-100 text-red-800 border-red-200',
    info: 'bg-blue-100 text-blue-800 border-blue-200'
  };

  return (
    <span 
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
        transition-all duration-200 ease-in-out transform hover:scale-105
        ${variantClasses[variant]}
        ${pulse ? 'animate-pulse' : ''}
        ${className}
      `}
    >
      {children}
    </span>
  );
};

// Types déjà exportés en haut du fichier