import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppContext } from '../../context/AppContext';
import { roadmap } from '../../data/roadmap';
import {
  BOOK_START_PAGE,
  bookPageToPdfPage,
  PDF_AUDIT_BLOCKS,
  PDF_TOTAL_PAGES,
  PdfAuditBlock,
} from '../../data/pdfAuditMap';

const pageModules = import.meta.glob<string>('../../assets/textbook/page-*.webp', {
  eager: true,
  import: 'default',
});

const PDF_PAGE_IMAGES: string[] = Object.keys(pageModules)
  .sort()
  .map((key) => pageModules[key]);

export interface TextbookPdfDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TextbookPdfDrawer: React.FC<TextbookPdfDrawerProps> = ({ isOpen, onClose }) => {
  const { currentTopicId, jumpToSlide } = useAppContext();

  const [pdfPage, setPdfPage] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1);
  const [viewportWidth, setViewportWidth] = useState<number>(640);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef<boolean>(false);

  // Sync PDF page to the active simulation topic's book page each time drawer opens
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      const activeTopic = roadmap.find((t) => t.id === currentTopicId);
      setPdfPage(bookPageToPdfPage(activeTopic?.bookPage ?? BOOK_START_PAGE));
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, currentTopicId]);

  // Preload only adjacent pages (pdfPage - 1 and pdfPage + 1) when open
  useEffect(() => {
    if (!isOpen) return;
    [pdfPage - 1, pdfPage + 1].forEach((p) => {
      if (p >= 1 && p <= PDF_TOTAL_PAGES) {
        const src = PDF_PAGE_IMAGES[p - 1];
        if (src) {
          const img = new Image();
          img.src = src;
        }
      }
    });
  }, [isOpen, pdfPage]);

  // Measure available scroll viewport width via ResizeObserver
  useEffect(() => {
    if (!isOpen) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (el.clientWidth > 0) {
        setViewportWidth(el.clientWidth);
      }
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isOpen]);

  // Keyboard navigation: Escape closes; ArrowLeft/ArrowRight flip PDF pages
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' && tag !== 'SELECT') {
        e.preventDefault();
        setPdfPage((p) => Math.max(1, p - 1));
      } else if (e.key === 'ArrowRight' && tag !== 'SELECT') {
        e.preventDefault();
        setPdfPage((p) => Math.min(PDF_TOTAL_PAGES, p + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const pageBlocks = useMemo(
    () => PDF_AUDIT_BLOCKS.filter((b) => b.pdfPage === pdfPage),
    [pdfPage]
  );

  const pageWidthPx = Math.round(Math.max(260, viewportWidth - 36) * zoom);
  const currentImageSrc = PDF_PAGE_IMAGES[pdfPage - 1] ?? '';
  const currentBookPage = BOOK_START_PAGE + pdfPage - 1;

  const getTopicNum = (block: PdfAuditBlock): number | null => {
    if (!block.topicId) return null;
    const idx = roadmap.findIndex((t) => t.id === block.topicId);
    return idx >= 0 ? idx + 1 : null;
  };

  const handleBlockClick = (block: PdfAuditBlock) => {
    if (block.covered && block.topicId) {
      jumpToSlide(block.topicId, block.slide ?? 1);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/15 z-50"
          />

          <motion.aside
            role="dialog"
            aria-label="Chapter 4 Textbook PDF"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 250 }}
            className="fixed top-0 right-0 h-full w-[52vw] min-w-[500px] max-w-[780px] max-sm:w-[96vw] max-sm:min-w-0 bg-white shadow-2xl border-l border-slate-200 z-50 flex flex-col font-sans"
          >
            {/* Row 1: Title & Round Close Button */}
            <div className="shrink-0 flex items-center justify-between px-4 py-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen size={17} className="text-blue-600 shrink-0" />
                <h2 className="text-sm font-semibold text-slate-900 truncate">
                  NCERT Class 5 · Ch 4 We the Travellers—II
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Textbook PDF"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X size={17} />
              </button>
            </div>

            {/* Row 2: Page Switcher (Left) + Zoom Controls (Right) */}
            <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-2 border-b border-slate-200 bg-slate-50/70">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
                  disabled={pdfPage <= 1}
                  aria-label="Previous PDF page"
                  className="w-7 h-7 rounded-full border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
                >
                  <ChevronLeft size={15} />
                </button>
                <select
                  value={pdfPage}
                  onChange={(e) => setPdfPage(Number(e.target.value))}
                  aria-label="Select textbook page"
                  className="h-7 rounded-full border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 tabular-nums cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                >
                  {Array.from({ length: PDF_TOTAL_PAGES }, (_, i) => {
                    const n = i + 1;
                    const bp = BOOK_START_PAGE + n - 1;
                    return (
                      <option key={n} value={n}>
                        Book p. {bp} ({n}/{PDF_TOTAL_PAGES})
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  onClick={() => setPdfPage((p) => Math.min(PDF_TOTAL_PAGES, p + 1))}
                  disabled={pdfPage >= PDF_TOTAL_PAGES}
                  aria-label="Next PDF page"
                  className="w-7 h-7 rounded-full border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
                >
                  <ChevronRight size={15} />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.25) * 100) / 100))}
                  disabled={zoom <= 0.75}
                  aria-label="Zoom out"
                  className="w-7 h-7 rounded-full border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
                >
                  <Minus size={14} />
                </button>
                <span className="min-w-[44px] text-center text-xs font-semibold text-slate-700 tabular-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.5, Math.round((z + 0.25) * 100) / 100))}
                  disabled={zoom >= 1.5}
                  aria-label="Zoom in"
                  className="w-7 h-7 rounded-full border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Scrollable Textbook Viewport */}
            <div
              ref={scrollContainerRef}
              className="flex-1 min-h-0 overflow-auto bg-slate-100/85 p-4"
            >
              <div className="min-w-full min-h-full flex justify-center items-start">
                <div
                  style={{ width: pageWidthPx }}
                  className="relative inline-block shrink-0 bg-white shadow-md rounded-sm overflow-visible"
                >
                  <img
                    src={currentImageSrc}
                    alt={`NCERT Class 5 Chapter 4 Book page ${currentBookPage}`}
                    draggable={false}
                    className="block w-full h-auto select-none rounded-sm"
                  />

                  <div className="absolute inset-0 z-10">
                    {pageBlocks.map((block) => {
                      const isCurrentTopic = block.covered && block.topicId === currentTopicId;
                      const topicNum = getTopicNum(block);
                      const tooltipBelow = block.topPct < 18;
                      const hAlignClass =
                        block.leftPct > 52
                          ? 'right-0'
                          : block.leftPct < 20
                            ? 'left-0'
                            : 'left-1/2 -translate-x-1/2';

                      const boxStyleClass = isCurrentTopic
                        ? 'border-blue-600 bg-blue-500/12 hover:bg-blue-500/20 cursor-pointer'
                        : block.covered
                          ? 'border-emerald-600/80 bg-emerald-500/10 hover:bg-emerald-500/18 cursor-pointer'
                          : 'border-amber-600 border-dashed bg-amber-500/15 hover:bg-amber-500/22 cursor-default';

                      return (
                        <button
                          key={block.id}
                          type="button"
                          onClick={() => handleBlockClick(block)}
                          aria-label={`${block.title} (${block.covered ? 'Covered' : 'Not Covered'})`}
                          style={{
                            top: `${block.topPct}%`,
                            left: `${block.leftPct}%`,
                            width: `${block.widthPct}%`,
                            height: `${block.heightPct}%`,
                          }}
                          className={`group absolute rounded border-[1.5px] transition-colors focus:outline-none hover:z-30 focus-visible:z-30 ${boxStyleClass}`}
                        >
                          {/* Floating Hover / Focus Tooltip */}
                          <div
                            className={`pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute ${
                              tooltipBelow ? 'top-full mt-1.5' : 'bottom-full mb-1.5'
                            } ${hAlignClass} w-64 max-w-[260px] rounded-lg bg-slate-900 text-white px-2.5 py-2 text-left shadow-xl z-40`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span
                                className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                  isCurrentTopic
                                    ? 'bg-blue-500/30 text-blue-200'
                                    : block.covered
                                      ? 'bg-emerald-500/30 text-emerald-200'
                                      : 'bg-amber-500/30 text-amber-200'
                                }`}
                              >
                                {block.covered
                                  ? isCurrentTopic
                                    ? 'Current Page'
                                    : 'Covered'
                                  : 'Not Covered'}
                              </span>
                              <span className="text-[10px] text-slate-400 tabular-nums">
                                Book p. {block.bookPage}
                              </span>
                            </div>
                            <div className="text-xs font-semibold text-white leading-snug">
                              {block.title}
                            </div>
                            {block.covered ? (
                              <div className="mt-1 text-[11px] text-sky-300 font-medium tabular-nums">
                                Click to open: Page {topicNum ?? '?'}
                                {block.stepLabel ? ` · ${block.stepLabel}` : ''}
                              </div>
                            ) : (
                              <div className="mt-1 text-[11px] text-amber-200 leading-snug">
                                {block.note ?? 'Not covered in interactive simulation.'}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
