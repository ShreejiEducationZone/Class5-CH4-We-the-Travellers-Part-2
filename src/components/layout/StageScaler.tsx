import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 740;

const StageScaleContext = createContext<number>(1);

export const useStageScale = () => useContext(StageScaleContext);

export const StageScaler: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [metrics, setMetrics] = useState<{ scale: number; height: number }>({
    scale: 1,
    height: STAGE_HEIGHT,
  });

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const next = Math.min(rect.width / STAGE_WIDTH, rect.height / STAGE_HEIGHT);
      const clampedScale = Math.max(0.35, Math.min(1.6, next));
      const dynamicHeight = Math.max(STAGE_HEIGHT, rect.height / clampedScale);
      setMetrics({ scale: clampedScale, height: dynamicHeight });
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <StageScaleContext.Provider value={metrics.scale}>
      <div
        ref={containerRef}
        className="relative z-10 flex-1 min-h-0 w-full h-full flex items-center justify-center overflow-hidden"
      >
        <div
          style={{
            width: STAGE_WIDTH,
            height: metrics.height,
            transform: `scale(${metrics.scale})`,
            transformOrigin: 'center center',
          }}
          className="shrink-0 px-5 py-1 flex flex-col overflow-hidden"
        >
          {children}
        </div>
      </div>
    </StageScaleContext.Provider>
  );
};
