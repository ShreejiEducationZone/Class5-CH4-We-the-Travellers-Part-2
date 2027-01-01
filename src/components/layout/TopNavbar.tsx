import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { roadmap } from '../../data/roadmap';
import {
  CHAPTER_META_I18N,
  LANG_SHORT_LABEL,
  LANG_TOOLTIP,
  ROADMAP_I18N,
  useI18n,
} from '../../i18n/useI18n';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  MousePointer2,
  Info,
  Expand,
  X,
  Globe,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TextbookPdfDrawer } from './TextbookPdfDrawer';

export const TopNavbar: React.FC = () => {
  const {
    revealAnswers,
    isPointerMode,
    toggleRevealAnswers,
    togglePointerMode,
    nextTopic,
    prevTopic,
    currentTopicId,
    isChapterCompleted,
    setCurrentTopic,
  } = useAppContext();

  const { lang, tr, cycleLanguage } = useI18n();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isPdfDrawerOpen, setIsPdfDrawerOpen] = useState(false);
  const meta = CHAPTER_META_I18N[lang];

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.log(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 min-h-[44px] bg-white/45 backdrop-blur-xl border-b border-white/65 px-4 py-1.5 flex items-center justify-between gap-4 flex-shrink-0">
        {/* Zone 1: Left Breadcrumb */}
        <div className="flex items-center gap-2 text-[13px] font-medium whitespace-nowrap overflow-hidden min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setCurrentTopic('page-1')}
            className="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer transition-colors shrink-0"
            title={tr('Return to Page 1', 'पृष्ठ 1 पर लौटें', 'પૃષ્ઠ 1 પર પાછા જાઓ')}
          >
            {meta.board}
          </button>
          <span className="text-slate-300 select-none" aria-hidden="true">•</span>
          <span className="text-slate-600 shrink-0">{meta.grade}</span>
          <span className="text-slate-300 select-none" aria-hidden="true">•</span>
          <span className="text-slate-600 truncate">
            {lang === 'en' ? `Ch 4 ${meta.chapterTitle}` : `${meta.chapterCode} ${meta.chapterTitle}`}
          </span>
        </div>

        {/* Zone 2: Center Glass Pill */}
        <div className="flex items-center gap-0.5 bg-white/65 rounded-full border border-white/80 p-0.5 flex-shrink-0">
          <ControlButton
            icon={<Eye size={14} />}
            active={revealAnswers}
            onClick={toggleRevealAnswers}
            label={
              revealAnswers
                ? tr('Hide Answers', 'उत्तर छिपाएँ', 'જવાબો છુપાવો')
                : tr('Reveal Answers', 'उत्तर दिखाएँ', 'જવાબો બતાવો')
            }
          />
          <ControlButton
            icon={<MousePointer2 size={14} />}
            active={isPointerMode}
            onClick={togglePointerMode}
            label={tr('Pointer Mode', 'पॉइंटर मोड', 'પોઇન્ટર મોડ')}
          />
          <ControlButton
            icon={<Info size={14} />}
            active={isDrawerOpen}
            onClick={() => setIsDrawerOpen(true)}
            label={tr('Topic Index', 'विषय-सूची', 'અનુક્રમણિકા')}
          />
          <ControlButton
            icon={<BookOpen size={14} />}
            active={isPdfDrawerOpen}
            onClick={() => setIsPdfDrawerOpen(true)}
            label={tr('Book PDF', 'पुस्तक PDF', 'પુસ્તક PDF')}
          />
        </div>

        {/* Zone 3: Right Navigation Pill (+ compact Language switcher) */}
        <div className="flex items-center justify-end gap-1.5 flex-1 min-w-0">
          <button
            type="button"
            onClick={cycleLanguage}
            title={LANG_TOOLTIP[lang]}
            aria-label={LANG_TOOLTIP[lang]}
            className="inline-flex items-center gap-1 bg-white/65 hover:bg-white text-slate-700 hover:text-blue-700 rounded-full border border-white/80 px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Globe size={13} className="text-blue-600" />
            <span>{LANG_SHORT_LABEL[lang]}</span>
          </button>

          <div className="flex items-center gap-0.5 bg-white/65 rounded-full border border-white/80 p-0.5 flex-shrink-0">
            <button
              type="button"
              onClick={prevTopic}
              className="p-1.5 rounded-full text-slate-600 hover:bg-white hover:text-slate-900 transition-colors cursor-pointer"
              title={tr('Previous Page', 'पिछला पृष्ठ', 'પાછળનું પૃષ્ઠ')}
              aria-label={tr('Previous Page', 'पिछला पृष्ठ', 'પાછળનું પૃષ્ઠ')}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={nextTopic}
              className="p-1.5 rounded-full text-slate-600 hover:bg-white hover:text-slate-900 transition-colors cursor-pointer"
              title={tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')}
              aria-label={tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')}
            >
              <ChevronRight size={14} />
            </button>
            <div className="w-px h-3.5 bg-slate-200 mx-0.5" />
            <button
              type="button"
              onClick={handleFullscreen}
              className="p-1.5 rounded-full text-slate-600 hover:bg-white hover:text-slate-900 transition-colors cursor-pointer"
              title={tr('Fullscreen', 'पूर्ण स्क्रीन', 'ફુલસ્ક્રીન')}
              aria-label={tr('Fullscreen', 'पूर्ण स्क्रीन', 'ફુલસ્ક્રીન')}
            >
              <Expand size={14} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="fixed top-0 right-0 h-full w-88 max-w-[92vw] bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="flex items-start justify-between px-5 py-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {tr('Chapter 4 Index', 'अध्याय 4 विषय-सूची', 'પ્રકરણ 4 અનુક્રમણિકા')}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tr(
                      'Pick by red textbook label or page number',
                      'लाल पाठ्यपुस्तक लेबल या पृष्ठ संख्या से चुनें',
                      'લાલ પાઠ્યપુસ્તક લેબલ અથવા પૃષ્ઠ નંબરથી પસંદ કરો'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Close index"
                  className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3.5 space-y-1.5 custom-scrollbar">
                {roadmap.map((topic, index) => {
                  const prevTopicItem = index > 0 ? roadmap[index - 1] : null;
                  const showSectionHeader =
                    !prevTopicItem || prevTopicItem.sectionLabel !== topic.sectionLabel;
                  const isActive = !isChapterCompleted && currentTopicId === topic.id;
                  const num = index + 1;
                  const titleText = ROADMAP_I18N[topic.id]?.[lang] ?? topic.title;

                  return (
                    <React.Fragment key={topic.id}>
                      {showSectionHeader && (
                        <div className={`flex items-center gap-2.5 ${index === 0 ? 'pt-0.5 pb-1' : 'pt-3 pb-1'}`}>
                          <span className="bg-red-600 text-white rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap shrink-0">
                            {topic.sectionLabel}
                          </span>
                          <div className="flex-1 h-px bg-slate-200" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentTopic(topic.id);
                          setIsDrawerOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-blue-50/90 border-blue-200 text-blue-700'
                            : 'bg-transparent border-transparent hover:bg-slate-50 hover:border-slate-200/80 text-slate-700'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums shrink-0 ${
                            isActive
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {num}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-sm leading-tight truncate ${
                              isActive ? 'text-blue-700 font-semibold' : 'text-slate-800 font-medium'
                            }`}
                          >
                            {titleText}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums truncate">
                            {topic.partLabel} · Book p. {topic.bookPage}
                          </div>
                        </div>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <TextbookPdfDrawer
        isOpen={isPdfDrawerOpen}
        onClose={() => setIsPdfDrawerOpen(false)}
      />
    </>
  );
};

const ControlButton: React.FC<{
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
  label: string;
}> = ({ icon, active, onClick, label }) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    aria-label={label}
    className={`p-1.5 rounded-full transition-colors cursor-pointer ${
      active
        ? 'bg-white text-blue-600 shadow-xs ring-1 ring-slate-200/80'
        : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
    }`}
  >
    {icon}
  </button>
);
