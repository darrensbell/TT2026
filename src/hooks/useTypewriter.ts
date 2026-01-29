
import { useState, useEffect } from 'react';

export const useTypewriter = (text: string | null, speed: number = 10) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    if (!text) {
      setDisplayedText('');
      return;
    }

    // Reset immediately when text changes
    setDisplayedText('');
    
    let currentIndex = 0;
    const length = text.length;

    const timer = setInterval(() => {
      currentIndex++;
      
      // Use slicing instead of concatenation. 
      // This prevents "double character" glitches (e.g. "vv", "oo") if the browser frame hangs.
      setDisplayedText(text.substring(0, currentIndex));

      if (currentIndex >= length) {
        clearInterval(timer);
      }
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed]);

  return displayedText;
};
