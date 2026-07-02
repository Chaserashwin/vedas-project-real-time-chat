import { useEffect, useRef } from 'react';

export const useAutoScroll = (dependencies) => {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, dependencies);

  return endRef;
};

