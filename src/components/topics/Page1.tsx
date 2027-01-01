import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useAppContext } from '../../context/AppContext';
import { pick, useI18n } from '../../i18n/useI18n';
import { DragGhostPortal } from '../ui/DragGhostPortal';
import {
  BottomActionDock,
  LessonStage,
  LessonTopBar,
  OpenIntroCanvas,
  QuestionHeader,
} from '../ui/LessonStage';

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

const TOTAL_SLIDES = 2 + PUZZLES.length;

const createInitialBoards = () => {
  const init: Record<string, { left: BallItem[]; right: BallItem[]; moves: number }> = {};
  PUZZLES.forEach((p) => {
    init[p.id] = { ...makeInitialBalls(p), moves: 0 };
  });
  return init;
};

export const Page1: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { lang, tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [boards, setBoards] = useState(createInitialBoards);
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

  const rawDiff = sumR - sumL;
  const tiltDeg = Math.max(-14, Math.min(14, rawDiff * 1.4));
  const panShiftY = Math.sin((tiltDeg * Math.PI) / 180) * 145;

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    setSelectedBall(null);
    setDragState(null);
  }, [stage]);

  useEffect(() => {
    if (stage === TOTAL_SLIDES - 1 && won) {
      markCompleted('page-1');
    }
  }, [stage, won, markCompleted]);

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
        const lRect = leftPanRef.current?.getBoundingClientRect();
        const rRect = rightPanRef.current?.getBoundingClientRect();
        if (lRect && rRect) {
          const midX = (lRect.right + rRect.left) / 2;
          const dropHalf: 'left' | 'right' = e.clientX < midX ? 'left' : 'right';
          const panMidY = (lRect.top + lRect.bottom) / 2;
          if (dropHalf !== dragState.fromSide && Math.abs(e.clientY - panMidY) < 130) {
            moveOrSwapBall(puzzle.id, dragState.fromSide, dragState.ball.uid, dropHalf);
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

  const clueText =
    stage === 1
      ? tr(
          'Compare the two totals first, then swap a smaller number with a larger one.',
          'पहले दोनों जोड़ की तुलना करें, फिर छोटी और बड़ी संख्या बदलें।',
          'પહેલાં બંને સરવાળા સરખાવો, પછી નાની અને મોટી સંખ્યા બદલો.'
        )
      : puzzle
        ? pick(lang, puzzle.clue.en, puzzle.clue.hi, puzzle.clue.gu)
        : '';

  const answerText =
    stage === 1
      ? tr('Both pans must have the exact same total.', 'दोनों पलड़ों का कुल जोड़ बराबर होना चाहिए।', 'બંને પલ્લાંનો સરવાળો સરખો થવો જોઈએ.')
      : puzzle
        ? pick(lang, puzzle.answer.en, puzzle.answer.hi, puzzle.answer.gu)
        : '';

  const next = () => {
    if (stage < TOTAL_SLIDES - 1) {
      goToStage(stage + 1);
    } else {
      markCompleted('page-1');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) {
      goToStage(stage - 1);
    } else {
      prevTopic();
    }
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    setSelectedBall(null);
    setDragState(null);
    if (stage === 0) {
      setBoards(createInitialBoards());
      setVisitedSlides([1]);
    } else if (puzzle) {
      const init = makeInitialBalls(puzzle);
      setBoards((prev) => ({ ...prev, [puzzle.id]: { ...init, moves: 0 } }));
    }
  };

  const subtitle = puzzle
    ? `${tr('Puzzle', 'पहेली', 'કોયડો')} ${pick(lang, puzzle.label.en, puzzle.label.hi, puzzle.label.gu)} · Book p. 42`
    : 'Book p. 42';

  const feedbackText =
    stage === 0
      ? tr('Tap Start Game to learn how the balance scale works.', 'तराज़ू का खेल शुरू करने के लिए Start Game दबाएँ।', 'ત્રાજવાની રમત શરૂ કરવા Start Game દબાવો.')
      : stage === 1
        ? tr('Ready to balance pairs of numbers? Continue to Puzzle (a).', 'संख्याएँ बराबर करने के लिए तैयार? पहेली (a) पर जाएँ।', 'સંખ્યાઓ સરખી કરવા તૈયાર છો? કોયડા (a) પર જાઓ.')
        : won
          ? tr(`Balanced! Both sums equal ${sumL} in ${curBoard?.moves ?? 0} moves.`, `बराबर हो गया! दोनों जोड़ ${sumL} हैं।`, `સરખું થઈ ગયું! બંને સરવાળા ${sumL} છે.`)
          : tr(`Left: ${sumL} · Right: ${sumR} · Gap: ${Math.abs(sumR - sumL)} — Drag or tap two balls to swap.`, `बायाँ: ${sumL} · दायाँ: ${sumR} · अंतर: ${Math.abs(sumR - sumL)} — बदलने के लिए गेंद खींचें या टैप करें।`, `ડાબું: ${sumL} · જમણું: ${sumR} · તફાવત: ${Math.abs(sumR - sumL)} — દડા ખેંચો કે ટેપ કરો.`);

  const actionLabel =
    stage === 0
      ? tr('Start Game', 'खेल शुरू करें', 'રમત શરૂ કરો')
      : stage === TOTAL_SLIDES - 1
        ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
        : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel="Chapter 4"
        partLabel="Making Sums Equal"
        subtitle={subtitle}
        totalSlides={TOTAL_SLIDES}
        currentSlide={stage + 1}
        visitedSlides={visitedSlides}
        onSelectSlide={(n) => goToStage(n - 1)}
        showClue={showClue}
        onToggleClue={() => setShowClue((c) => !c)}
        showAnswer={showAnswer}
        onToggleAnswer={() => setShowAnswer((a) => !a)}
        onReset={handleReset}
        clueText={clueText}
        answerText={answerText}
      />

      {stage === 0 && (
        <OpenIntroCanvas
          mood="wave"
          headline={tr(
            'Would you like to play an interesting game?',
            'क्या तुम एक मज़ेदार खेल खेलना चाहोगे?',
            'શું તું એક રસપ્રદ રમત રમવા માંગે છે?'
          )}
          body={tr(
            'Look carefully at the two groups of numbers and their sums. Interchange pairs of numbers between the two groups to make their sums equal using the least number of moves!',
            'दोनों समूहों की संख्याओं और उनके जोड़ को ध्यान से देखो। कम से कम चालों में दोनों समूहों के जोड़ बराबर करने के लिए संख्याओं की अदला-बदली करो!',
            'બંને જૂથોની સંખ્યાઓ અને તેમના સરવાળાને ધ્યાનથી જુઓ. ઓછામાં ઓછી ચાલમાં બંને જૂથોનો સરવાળો સરખો કરવા સંખ્યાઓની અદલાબદલી કરો!'
          )}
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tr(
              'Make Both Sides Equal: Move or interchange numbered balls between the left and right pans until both sums match.',
              'दोनों पलड़ों को बराबर करो: बाएँ और दाएँ पलड़े के बीच नंबर वाली गेंदें बदलकर दोनों तरफ़ का जोड़ बराबर करें।',
              'બંને પલ્લાં સરખાં કરો: ડાબા અને જમણા પલ્લા વચ્ચે નંબરવાળા દડા બદલીને બંને બાજુનો સરવાળો સરખો કરો.'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-16 px-4">
            <div className="w-[300px] h-[170px] shrink-0">
              <svg viewBox="0 0 240 135" className="w-full h-full overflow-visible">
                <rect x="74" y="114" width="92" height="8" rx="4" fill="#78350F" />
                <path d="M 88 114 L 152 114 L 140 102 L 100 102 Z" fill="#92400E" />
                <rect x="115" y="16" width="10" height="88" rx="5" fill="#B45309" />
                <circle cx="120" cy="16" r="7" fill="#D97706" />
                <motion.g
                  animate={{ rotate: [-10, 10, -10] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '120px 16px' }}
                >
                  <rect x="34" y="12" width="172" height="7" rx="3.5" fill="#D97706" />
                  <line x1="42" y1="18" x2="24" y2="62" stroke="#94A3B8" strokeWidth="2" />
                  <line x1="42" y1="18" x2="60" y2="62" stroke="#94A3B8" strokeWidth="2" />
                  <path d="M 18 62 Q 42 84 66 62 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
                  <circle cx="35" cy="60" r="6" fill="#F43F5E" />
                  <circle cx="49" cy="60" r="6" fill="#3B82F6" />

                  <line x1="198" y1="18" x2="180" y2="62" stroke="#94A3B8" strokeWidth="2" />
                  <line x1="198" y1="18" x2="216" y2="62" stroke="#94A3B8" strokeWidth="2" />
                  <path d="M 174 62 Q 198 84 222 62 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
                  <circle cx="191" cy="60" r="6" fill="#10B981" />
                  <circle cx="205" cy="60" r="6" fill="#F59E0B" />
                </motion.g>
              </svg>
            </div>

            <div className="max-w-lg space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white/85 p-5 space-y-2.5">
                <div className="text-xl font-semibold text-slate-900">
                  {tr('How to play', 'कैसे खेलें', 'કેવી રીતે રમવું')}
                </div>
                <p className="text-[17px] text-slate-600 leading-relaxed">
                  {tr(
                    'Drag any numbered ball to the opposite pan, or tap one ball on the left and one on the right to interchange them.',
                    'किसी भी गेंद को दूसरे पलड़े में खींचें, या बाएँ और दाएँ से एक-एक गेंद टैप करके बदलें।',
                    'કોઈ પણ દડાને બીજા પલ્લામાં ખેંચો, અથવા ડાબે અને જમણેથી એક-એક દડો ટેપ કરીને બદલો.'
                  )}
                </p>
              </div>
              <div className="rounded-2xl border border-blue-200 bg-blue-50/80 px-5 py-4 text-[17px] font-medium text-blue-950 leading-relaxed">
                {tr(
                  'Tip: Find the difference between the two sums, then swap two numbers that are half that difference apart!',
                  'सुझाव: दोनों जोड़ का अंतर निकालें और उसके आधे अंतर वाली दो संख्याएँ बदलें!',
                  'ટિપ: બંને સરવાળાનો તફાવત શોધો અને તેના અડધા તફાવતવાળી બે સંખ્યાઓ બદલો!'
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {puzzle && curBoard && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tr(
              `(${puzzle.id}) Interchange pairs of numbers between the two groups to make their sums equal. Try to do this using the least number of moves.`,
              `(${puzzle.id}) कम से कम चालों में दोनों समूहों के जोड़ बराबर करने के लिए संख्याओं की अदला-बदली करें।`,
              `(${puzzle.id}) ઓછામાં ઓછી ચાલમાં બંને જૂથોના સરવાળા સરખા કરવા સંખ્યાઓની અદલાબદલી કરો.`
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10 px-4">
            {/* LEFT SUM */}
            <div className="shrink-0 w-36 flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white/80 py-4 px-3">
              <span className="text-base font-semibold text-slate-600">
                {tr('Left Sum', 'बायाँ जोड़', 'ડાબો સરવાળો')}
              </span>
              <div
                className={`text-5xl font-bold tabular-nums mt-1 ${
                  won ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {sumL}
              </div>
            </div>

            {/* 2D TARAJU + PANS */}
            <div className="relative w-[560px] h-[340px] flex items-start justify-center shrink-0">
              <svg viewBox="0 0 540 315" className="w-full h-full overflow-visible pointer-events-none">
                <path d="M 190 302 L 350 302 L 324 280 L 216 280 Z" fill="#92400E" />
                <rect x="172" y="300" width="196" height="10" rx="5" fill="#78350F" />
                <rect x="261" y="24" width="18" height="260" rx="9" fill="#B45309" />
                <circle cx="270" cy="14" r="6" fill="#F59E0B" />
                <circle cx="270" cy="28" r="15" fill={won ? '#10B981' : '#D97706'} />
                <circle cx="270" cy="28" r="6.5" fill="#FEF3C7" />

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

              <div className="absolute left-0 right-0 top-[130px] flex items-start justify-between px-4 z-10 pointer-events-auto">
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
                  className={`w-[42%] min-h-[118px] px-2.5 pt-2.5 pb-3.5 rounded-b-[44px] rounded-t-2xl border-b-[8px] border-x-2 border-t flex flex-wrap items-center justify-center gap-2 transition-colors ${
                    dragState?.overSide === 'left' && dragState.fromSide === 'right'
                      ? 'bg-emerald-50/95 border-emerald-500 ring-4 ring-emerald-200'
                      : won
                        ? 'bg-emerald-50/90 border-emerald-500 shadow-sm'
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
                        className={`relative w-12 h-12 rounded-full bg-gradient-to-br ${ball.tint} border-b-4 text-white text-lg font-bold tabular-nums shadow-sm flex items-center justify-center cursor-grab active:cursor-grabbing transition-opacity ${
                          isDraggingThis ? 'opacity-25' : 'hover:opacity-95'
                        } ${isSelected ? 'ring-4 ring-blue-500' : ''}`}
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
                  className={`w-[42%] min-h-[118px] px-2.5 pt-2.5 pb-3.5 rounded-b-[44px] rounded-t-2xl border-b-[8px] border-x-2 border-t flex flex-wrap items-center justify-center gap-2 transition-colors ${
                    dragState?.overSide === 'right' && dragState.fromSide === 'left'
                      ? 'bg-emerald-50/95 border-emerald-500 ring-4 ring-emerald-200'
                      : won
                        ? 'bg-emerald-50/90 border-emerald-500 shadow-sm'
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
                        className={`relative w-12 h-12 rounded-full bg-gradient-to-br ${ball.tint} border-b-4 text-white text-lg font-bold tabular-nums shadow-sm flex items-center justify-center cursor-grab active:cursor-grabbing transition-opacity ${
                          isDraggingThis ? 'opacity-25' : 'hover:opacity-95'
                        } ${isSelected ? 'ring-4 ring-blue-500' : ''}`}
                      >
                        <span className="pointer-events-none">{ball.val}</span>
                      </button>
                    );
                  })}
                </motion.div>
              </div>
            </div>

            {/* RIGHT SUM */}
            <div className="shrink-0 w-36 flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white/80 py-4 px-3">
              <span className="text-base font-semibold text-slate-600">
                {tr('Right Sum', 'दायाँ जोड़', 'જમણો સરવાળો')}
              </span>
              <div
                className={`text-5xl font-bold tabular-nums mt-1 ${
                  won ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {sumR}
              </div>
            </div>
          </div>

          {dragState && (
            <DragGhostPortal>
              <div
                style={{
                  position: 'fixed',
                  left: dragState.x,
                  top: dragState.y,
                  transform: 'translate(-50%, -50%)',
                  pointerEvents: 'none',
                  zIndex: 9999,
                }}
                className={`w-14 h-14 rounded-full bg-gradient-to-br ${dragState.ball.tint} border-b-4 text-white text-xl font-bold tabular-nums shadow-xl flex items-center justify-center`}
              >
                {dragState.ball.val}
              </div>
            </DragGhostPortal>
          )}
        </div>
      )}

      <BottomActionDock
        showMiniMascot={stage > 0}
        mascotMood={won ? 'dance' : stage === 1 ? 'happy' : 'curious'}
        status={won ? 'success' : 'info'}
        feedbackText={feedbackText}
        onPrevious={stage > 0 ? back : undefined}
        actionLabel={actionLabel}
        onAction={next}
      />
    </LessonStage>
  );
};
