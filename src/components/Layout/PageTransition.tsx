import React, { useEffect, useState } from 'react';
import * as RRD from 'react-router-dom';

const { useLocation } = RRD as any;

const PageTransition: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [transitionStage, setTransitionStage] = useState('fadeIn');

  useEffect(() => {
    if (location !== displayLocation) {
      setTransitionStage('fadeOut');
    }
  }, [location, displayLocation]);

  const onAnimationEnd = () => {
    if (transitionStage === 'fadeOut') {
      setTransitionStage('fadeIn');
      setDisplayLocation(location);
    }
  };

  return (
    <div
      className={`h-full flex flex-col transition-opacity duration-300 ${transitionStage === 'fadeIn' ? 'opacity-100 animate-in slide-in-from-bottom-2 fade-in' : 'opacity-0'}`}
      onTransitionEnd={onAnimationEnd}
    >
      {children}
    </div>
  );
};

export default PageTransition;
