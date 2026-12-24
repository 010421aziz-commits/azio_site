'use client';

import { useEffect, useState } from 'react';
import { photo } from '@/lib/image';

const RETRY_AFTER = 2500;

// ImgBB иногда отвечает слишком медленно, и уменьшенная копия не успевает создаться.
// Поэтому: повтор, затем оригинал, и только потом фото прячется.
export function Photo({ src, sizes, alt, className, eager, onGone }: { src: string; sizes: string; alt: string; className?: string; eager?: boolean; onGone?: () => void }) {
  const [failures, setFailures] = useState(0);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (failures !== 1) return;
    const timer = setTimeout(() => setAttempt(1), RETRY_AFTER);
    return () => clearTimeout(timer);
  }, [failures]);

  const fail = () => {
    setFailures(failures + 1);
    if (failures === 1) setAttempt(2);
    if (failures === 2) onGone?.();
  };
  if (failures > 2) return null;
  const waiting = failures === 1 && attempt === 0;
  return <img key={attempt} {...(attempt === 2 ? { src } : photo(src, sizes))} loading={eager ? 'eager' : 'lazy'} alt={alt} onError={fail} className={`${className ?? ''} ${waiting ? 'invisible' : ''}`} />;
}
