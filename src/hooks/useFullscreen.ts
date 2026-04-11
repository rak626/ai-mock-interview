import { useState, useCallback, useEffect, useRef } from 'react';

export interface UseFullscreenOptions {
  onEnter?: () => void;
  onExit?: () => void;
  autoEnter?: boolean;
}

export interface UseFullscreenReturn {
  isFullscreen: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  enter: () => Promise<void>;
  exit: () => Promise<void>;
  toggle: () => Promise<void>;
  isSupported: boolean;
}

export function useFullscreen({
  onEnter,
  onExit,
  autoEnter = false,
}: UseFullscreenOptions = {}): UseFullscreenReturn {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const onEnterRef = useRef(onEnter);
  const onExitRef = useRef(onExit);
  
  onEnterRef.current = onEnter;
  onExitRef.current = onExit;

  const isSupported = typeof document !== 'undefined' && 
    !!document.fullscreenEnabled;

  const enter = useCallback(async () => {
    if (!isSupported || !containerRef.current) return;
    
    try {
      await containerRef.current.requestFullscreen();
    } catch (error) {
      console.warn('Failed to enter fullscreen:', error);
    }
  }, [isSupported]);

  const exit = useCallback(async () => {
    if (!isSupported || !document.fullscreenElement) return;
    
    try {
      await document.exitFullscreen();
    } catch (error) {
      console.warn('Failed to exit fullscreen:', error);
    }
  }, [isSupported]);

  const toggle = useCallback(async () => {
    if (isFullscreen) {
      await exit();
    } else {
      await enter();
    }
  }, [isFullscreen, enter, exit]);

  useEffect(() => {
    if (!isSupported) return;

    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isCurrentlyFullscreen);
      
      if (isCurrentlyFullscreen) {
        onEnterRef.current?.();
      } else {
        onExitRef.current?.();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [isSupported]);

  useEffect(() => {
    if (autoEnter && isSupported) {
      enter();
    }
  }, [autoEnter, isSupported, enter]);

  return {
    isFullscreen,
    containerRef,
    enter,
    exit,
    toggle,
    isSupported,
  };
}
