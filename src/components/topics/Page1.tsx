import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { pick, useI18n } from '../../i18n/useI18n';
import { Mascot3D } from '../mascot/Mascot3D';
import { StageTopBar } from '../ui/TravelVisuals';

const FADE = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: 0.25, ease: 'easeOut' as const },
};

interface LText {
  en: string;
  hi: string;
  gu: string;
}

interface BallItem {
  uid: string;
  val: number;
  tint: string;
}

interface BalancePuzzle {
  id: string;
  label: LText;
  left: number[];
  right: number[];
  clue: LText;
  answer: LText;
}

const BALL_TINTS = [
  'from-rose-400 to-rose-600 border-rose-700',
  'from-amber-300 to-amber-500 border-amber-700',
  'from-sky-400 to-blue-600 border-blue-700',
  'from-emerald-400 to-emerald-600 border-emerald-700',
  'from-violet-400 to-indigo-600 border-indigo-700',
  'from-orange-400 to-orange-600 border-orange-700',
  'from-teal-400 to-teal-600 border-teal-700',
  'from-fuchsia-400 to-pink-600 border-pink-700',
];

const PUZZLES: BalancePuzzle[] = [
  {
    id: 'a',
    label: { en: '(a)', hi: '(a)', gu: '(a)' },
    left: [1, 2, 7, 9],
    right: [3, 4, 5, 9],
    clue: {
      en: 'Left sum is 19, Right sum is 21 (gap = 2). Try swapping 2 and 3 between the two pans!',
      hi: 'बायाँ जोड़ 19 और दायाँ 21 है (अंतर = 2)। दोनों पलड़ों के बीच 2 और 3 की अदला-बदली करके देखें!',
      gu: 'ડાબો સરવાળો 19 અને જમણો 21 છે (તફાવત = 2). બંને પલ્લાં વચ્ચે 2 અને 3 ની અદલાબદલી કરી જુઓ!',
    },
    answer: {
      en: 'Swap 2 ↔ 3 → Both pans equal 20!',
      hi: '2 ↔ 3 बदलें → दोनों पलड़े 20 पर बराबर!',
      gu: '2 ↔ 3 બદલો → બંને પલ્લાં 20 પર સરખાં!',
    },
  },
  {
    id: 'b',
    label: { en: '(b)', hi: '(b)', gu: '(b)' },
    left: [5, 7, 12, 15],
    right: [9, 11, 13, 14],
    clue: {
      en: 'Left sum is 39, Right sum is 47 (gap = 8). Swap any pair that is 4 apart (e.g. 5 ↔ 9 or 7 ↔ 11)!',
      hi: 'बायाँ जोड़ 39 और दायाँ 47 है (अंतर = 8)। 4 के अंतर वाला कोई जोड़ा बदलें (जैसे 5 ↔ 9 या 7 ↔ 11)!',
      gu: 'ડાબો સરવાળો 39 અને જમણો 47 છે (તફાવત = 8). 4 ના તફાવતવાળી જોડી બદલો (જેમ કે 5 ↔ 9 કે 7 ↔ 11)!',
    },
    answer: {
      en: 'Swap 5 ↔ 9 (or 7 ↔ 11) → Both pans equal 43!',
      hi: '5 ↔ 9 (या 7 ↔ 11) बदलें → दोनों पलड़े 43 पर बराबर!',
      gu: '5 ↔ 9 (કે 7 ↔ 11) બદલો → બંને પલ્લાં 43 પર સરખાં!',
    },
  },
  {
    id: 'c',
    label: { en: '(c)', hi: '(c)', gu: '(c)' },
    left: [11, 15, 19, 23],
    right: [13, 17, 21, 25],
    clue: {
      en: 'Left = 68, Right = 76 (need +4 shift). Swap two pairs of +2 (like 11 ↔ 13 and 15 ↔ 17)!',
      hi: 'बायाँ = 68, दायाँ = 76 (+4 बदलाव चाहिए)। दो +2 वाली जोड़ियाँ बदलें (जैसे 11 ↔ 13 और 15 ↔ 17)!',
      gu: 'ડાબું = 68, જમણું = 76 (+4 ફેરફાર જોઈએ). બે +2 વાળી જોડી બદલો (11 ↔ 13 અને 15 ↔ 17)!',
    },
    answer: {
      en: 'Swap 11 ↔ 13 & 15 ↔ 17 → Both pans equal 72!',
      hi: '11 ↔ 13 और 15 ↔ 17 बदलें → दोनों पलड़े 72 पर बराबर!',
      gu: '11 ↔ 13 અને 15 ↔ 17 બદલો → બંને પલ્લાં 72 પર સરખાં!',
    },
  },
  {
    id: 'd',
    label: { en: '(d)', hi: '(d)', gu: '(d)' },
    left: [77, 78, 79, 80],
    right: [81, 82, 83, 84],
    clue: {
      en: 'Left = 314, Right = 330 (need +8 shift). Swap two +4 pairs (like 77 ↔ 81 and 78 ↔ 82)!',
      hi: 'बायाँ = 314, दायाँ = 330 (+8 बदलाव चाहिए)। दो +4 वाली जोड़ियाँ बदलें (जैसे 77 ↔ 81 और 78 ↔ 82)!',
      gu: 'ડાબું = 314, જમણું = 330 (+8 ફેરફાર જોઈએ). બે +4 વાળી જોડી બદલો (77 ↔ 81 અને 78 ↔ 82)!',
    },
    answer: {
      en: 'Swap 77 ↔ 81 & 78 ↔ 82 → Both pans equal 322!',
      hi: '77 ↔ 81 और 78 ↔ 82 बदलें → दोनों पलड़े 322 पर बराबर!',
      gu: '77 ↔ 81 અને 78 ↔ 82 બદલો → બંને પલ્લાં 322 પર સરખાં!',
    },
  },
];

