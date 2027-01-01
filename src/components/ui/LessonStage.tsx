import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { useI18n } from '../../i18n/useI18n';
import { Mascot3D } from '../mascot/Mascot3D';
import { MascotMood } from '../mascot/mascotTypes';

export const LessonStage: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`w-full h-full flex flex-col justify-between gap-1.5 overflow-hidden select-none ${className}`}>
    {children}
  </div>
);

export interface LessonTopBarProps {
  sectionLabel: string;
  partLabel: string;
  subtitle?: string;
  totalSlides: number;
  currentSlide: number; // 1-indexed
  visitedSlides?: number[]; // 1-indexed
  onSelectSlide: (slideNum: number) => void;
  showClue: boolean;
  onToggleClue: () => void;
  showAnswer: boolean;
  onToggleAnswer: () => void;
  onReset: () => void;
  clueText?: string;
  answerText?: string;
}

export const LessonTopBar: React.FC<LessonTopBarProps> = ({
  sectionLabel,
  partLabel,
  subtitle,
  totalSlides,
  currentSlide,
  visitedSlides = [],
  onSelectSlide,
  showClue,
  onToggleClue,
  showAnswer,
  onToggleAnswer,
  onReset,
  clueText,
  answerText,
}) => {
  const { revealAnswers, currentTopicId, pendingSlideJump, clearSlideJump } = useAppContext();
  const { tr } = useI18n();
  const onSelectSlideRef = React.useRef(onSelectSlide);
  onSelectSlideRef.current = onSelectSlide;

  React.useEffect(() => {
    if (pendingSlideJump && pendingSlideJump.topicId === currentTopicId) {
      const clamped = Math.max(1, Math.min(totalSlides, pendingSlideJump.slide));
      onSelectSlideRef.current(clamped);
      clearSlideJump();
    }
  }, [pendingSlideJump, currentTopicId, totalSlides, clearSlideJump]);

  const isActivity = currentSlide > 1;
  const effectiveShowAnswer = isActivity && (showAnswer || revealAnswers);

  return (
    <div className="shrink-0 flex flex-col gap-1.5">
      <div className="w-full flex items-center justify-between gap-3">
        {/* Left: Red Textbook Label + subtle subtitle */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="bg-red-600 text-white rounded-full px-3.5 py-1 text-sm font-bold whitespace-nowrap shrink-0">
            {sectionLabel} · {partLabel}
          </span>
          {subtitle && (
            <span className="text-[15px] font-medium text-slate-600 truncate">
              · {subtitle}
            </span>
          )}
        </div>

        {/* Center: Circular Slide Numbers 1, 2, 3... */}
        <div className="flex items-center gap-1.5 shrink-0" role="tablist" aria-label="Lesson slides">
          {Array.from({ length: totalSlides }, (_, idx) => {
            const slideNum = idx + 1;
            const isActive = slideNum === currentSlide;
            const isVisited = !isActive && visitedSlides.includes(slideNum);
            return (
              <button
                key={slideNum}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectSlide(slideNum)}
                className={`w-8 h-8 rounded-full text-xs font-semibold tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : isVisited
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200/80'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {slideNum}
              </button>
            );
          })}
        </div>

        {/* Right: Clue / Answer (activity slides) + Reset (every slide) */}
        <div className="flex items-center justify-end gap-1.5 flex-1 shrink-0">
          {isActivity && (
            <>
              <button
                type="button"
                onClick={onToggleClue}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[13px] font-semibold transition-colors cursor-pointer ${
                  showClue
                    ? 'bg-amber-100 border-amber-300 text-amber-900'
                    : 'bg-white/90 border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Lightbulb size={14} />
                <span>{tr('Clue', 'संकेत', 'સંકેત')}</span>
              </button>
              <button
                type="button"
                onClick={onToggleAnswer}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[13px] font-semibold transition-colors cursor-pointer ${
                  effectiveShowAnswer
                    ? 'bg-blue-100 border-blue-300 text-blue-900'
                    : 'bg-white/90 border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Eye size={14} />
                <span>{tr('Answer', 'उत्तर', 'જવાબ')}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onReset}
            title={
              isActivity
                ? tr('Reset current slide', 'वर्तमान स्लाइड रीसेट करें', 'વર્તમાન સ્લાઇડ રીસેટ કરો')
                : tr('Reset page', 'पृष्ठ रीसेट करें', 'પૃષ્ઠ રીસેટ કરો')
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 hover:bg-slate-50 px-3.5 py-1 text-[13px] font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>{tr('Reset', 'रीसेट', 'રીસેટ')}</span>
          </button>
        </div>
      </div>

      {/* Inline Clue / Answer Callout Banner */}
      {isActivity && ((showClue && clueText) || (effectiveShowAnswer && answerText)) && (
        <div className="flex flex-wrap items-center gap-2">
          {showClue && clueText && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/95 px-4 py-2 text-[15px] font-medium text-amber-950">
              <Lightbulb size={16} className="text-amber-600 shrink-0" />
              <span>{clueText}</span>
            </div>
          )}
          {effectiveShowAnswer && answerText && (
            <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/95 px-4 py-2 text-[15px] font-semibold text-blue-950 tabular-nums">
              <Eye size={16} className="text-blue-600 shrink-0" />
              <span>
                {tr('Answer:', 'उत्तर:', 'જવાબ:')} {answerText}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const QuestionHeader: React.FC<{
  children: React.ReactNode;
  className?: string;
  centered?: boolean;
}> = ({ children, className = '', centered = false }) => (
  <h2
    className={`shrink-0 font-semibold text-slate-900 leading-snug tabular-nums ${
      centered
        ? 'text-[25px] lg:text-[27px] text-center max-w-3xl mx-auto'
        : 'text-[22px]'
    } ${className}`}
  >
    {children}
  </h2>
);

export const StepDots: React.FC<{
  total: number;
  current: number; // 0-indexed
  onSelect?: (idx: number) => void;
}> = ({ total, current, onSelect }) => (
  <div className="flex items-center justify-center gap-2 shrink-0" aria-label={`Step ${current + 1} of ${total}`}>
    {Array.from({ length: total }).map((_, i) => {
      const active = i === current;
      const done = i < current;
      const cls = `h-3 rounded-full transition-all ${
        active ? 'w-8 bg-blue-600' : done ? 'w-3 bg-blue-300' : 'w-3 bg-slate-300'
      }`;
      return onSelect ? (
        <button
          key={i}
          type="button"
          onClick={() => onSelect(i)}
          aria-label={`Step ${i + 1}`}
          className={`${cls} cursor-pointer`}
        />
      ) : (
        <span key={i} className={cls} />
      );
    })}
  </div>
);

export const OpenIntroCanvas: React.FC<{
  mood?: MascotMood;
  headline: React.ReactNode;
  body: React.ReactNode;
  visual?: React.ReactNode;
}> = ({ mood = 'wave', headline, body, visual }) => (
  <div className="flex-1 min-h-0 flex items-center justify-center gap-12 px-4">
    <div className="shrink-0 flex items-center gap-6">
      <Mascot3D mood={mood} width={250} height={268} />
      {visual && <div className="shrink-0">{visual}</div>}
    </div>
    <div className="max-w-2xl space-y-4 text-left">
      <h1 className="text-4xl lg:text-[42px] font-bold text-slate-900 leading-tight tracking-tight text-balance">
        {headline}
      </h1>
      <p className="text-xl lg:text-[22px] text-slate-700 leading-relaxed font-medium">
        {body}
      </p>
    </div>
  </div>
);

export const ActionButton: React.FC<{
  label: string;
  onClick: () => void;
  disabled?: boolean;
}> = ({ label, onClick, disabled }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="min-h-[44px] pl-5 pr-2 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-[15px] inline-flex items-center gap-3 cursor-pointer transition-colors shrink-0"
  >
    <span className="whitespace-nowrap">{label}</span>
    <span className="w-8 h-8 rounded-full bg-white text-blue-600 flex items-center justify-center shrink-0">
      <ArrowRight size={16} />
    </span>
  </button>
);

export interface BottomActionDockProps {
  showMiniMascot?: boolean;
  mascotMood?: MascotMood;
  status?: 'ready' | 'success' | 'info' | 'warning';
  feedbackText: string;
  onPrevious?: () => void;
  previousLabel?: string;
  actionLabel: string;
  onAction: () => void;
}

export const BottomActionDock: React.FC<BottomActionDockProps> = ({
  showMiniMascot = false,
  mascotMood = 'idle',
  status = 'info',
  feedbackText,
  onPrevious,
  previousLabel,
  actionLabel,
  onAction,
}) => {
  const { tr } = useI18n();
  const isSuccess = status === 'success';
  const isWarning = status === 'warning';

  return (
    <div className="shrink-0 w-full flex items-center justify-between gap-4 pt-1 border-t border-slate-200/70">
      {/* Left: Mini Mascot (on activity slides) + Status Icon + Live Feedback */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {showMiniMascot && (
          <div className="shrink-0 -my-1">
            <Mascot3D mood={mascotMood} width={44} height={48} trackPointer={false} />
          </div>
        )}
        {isSuccess ? (
          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
        ) : (
          <AlertCircle
            size={18}
            className={`${isWarning ? 'text-amber-600' : 'text-blue-600'} shrink-0`}
          />
        )}
        <span
          className={`text-base font-medium truncate tabular-nums ${
            isSuccess
              ? 'text-emerald-800'
              : isWarning
                ? 'text-amber-900'
                : 'text-slate-700'
          }`}
        >
          {feedbackText}
        </span>
      </div>

      {/* Right: Optional Previous pill + Single Unified Blue ActionButton */}
      <div className="flex items-center gap-2.5 shrink-0">
        {onPrevious && (
          <button
            type="button"
            onClick={onPrevious}
            className="min-h-[44px] px-4 py-2 rounded-full border border-slate-300/90 bg-white/80 hover:bg-white text-slate-700 font-semibold text-[15px] cursor-pointer transition-colors whitespace-nowrap"
          >
            {previousLabel ?? tr('Previous', 'पिछला', 'પાછળ')}
          </button>
        )}
        <ActionButton label={actionLabel} onClick={onAction} />
      </div>
    </div>
  );
};
