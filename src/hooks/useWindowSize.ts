import {useLayoutEffect, useState} from 'react';

interface WindowSize {
  width: number;
  height: number;
  isMobile: boolean;
  isDesktop: boolean;
}

function getWindowSize(): WindowSize {
  if (typeof window === 'undefined') {
    return {width: 0, height: 0, isMobile: false, isDesktop: false};
  }
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    isMobile: window.innerWidth < 576,
    isDesktop: window.innerWidth > 991,
  };
}

export function useWindowSize() {
  const [windowSize, setWindowSize] = useState<WindowSize>(getWindowSize);

  useLayoutEffect(() => {
    const handleSize = () => {
      setWindowSize(getWindowSize());
    };

    handleSize();
    window.addEventListener('resize', handleSize);
    return () => window.removeEventListener('resize', handleSize);
  }, []);

  return windowSize;
}