const makeInitialBalls = (p: BalancePuzzle): { left: BallItem[]; right: BallItem[] } => ({
  left: p.left.map((val, i) => ({ uid: `${p.id}-l-${i}`, val, tint: BALL_TINTS[i % BALL_TINTS.length] })),
  right: p.right.map((val, i) => ({ uid: `${p.id}-r-${i}`, val, tint: BALL_TINTS[(i + 4) % BALL_TINTS.length] })),
});

// 0: Hook, 1: Rule Lesson, 2..5: 2D Taraju Games (a..d)
const TOTAL_STEPS = 2 + PUZZLES.length;

export const Page1: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { lang, tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stages 2..5: 2D Taraju Ball States
  const [boards, setBoards] = useState<Record<string, { left: BallItem[]; right: BallItem[]; moves: number }>>(() => {
    const init: Record<string, { left: BallItem[]; right: BallItem[]; moves: number }> = {};
    PUZZLES.forEach((p) => {
      const b = makeInitialBalls(p);
      init[p.id] = { ...b, moves: 0 };
    });
    return init;
  });

  // Tap-to-select fallback & live Pointer Drag-and-Drop state
  const [selectedBall, setSelectedBall] = useState<{ side: 'left' | 'right'; uid: string } | null>(null);
  const [dragState, setDragState] = useState<{
    ball: BallItem;
    fromSide: 'left' | 'right';
    x: number;
    y: number;
    overSide: 'left' | 'right' | null;
  } | null>(null);

  const leftPanRef = useRef<HTMLDivElement | null>(null);
  const rightPanRef = useRef<HTMLDivElement | null>(null);

  const puzzleIdx = stage >= 2 ? stage - 2 : -1;
  const puzzle = puzzleIdx >= 0 ? PUZZLES[puzzleIdx] : null;
  const curBoard = puzzle ? boards[puzzle.id] : null;

  const sumL = curBoard ? curBoard.left.reduce((acc, b) => acc + b.val, 0) : 0;
  const sumR = curBoard ? curBoard.right.reduce((acc, b) => acc + b.val, 0) : 0;
  const won = Boolean(
    curBoard && curBoard.left.length > 0 && curBoard.right.length > 0 && sumL === sumR
  );

  // Beam tilt in degrees: negative tilts left lower (heavier left), positive tilts right lower (heavier right)
  const rawDiff = sumR - sumL;
  const tiltDeg = Math.max(-14, Math.min(14, rawDiff * 1.4));
  // Vertical offset in px along each pan chain so pans stay physically attached to tilted beam ends
  const panShiftY = Math.sin((tiltDeg * Math.PI) / 180) * 145;

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    setSelectedBall(null);
    setDragState(null);
  }, [stage]);

  useEffect(() => {
    stopTimer();
    if (stage <= 1) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (puzzle) {
      setMascot(
        won ? 'dance' : 'curious',
        won
          ? tr('Both sums are equal! You balanced the scale!', 'दोनों तरफ का जोड़ बराबर हो गया! कमाल कर दिया!', 'બંને બાજુનો સરવાળો સરખો થઈ ગયો! સરસ!')
          : tr(
              'Drag any number ball from one pan to the other until both side sums match!',
              'दोनों तरफ का जोड़ बराबर करने के लिए किसी भी गेंद को खींचकर दूसरे पलड़े में डालें!',
              'બંને બાજુનો સરવાળો સરખો કરવા કોઈ પણ દડાને ખેંચીને બીજા પલ્લામાં મૂકો!'
            )
      );
    }
  }, [stage, puzzle, won, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === TOTAL_STEPS - 1 && won) {
      markCompleted('page-1');
    }
  }, [stage, won, markCompleted]);

  // Move a ball from `fromSide` to `toSide`, or swap if a target ball uid is supplied
  const moveOrSwapBall = (
    pId: string,
    fromSide: 'left' | 'right',
    ballUid: string,
    toSide: 'left' | 'right',
    swapWithUid?: string
  ) => {
    if (fromSide === toSide && !swapWithUid) return;
    setBoards((prev) => {
      const cur = prev[pId];
      if (!cur) return prev;
      const nextL = [...cur.left];
      const nextR = [...cur.right];
      const srcArr = fromSide === 'left' ? nextL : nextR;
      const dstArr = toSide === 'left' ? nextL : nextR;
      const srcIdx = srcArr.findIndex((b) => b.uid === ballUid);
      if (srcIdx === -1) return prev;

      if (swapWithUid && fromSide !== toSide) {
        const dstIdx = dstArr.findIndex((b) => b.uid === swapWithUid);
        if (dstIdx !== -1) {
          const temp = srcArr[srcIdx];
          srcArr[srcIdx] = dstArr[dstIdx];
          dstArr[dstIdx] = temp;
          return { ...prev, [pId]: { left: nextL, right: nextR, moves: cur.moves + 1 } };
        }
      }

      if (fromSide !== toSide) {
        const [moved] = srcArr.splice(srcIdx, 1);
        dstArr.push(moved);
        return { ...prev, [pId]: { left: nextL, right: nextR, moves: cur.moves + 1 } };
      }
      return prev;
    });
    setSelectedBall(null);
  };

  // Global window pointer move/up handler for crisp fluid Drag-and-Drop
  useEffect(() => {
    if (!dragState || !puzzle) return;

    const hitTestSide = (cx: number, cy: number): 'left' | 'right' | null => {
      const lRect = leftPanRef.current?.getBoundingClientRect();
      const rRect = rightPanRef.current?.getBoundingClientRect();
      const pad = 26;
      if (
        lRect &&
        cx >= lRect.left - pad &&
        cx <= lRect.right + pad &&
        cy >= lRect.top - pad &&
        cy <= lRect.bottom + pad
      ) {
        return 'left';
      }
      if (
        rRect &&
        cx >= rRect.left - pad &&
        cx <= rRect.right + pad &&
        cy >= rRect.top - pad &&
        cy <= rRect.bottom + pad
      ) {
        return 'right';
      }
      return null;
    };

    const onMove = (e: PointerEvent) => {
      const over = hitTestSide(e.clientX, e.clientY);
      setDragState((prev) =>
        prev ? { ...prev, x: e.clientX, y: e.clientY, overSide: over } : null
      );
    };

    const onUp = (e: PointerEvent) => {
      const over = hitTestSide(e.clientX, e.clientY);
      if (over && over !== dragState.fromSide) {
        moveOrSwapBall(puzzle.id, dragState.fromSide, dragState.ball.uid, over);
      } else if (!over) {
        // If user dragged cleanly across the center midpoint into the opposite half, move smoothly
        const midX = window.innerWidth * 0.5;
        const dropHalf: 'left' | 'right' = e.clientX < midX ? 'left' : 'right';
        if (Math.abs(e.clientX - dragState.x) >= 0 && dropHalf !== dragState.fromSide) {
          // Only drop into pan hitbox when deliberately released near pan or half below center
          const lRect = leftPanRef.current?.getBoundingClientRect();
          const rRect = rightPanRef.current?.getBoundingClientRect();
          if (lRect && rRect) {
            const panMidY = (lRect.top + lRect.bottom) / 2;
            if (Math.abs(e.clientY - panMidY) < 130) {
              moveOrSwapBall(puzzle.id, dragState.fromSide, dragState.ball.uid, dropHalf);
            }
          }
        }
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [dragState, puzzle]);

  const clueText = puzzle ? pick(lang, puzzle.clue.en, puzzle.clue.hi, puzzle.clue.gu) : '';
  const answerText = puzzle ? pick(lang, puzzle.answer.en, puzzle.answer.hi, puzzle.answer.gu) : '';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-1');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const rootTap = useDoubleTapHandler(next, back);

  const resetPuzzle = () => {
    if (!puzzle) return;
    const init = makeInitialBalls(puzzle);
    setBoards((prev) => ({ ...prev, [puzzle.id]: { ...init, moves: 0 } }));
    setSelectedBall(null);
  };

  return (
    <div
      onClick={rootTap}
      className="w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar px-5 sm:px-10 lg:px-14 py-4 cursor-pointer"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`p1-s${stage}`}
          {...FADE}
          className="w-full max-w-[1440px] mx-auto flex-1 flex flex-col justify-between gap-4"
        >
          <StageTopBar
            totalSteps={TOTAL_STEPS}
            stage={stage}
            onBack={back}
            onNext={next}
            showClue={showClue}
            setShowClue={setShowClue}
            showAnswer={showAnswer}
            setShowAnswer={setShowAnswer}
            clueText={clueText}
            answerText={answerText}
            hideHelpers={stage <= 1}
          />

          {/* STAGE 0: Clean Big Mascot + Invitation Question ONLY */}
          {stage === 0 && (
            <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 pb-10">
              <div data-no-tap="true" className="shrink-0">
                <Mascot3D mood="wave" width={290} height={310} />
              </div>
              <div className="max-w-xl text-center md:text-left space-y-6">
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {tr(
                    'Would you like to play an interesting game?',
                    'क्या तुम एक मज़ेदार खेल खेलना चाहोगे?',
                    'શું તું એક રસપ્રદ રમત રમવા માંગે છે?'
                  )}
                </h1>
                <button
                  type="button"
                  onClick={next}
                  data-no-tap="true"
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-slate-900 hover:bg-indigo-600 text-white text-lg font-extrabold shadow-lg cursor-pointer transition"
                >
                  {tr('Yes, Let’s Play', 'हाँ, चलो खेलें', 'હા, ચાલો રમીએ')}
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 1: Simple Rule Explanation by Mascot + Animated Mini Taraju (Tap Anywhere -> Game) */}
          {stage === 1 && (
            <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-20 pb-8 px-2">
              <div className="flex flex-col items-center justify-center gap-1 shrink-0">
                <Mascot3D mood="happy" width={235} height={240} />
                {/* Continuously tilting mini 2D Taraju directly below Mascot */}
                <div className="w-[240px] h-[125px] -mt-4 pointer-events-none">
                  <svg viewBox="0 0 240 125" className="w-full h-full overflow-visible">
                    <rect x="74" y="114" width="92" height="8" rx="4" fill="#78350F" />
                    <path d="M 88 114 L 152 114 L 140 102 L 100 102 Z" fill="#92400E" />
                    <rect x="115" y="16" width="10" height="88" rx="5" fill="#B45309" />
                    <circle cx="120" cy="16" r="7" fill="#D97706" />
                    <motion.g
                      animate={{ rotate: [-11, 11, -11] }}
                      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ transformOrigin: '120px 16px' }}
                    >
                      <rect x="34" y="12" width="172" height="7" rx="3.5" fill="#D97706" />
                      {/* Left String & Pan */}
                      <line x1="42" y1="18" x2="24" y2="62" stroke="#94A3B8" strokeWidth="2" />
                      <line x1="42" y1="18" x2="60" y2="62" stroke="#94A3B8" strokeWidth="2" />
                      <path d="M 18 62 Q 42 84 66 62 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
                      <circle cx="35" cy="60" r="6" fill="#F43F5E" />
                      <circle cx="49" cy="60" r="6" fill="#3B82F6" />

                      {/* Right String & Pan */}
                      <line x1="198" y1="18" x2="180" y2="62" stroke="#94A3B8" strokeWidth="2" />
                      <line x1="198" y1="18" x2="216" y2="62" stroke="#94A3B8" strokeWidth="2" />
                      <path d="M 174 62 Q 198 84 222 62 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
                      <circle cx="191" cy="60" r="6" fill="#10B981" />
                      <circle cx="205" cy="60" r="6" fill="#F59E0B" />
                    </motion.g>
                  </svg>
                </div>
              </div>

              <div className="max-w-2xl text-center lg:text-left space-y-6">
                <h2 className="text-3xl sm:text-5xl font-black text-slate-900 leading-tight">
                  {tr('Make Both Sides Equal!', 'दोनों पलड़ों को बराबर करना है!', 'બંને પલ્લાં સરખાં કરવાનાં છે!')}
                </h2>
                <p className="text-2xl sm:text-3xl text-slate-700 leading-snug font-bold">
                  {tr(
                    'Inside each pan are numbered balls. Move balls between the left and right pans until the sum of numbers in both pans becomes the same!',
                    'दोनों पलड़ों में नंबर वाली गेंदें हैं। गेंदों को एक पलड़े से दूसरे पलड़े में डालकर दोनों तरफ़ के नंबरों का जोड़ बराबर करो!',
                    'બંને પલ્લાંમાં નંબરવાળા દડા છે. દડાને એક પલ્લામાંથી બીજા પલ્લામાં મૂકીને બંને બાજુનો સરવાળો સરખો કરો!'
                  )}
                </p>
              </div>
            </div>
          )}

          {/* STAGES 2..5: 2D Taraju Game (a, b, c, d) with Drag-and-Drop Balls & Side Sums */}
          {puzzle && curBoard && (
            <div className="flex-1 w-full flex flex-col items-center justify-center gap-2 pb-4 relative">
              {/* Top Minimal Status Strip */}
              <div className="flex flex-wrap items-center justify-center gap-3" data-no-tap="true">
                <span className="px-3.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-sm font-extrabold">
                  {tr('Making Sums Equal', 'जोड़ बराबर करो', 'સરવાળો સરખો કરો')} {pick(lang, puzzle.label.en, puzzle.label.hi, puzzle.label.gu)}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-500">
                  {tr('Drag balls between pans (or tap 2 balls to swap)', 'गेंदों को खींचकर दूसरे पलड़े में डालें (या टैप करें)', 'દડાને ખેંચીને બીજા પલ્લામાં મૂકો (અથવા ટેપ કરો)')}
                </span>
                {curBoard.moves > 0 && (
                  <button
                    type="button"
                    onClick={resetPuzzle}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    <RotateCcw size={12} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                  </button>
                )}
              </div>

              {/* CENTER STAGE: Left Sum  +  Tall Crisp 2D Taraju + Pans with Numbered Balls  +  Right Sum */}
              <div className="w-full max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-center gap-4 sm:gap-8 px-2" data-no-tap="true">
                {/* LEFT SIDE SUM COUNTER */}
                <div className="shrink-0 w-24 flex flex-col items-center justify-center">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    {tr('Left Sum', 'बायाँ जोड़', 'ડાબો સરવાળો')}
                  </span>
                  <motion.div
                    key={sumL}
                    initial={{ scale: 1.15 }}
                    animate={{ scale: 1 }}
                    className={`text-4xl sm:text-5xl font-black tabular-nums ${
                      won ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {sumL}
                  </motion.div>
                </div>

                {/* CENTER: TALL CRISP 2D TARAJU + HANGING PANS */}
                <div className="relative w-full max-w-[540px] h-[300px] sm:h-[325px] flex items-start justify-center">
                  {/* Tall SVG Stand, Upright Pillar, Top Beam & Chains */}
                  <svg
                    viewBox="0 0 540 315"
                    className="w-full h-full overflow-visible pointer-events-none"
                  >
                    {/* Wide Base Pedestal well below pans */}
                    <path d="M 190 302 L 350 302 L 324 280 L 216 280 Z" fill="#92400E" />
                    <rect x="172" y="300" width="196" height="10" rx="5" fill="#78350F" />

                    {/* Tall Central Upright Stick */}
                    <rect x="261" y="24" width="18" height="260" rx="9" fill="#B45309" />
                    {/* Decorative Brass Finial & Fulcrum Ring */}
                    <circle cx="270" cy="14" r="6" fill="#F59E0B" />
                    <circle cx="270" cy="28" r="15" fill={won ? '#10B981' : '#D97706'} />
                    <circle cx="270" cy="28" r="6.5" fill="#FEF3C7" />

                    {/* Tilting Top Beam */}
                    <g
                      style={{
                        transform: `rotate(${tiltDeg}deg)`,
                        transformOrigin: '270px 28px',
                        transition: 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      }}
                    >
                      <rect x="98" y="21" width="344" height="14" rx="7" fill={won ? '#059669' : '#D97706'} />
                      <circle cx="110" cy="28" r="7.5" fill="#FEF3C7" />
                      <circle cx="430" cy="28" r="7.5" fill="#FEF3C7" />
                    </g>

                    {/* Chains descending neatly from tilted beam tips to the tops of the two pans */}
                    {(() => {
                      const rad = (tiltDeg * Math.PI) / 180;
                      const lx = 270 - 160 * Math.cos(rad);
                      const ly = 28 - 160 * Math.sin(rad);
                      const rx = 270 + 160 * Math.cos(rad);
                      const ry = 28 + 160 * Math.sin(rad);
                      const pyL = 128 - panShiftY * 0.42;
                      const pyR = 128 + panShiftY * 0.42;
                      return (
                        <>
                          <line x1={lx} y1={ly} x2={lx - 66} y2={pyL} stroke="#94A3B8" strokeWidth="3" />
                          <line x1={lx} y1={ly} x2={lx + 66} y2={pyL} stroke="#94A3B8" strokeWidth="3" />
                          <line x1={rx} y1={ry} x2={rx - 66} y2={pyR} stroke="#94A3B8" strokeWidth="3" />
                          <line x1={rx} y1={ry} x2={rx + 66} y2={pyR} stroke="#94A3B8" strokeWidth="3" />
                        </>
                      );
                    })()}
                  </svg>

                  {/* Hanging Interactive Left & Right Pans positioned neatly under the chains */}
                  <div className="absolute left-0 right-0 top-[118px] sm:top-[126px] flex items-start justify-between px-2 sm:px-4 z-10 pointer-events-auto">
                    {/* LEFT PAN */}
                    <motion.div
                      ref={leftPanRef}
                      animate={{ y: -panShiftY * 0.42 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                      onClick={() => {
                        if (selectedBall && selectedBall.side === 'right') {
                          moveOrSwapBall(puzzle.id, 'right', selectedBall.uid, 'left');
                        }
                      }}
                      className={`w-[42%] min-h-[116px] px-2.5 pt-2 pb-3.5 rounded-b-[44px] rounded-t-2xl border-b-[8px] border-x-2 border-t flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 transition ${
                        dragState?.overSide === 'left' && dragState.fromSide === 'right'
                          ? 'bg-emerald-50/95 border-emerald-500 ring-4 ring-emerald-200'
                          : won
                            ? 'bg-emerald-50/90 border-emerald-500 shadow-md'
                            : 'bg-amber-50/95 border-amber-400 shadow-sm'
                      }`}
                    >
                      {curBoard.left.map((ball) => {
                        const isDraggingThis = dragState?.ball.uid === ball.uid;
                        const isSelected = selectedBall?.uid === ball.uid;
                        return (
                          <button
                            key={ball.uid}
                            type="button"
                            onPointerDown={(e) => {
                              e.preventDefault();
                              setDragState({
                                ball,
                                fromSide: 'left',
                                x: e.clientX,
                                y: e.clientY,
                                overSide: null,
                              });
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (selectedBall && selectedBall.side === 'right') {
                                moveOrSwapBall(puzzle.id, 'right', selectedBall.uid, 'left', ball.uid);
                              } else {
                                setSelectedBall(isSelected ? null : { side: 'left', uid: ball.uid });
                              }
                            }}
                            style={{ touchAction: 'none' }}
                            className={`relative w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br ${ball.tint} border-b-4 text-white text-base sm:text-lg font-black tabular-nums shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing transition ${
                              isDraggingThis ? 'opacity-25 scale-90' : 'hover:scale-105'
                            } ${isSelected ? 'ring-4 ring-indigo-500 scale-105' : ''}`}
                          >
                            <span className="pointer-events-none">{ball.val}</span>
                          </button>
                        );
                      })}
                    </motion.div>

                    {/* RIGHT PAN */}
                    <motion.div
                      ref={rightPanRef}
                      animate={{ y: panShiftY * 0.42 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                      onClick={() => {
                        if (selectedBall && selectedBall.side === 'left') {
                          moveOrSwapBall(puzzle.id, 'left', selectedBall.uid, 'right');
                        }
                      }}
                      className={`w-[42%] min-h-[116px] px-2.5 pt-2 pb-3.5 rounded-b-[44px] rounded-t-2xl border-b-[8px] border-x-2 border-t flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 transition ${
                        dragState?.overSide === 'right' && dragState.fromSide === 'left'
                          ? 'bg-emerald-50/95 border-emerald-500 ring-4 ring-emerald-200'
                          : won
                            ? 'bg-emerald-50/90 border-emerald-500 shadow-md'
                            : 'bg-amber-50/95 border-amber-400 shadow-sm'
                      }`}
                    >
                      {curBoard.right.map((ball) => {
                        const isDraggingThis = dragState?.ball.uid === ball.uid;
                        const isSelected = selectedBall?.uid === ball.uid;
                        return (
                          <button
                            key={ball.uid}
                            type="button"
                            onPointerDown={(e) => {
                              e.preventDefault();
                              setDragState({
                                ball,
                                fromSide: 'right',
                                x: e.clientX,
                                y: e.clientY,
                                overSide: null,
                              });
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (selectedBall && selectedBall.side === 'left') {
                                moveOrSwapBall(puzzle.id, 'left', selectedBall.uid, 'right', ball.uid);
                              } else {
                                setSelectedBall(isSelected ? null : { side: 'right', uid: ball.uid });
                              }
                            }}
                            style={{ touchAction: 'none' }}
                            className={`relative w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br ${ball.tint} border-b-4 text-white text-base sm:text-lg font-black tabular-nums shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing transition ${
                              isDraggingThis ? 'opacity-25 scale-90' : 'hover:scale-105'
                            } ${isSelected ? 'ring-4 ring-indigo-500 scale-105' : ''}`}
                          >
                            <span className="pointer-events-none">{ball.val}</span>
                          </button>
                        );
                      })}
                    </motion.div>
                  </div>
                </div>

                {/* RIGHT SIDE SUM COUNTER */}
                <div className="shrink-0 w-24 flex flex-col items-center justify-center">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    {tr('Right Sum', 'दायाँ जोड़', 'જમણો સરવાળો')}
                  </span>
                  <motion.div
                    key={sumR}
                    initial={{ scale: 1.15 }}
                    animate={{ scale: 1 }}
                    className={`text-4xl sm:text-5xl font-black tabular-nums ${
                      won ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {sumR}
                  </motion.div>
                </div>
              </div>

              {/* Minimal You Won Banner + Minimal Next Button */}
              <div className="min-h-[60px] flex items-center justify-center gap-4 pt-2" data-no-tap="true">
                {won ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-4"
                  >
                    <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-100 text-emerald-800 text-lg font-black">
                      <Sparkles size={18} />
                      {tr(`You Won! (${sumL} = ${sumR})`, `तुम जीत गए! (${sumL} = ${sumR})`, `તમે જીતી ગયા! (${sumL} = ${sumR})`)}
                    </span>
                    <button
                      type="button"
                      onClick={next}
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                    </button>
                  </motion.div>
                ) : (
                  <span className="text-sm font-bold text-slate-400">
                    {tr(`Difference: ${Math.abs(sumR - sumL)}`, `अंतर: ${Math.abs(sumR - sumL)}`, `તફાવત: ${Math.abs(sumR - sumL)}`)}
                  </span>
                )}
              </div>

              {/* Floating Drag Ghost following Pointer */}
              {dragState && (
                <div
                  style={{
                    position: 'fixed',
                    left: dragState.x,
                    top: dragState.y,
                    transform: 'translate(-50%, -50%) scale(1.15)',
                    pointerEvents: 'none',
                    zIndex: 9999,
                  }}
                  className={`w-14 h-14 rounded-full bg-gradient-to-br ${dragState.ball.tint} border-b-4 text-white text-xl font-black tabular-nums shadow-2xl flex items-center justify-center`}
                >
                  {dragState.ball.val}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
