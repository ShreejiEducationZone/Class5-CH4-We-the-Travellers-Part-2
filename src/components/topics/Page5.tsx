import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Delete, RotateCcw, Sparkles, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { useI18n } from '../../i18n/useI18n';
import { Mascot3D } from '../mascot/Mascot3D';
import { StageTopBar } from '../ui/TravelVisuals';

const FADE = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: 0.25, ease: 'easeOut' as const },
};

interface ConsecutiveTask {
  id: string;
  tag: string;
  isExtra?: boolean;
  nums: number[];
  ans: number;
  shortcutFormula: string;
  shortcutKind: '3-mid' | '4-pair' | '5-mid' | '6-pair';
  pairVal?: number;
}

const SOLVE_TASKS: ConsecutiveTask[] = [
  {
    id: 'a',
    tag: '(a)',
    nums: [67, 68, 69],
    ans: 204,
    shortcutFormula: '67 + 69 = 136 → 136 + 68 (or 3 × 68)',
    shortcutKind: '3-mid',
  },
  {
    id: 'b',
    tag: '(b)',
    nums: [24, 25, 26, 27],
    ans: 102,
    shortcutFormula: '24 + 27 = 51 & 25 + 26 = 51 → 2 × 51',
    shortcutKind: '4-pair',
    pairVal: 51,
  },
  {
    id: 'c',
    tag: '(c)',
    nums: [48, 49, 50, 51, 52],
    ans: 250,
    shortcutFormula: '48 + 52 = 100, 49 + 51 = 100, + 50 (or 5 × 50)',
    shortcutKind: '5-mid',
  },
  {
    id: 'd',
    tag: '(d)',
    nums: [237, 238, 239, 240, 241, 242],
    ans: 1437,
    shortcutFormula: '237 + 242 = 479 (3 equal pairs!) → 3 × 479',
    shortcutKind: '6-pair',
    pairVal: 479,
  },
  {
    id: 'e',
    tag: '(e)',
    isExtra: true,
    nums: [31, 32, 33],
    ans: 96,
    shortcutFormula: '31 + 33 = 64 → 3 × 32',
    shortcutKind: '3-mid',
  },
  {
    id: 'f',
    tag: '(f)',
    isExtra: true,
    nums: [14, 15, 16, 17],
    ans: 62,
    shortcutFormula: '14 + 17 = 31 & 15 + 16 = 31 → 2 × 31',
    shortcutKind: '4-pair',
    pairVal: 31,
  },
];

/** Chunky Playful Cartoon Calculator (+, -, ×, =) for Checking Patterns */
const CartoonCalculator: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [firstOp, setFirstOp] = useState<number | null>(null);
  const [pendingOp, setPendingOp] = useState<'+' | '−' | '×' | null>(null);
  const [freshInput, setFreshInput] = useState(true);

  const pressDigit = (d: string) => {
    if (freshInput || display === '0') {
      setDisplay(d);
      setFreshInput(false);
    } else if (display.length < 7) {
      setDisplay(display + d);
    }
  };

  const applyOp = (a: number, b: number, op: '+' | '−' | '×') =>
    op === '+' ? a + b : op === '−' ? a - b : a * b;

  const pressOp = (op: '+' | '−' | '×') => {
    const cur = Number(display) || 0;
    if (firstOp !== null && pendingOp && !freshInput) {
      const res = applyOp(firstOp, cur, pendingOp);
      setDisplay(String(res));
      setFirstOp(res);
    } else {
      setFirstOp(cur);
    }
    setPendingOp(op);
    setFreshInput(true);
  };

  const pressEq = () => {
    if (firstOp === null || !pendingOp) return;
    const cur = Number(display) || 0;
    const res = applyOp(firstOp, cur, pendingOp);
    setDisplay(String(res));
    setFirstOp(null);
    setPendingOp(null);
    setFreshInput(true);
  };

  const clear = () => {
    setDisplay('0');
    setFirstOp(null);
    setPendingOp(null);
    setFreshInput(true);
  };

  return (
    <div data-no-tap="true" className="relative flex flex-col items-center select-none shrink-0 pt-3">
      <div className="flex items-center justify-between w-40 -mb-2.5 z-0 pointer-events-none">
        <div className="w-9 h-7 rounded-t-full bg-amber-300 border-4 border-amber-600 rotate-[-14deg]" />
        <div className="w-9 h-7 rounded-t-full bg-amber-300 border-4 border-amber-600 rotate-[14deg]" />
      </div>

      <div className="relative z-10 w-[250px] p-4 rounded-[34px] bg-[#FFE680] border-4 border-amber-600 border-b-[10px] shadow-xl">
        <div className="flex items-center justify-between px-2 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-800 inline-block relative">
                <span className="w-1 h-1 rounded-full bg-white absolute top-0.5 left-0.5" />
              </span>
              <span className="w-2.5 h-1.5 border-b-2 border-slate-800 rounded-full inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-800 inline-block relative">
                <span className="w-1 h-1 rounded-full bg-white absolute top-0.5 left-0.5" />
              </span>
            </div>
            <span className="text-[11px] font-black text-amber-900">
              {firstOp !== null && pendingOp ? `${firstOp} ${pendingOp}` : 'Calc'}
            </span>
          </div>
          <button
            type="button"
            onClick={clear}
            className="px-2.5 py-0.5 rounded-full bg-rose-500 hover:bg-rose-600 border-b-2 border-rose-700 text-white text-[11px] font-black cursor-pointer active:translate-y-0.5"
          >
            AC
          </button>
        </div>

        <div className="w-full px-3.5 py-2 rounded-2xl bg-[#E8F8E5] border-[3px] border-amber-700/70 text-right font-mono text-2xl font-black text-slate-900 tabular-nums mb-3 shadow-inner overflow-hidden">
          {display}
        </div>

        <div className="grid grid-cols-4 gap-2 text-lg font-black">
          {['7', '8', '9'].map((d) => (
            <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-2xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer active:translate-y-0.5 transition">
              {d}
            </button>
          ))}
          <button type="button" onClick={() => pressOp('×')} className={`h-9 rounded-2xl border-2 border-b-4 text-xl font-black cursor-pointer active:translate-y-0.5 transition ${pendingOp === '×' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-violet-500 hover:bg-violet-600 border-violet-700 text-white'}`}>
            ×
          </button>

          {['4', '5', '6'].map((d) => (
            <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-2xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer active:translate-y-0.5 transition">
              {d}
            </button>
          ))}
          <button type="button" onClick={() => pressOp('+')} className={`h-9 rounded-2xl border-2 border-b-4 text-xl font-black cursor-pointer active:translate-y-0.5 transition ${pendingOp === '+' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-sky-400 hover:bg-sky-500 border-sky-600 text-white'}`}>
            +
          </button>

          {['1', '2', '3'].map((d) => (
            <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-2xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer active:translate-y-0.5 transition">
              {d}
            </button>
          ))}
          <button type="button" onClick={() => pressOp('−')} className={`h-9 rounded-2xl border-2 border-b-4 text-xl font-black cursor-pointer active:translate-y-0.5 transition ${pendingOp === '−' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-rose-400 hover:bg-rose-500 border-rose-600 text-white'}`}>
            −
          </button>

          <button type="button" onClick={() => pressDigit('0')} className="col-span-2 h-9 rounded-2xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer active:translate-y-0.5 transition">
            0
          </button>
          <button type="button" onClick={() => setDisplay((d) => (d.length > 1 ? d.slice(0, -1) : '0'))} className="h-9 rounded-2xl bg-orange-200 hover:bg-orange-300 border-2 border-orange-400 border-b-4 text-orange-950 flex items-center justify-center cursor-pointer active:translate-y-0.5 transition" aria-label="Backspace">
            <Delete size={15} />
          </button>
          <button type="button" onClick={pressEq} className="h-9 rounded-2xl bg-emerald-400 hover:bg-emerald-500 border-2 border-emerald-600 border-b-4 text-emerald-950 text-xl font-black cursor-pointer active:translate-y-0.5 transition">
            =
          </button>
        </div>
      </div>
    </div>
  );
};

/** Exact NCERT Curved Red Arrow Buddy-Pair Diagram (PDF p.46 style!) */
const RainbowArcDiagram: React.FC<{
  nums: number[];
  sum?: number | string;
  showBottomOuter?: boolean;
  showTopInner?: boolean;
  compact?: boolean;
}> = ({ nums, sum, showBottomOuter = true, showTopInner = true, compact = false }) => {
  const n = nums.length;
  const W = 600;
  const xOf = (idx: number) => ((idx + 0.5) / n) * W;

  const pairs: Array<{ i: number; j: number; val: number; pos: 'top' | 'bottom'; depth: number }> = [];
  for (let i = 0; i < Math.floor(n / 2); i++) {
    const j = n - 1 - i;
    if (i === 0) pairs.push({ i, j, val: nums[i] + nums[j], pos: 'bottom', depth: n >= 6 ? 52 : 42 });
    else if (i === 1) pairs.push({ i, j, val: nums[i] + nums[j], pos: 'top', depth: 42 });
    else pairs.push({ i, j, val: nums[i] + nums[j], pos: 'bottom', depth: 24 });
  }

  const hasMid = n % 2 === 1;
  const midIdx = Math.floor(n / 2);
  const topPairs = pairs.filter((p) => p.pos === 'top');
  const botPairs = pairs.filter((p) => p.pos === 'bottom');
  const gridColsCls =
    n === 3 ? 'grid-cols-3' : n === 4 ? 'grid-cols-4' : n === 5 ? 'grid-cols-5' : 'grid-cols-6';

  return (
    <div className={`w-full ${compact ? 'max-w-[540px]' : 'max-w-[500px]'} flex flex-col items-center select-none`}>
      {/* TOP CURVED RED ARROWS (for 4, 5, 6 numbers) */}
      {topPairs.length > 0 && (
        <div className="w-full h-12 sm:h-14 relative">
          {showTopInner && (
            <svg viewBox="0 0 600 56" className="w-full h-full overflow-visible">
              <defs>
                <marker id={`arrowTop-${n}`} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                  <path d="M 0 0 L 7 3.5 L 0 7 z" fill="#E11D48" />
                </marker>
              </defs>
              {topPairs.map((p) => {
                const x1 = xOf(p.i);
                const x2 = xOf(p.j);
                const xm = (x1 + x2) / 2;
                const yCtrl = 52 - p.depth * 1.1;
                const yBadge = (52 + yCtrl) / 2 - 2;
                return (
                  <g key={`top-${p.i}`}>
                    <motion.path
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 0.45 }}
                      d={`M ${x1},52 Q ${xm},${yCtrl} ${x2},52`}
                      fill="none"
                      stroke="#E11D48"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      markerEnd={`url(#arrowTop-${n})`}
                    />
                    <rect x={xm - 28} y={yBadge - 13} width="56" height="24" rx="12" fill="#FFF1F2" stroke="#FB7185" strokeWidth="2" />
                    <text x={xm} y={yBadge + 4} textAnchor="middle" fill="#BE123C" fontSize="16" fontWeight="900">
                      {p.val}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      )}

      {/* NUMBER BOXES ROW */}
      <div className="w-full flex items-center gap-2">
        <div className={`flex-1 grid ${gridColsCls} gap-1.5 sm:gap-2 p-2 rounded-2xl bg-white border-2 border-slate-700 shadow-sm`}>
          {nums.map((num, idx) => {
            const isMid = hasMid && idx === midIdx;
            const isOuter = idx === 0 || idx === n - 1;
            const boxBg =
              showTopInner && isMid
                ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                : showBottomOuter && isOuter
                  ? 'bg-rose-50 border-rose-400 text-rose-800'
                  : showTopInner
                    ? 'bg-amber-50 border-amber-400 text-amber-900'
                    : 'bg-slate-50 border-slate-200 text-slate-900';
            return (
              <div key={`${num}-${idx}`} className="flex items-center justify-center relative">
                <div className={`w-full py-1.5 sm:py-2 rounded-xl border-2 text-center font-black tabular-nums ${compact ? 'text-base sm:text-xl' : 'text-lg sm:text-2xl'} ${boxBg}`}>
                  {num}
                </div>
                {idx < n - 1 && (
                  <span className="absolute -right-2 text-xs sm:text-sm font-black text-slate-400 z-10 pointer-events-none">+</span>
                )}
              </div>
            );
          })}
        </div>
        {sum !== undefined && (
          <div className="shrink-0 flex items-center gap-1.5 text-xl sm:text-2xl font-black text-slate-800 tabular-nums">
            <span>=</span>
            <span className="px-3 py-2 rounded-xl bg-indigo-100 border-2 border-indigo-400 text-indigo-900 min-w-[50px] text-center">
              {sum}
            </span>
          </div>
        )}
      </div>

      {/* BOTTOM CURVED RED ARROWS */}
      <div className={`w-full relative ${n >= 6 ? 'h-16 sm:h-18' : 'h-12 sm:h-14'}`}>
        {showBottomOuter && (
          <svg viewBox="0 0 600 62" className="w-full h-full overflow-visible">
            <defs>
              <marker id={`arrowBot-${n}`} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                <path d="M 0 0 L 7 3.5 L 0 7 z" fill="#E11D48" />
              </marker>
            </defs>
            {botPairs.map((p) => {
              const x1 = xOf(p.i);
              const x2 = xOf(p.j);
              const xm = (x1 + x2) / 2;
              const yCtrl = 6 + p.depth * 1.1;
              const yBadge = (6 + yCtrl) / 2 + 2;
              return (
                <g key={`bot-${p.i}`}>
                  <motion.path
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.45 }}
                    d={`M ${x1},6 Q ${xm},${yCtrl} ${x2},6`}
                    fill="none"
                    stroke="#E11D48"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    markerEnd={`url(#arrowBot-${n})`}
                  />
                  <rect x={xm - 28} y={yBadge - 12} width="56" height="24" rx="12" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
                  <text x={xm} y={yBadge + 5} textAnchor="middle" fill="#92400E" fontSize="16" fontWeight="900">
                    {p.val}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
};

// Stages:
// 0: Mascot Hook ("Let's Learn: Sums of Consecutive Numbers")
// 1: Concept Intro (What are Consecutive Numbers? Stepping Stones +1 jumps)
// 2: The 3 NCERT Green Boxes + Q1 (Odd/Even), Q2 (+2/+3/+4 Jumps), Q3 Interactive Prediction (5 & 6 consecutive)
// 3: Rainbow Arcs Shortcut Trick (3, 4, 5 consecutive numbers matching Book p.46!)
// 4: Solve Without Adding Directly (a..d + Bonus e,f) with Multi-Digit Answer Box + 0..9 Tray + Check + Reset + Cartoon Calculator
const TOTAL_STEPS = 5;

export const Page5: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 1: 0 = definition, 1 = reveal +1 hops across book examples
  const [introStep, setIntroStep] = useState(0);

  // Stage 2: 0 = 3 green boxes, 1 = Odd/Even Q1 badges, 2 = +2/+3/+4 jump arrows & Q3 mini quiz
  const [boxStep, setBoxStep] = useState(0);
  const [q3Ans5, setQ3Ans5] = useState<number | null>(null);
  const [q3Ans6, setQ3Ans6] = useState<number | null>(null);
  const [q3Checked, setQ3Checked] = useState(false);

  // Stage 3: Buddy Pairs step-by-step ('3' | '4' | '5') + tap-by-tap step 0..2
  const [arcGroup, setArcGroup] = useState<'3' | '4' | '5'>('3');
  const [arcStep, setArcStep] = useState(1);

  // Stage 4: Practice (a..f) Interactive Multi-Digit Answer Box + Buddy Pairs Helper (ON by default!)
  const [solveIdx, setSolveIdx] = useState(0);
  const [digitsMap, setDigitsMap] = useState<Record<string, number[]>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [showArcHintMap, setShowArcHintMap] = useState<Record<string, boolean>>({});

  // Bulletproof Ref-backed Drag & Drop (0..9 Tray <-> Multi-Digit Answer Box)
  interface DigitDrag {
    val: number;
    origin: 'tray' | 'ans';
    originIdx?: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    hover: boolean;
  }
  const [dragDigit, setDragDigit] = useState<DigitDrag | null>(null);
  const dragRef = useRef<DigitDrag | null>(null);
  const suppressTapUntilRef = useRef<number>(0);
  const ansBoxRef = useRef<HTMLDivElement | null>(null);

  const curTask = SOLVE_TASKS[solveIdx];
  const curDigits = digitsMap[curTask.id] ?? [];
  const isCurChecked = Boolean(checkedMap[curTask.id]);
  const typedNum = curDigits.length > 0 ? Number(curDigits.join('')) : null;
  const isCurRight = isCurChecked && typedNum === curTask.ans;
  const showHintArc = showArcHintMap[curTask.id] ?? true;
  const allCoreSolved = SOLVE_TASKS.slice(0, 4).every((t) => {
    const arr = digitsMap[t.id] ?? [];
    return checkedMap[t.id] && arr.length > 0 && Number(arr.join('')) === t.ans;
  });

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    dragRef.current = null;
    setDragDigit(null);
  }, [stage, solveIdx]);

  useEffect(() => {
    stopTimer();
    if (stage <= 1) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 2) {
      setMascot(
        boxStep === 2 && q3Checked && q3Ans5 === 5 && q3Ans6 === 6 ? 'dance' : 'curious',
        boxStep === 0
          ? tr('Look closely at the 3 green boxes! Tap to check Odd & Even sums.', 'तीनों हरे डिब्बों को ध्यान से देखो! सम और विषम (Even/Odd) देखने के लिए टैप करें।', 'ત્રણેય લીલા ખાના ધ્યાનથી જુઓ! એકી-બેકી જોવા ટેપ કરો.')
          : boxStep === 1
            ? tr('Notice each row jumps by +2, +3, +4! Tap again to test 5 & 6 numbers!', 'हर पंक्ति +2, +3, +4 से बढ़ रही है! 5 और 6 संख्याओं की जाँच के लिए फिर टैप करें!', 'દરેક લાઇન +2, +3, +4 થી વધે છે! 5 અને 6 સંખ્યાઓ માટે ફરી ટેપ કરો!')
            : tr('Pick the jump for 5 and 6 consecutive numbers, then tap Check!', '5 और 6 लगातार संख्याओं के बीच का अंतर चुनें और Check दबाएँ!', '5 અને 6 ક્રમિક સંખ્યાઓનો તફાવત પસંદ કરી Check દબાવો!')
      );
    } else if (stage === 3) {
      setMascot(
        arcStep === 2 ? 'dance' : 'curious',
        arcStep === 0
          ? tr('Look at the numbers! Tap anywhere to draw the red buddy arrow.', 'इन संख्याओं को देखो! लाल तीर से दोस्ती बनाने के लिए टैप करें।', 'આ સંખ્યાઓ જુઓ! લાલ તીરથી જોડી બનાવવા ટેપ કરો.')
          : arcStep === 1
            ? tr('See how the red arrow joins friends! Tap once more to see the easy shortcut!', 'देखो लाल तीर किन संख्याओं को जोड़ता है! आसान जादू देखने के लिए फिर टैप करें!', 'જુઓ લાલ તીર કેવી રીતે જોડી બનાવે છે! સરળ જાદુ જોવા ફરી ટેપ કરો!')
            : tr('Super easy! Use the Yellow Calculator anytime — tap to try the next group!', 'बहुत आसान! आगे वाला पैटर्न देखने के लिए टैप करें!', 'ખૂબ સરળ! આગળની પેટર્ન જોવા ટેપ કરો!')
      );
    } else if (stage === 4) {
      if (isCurChecked) {
        setMascot(
          isCurRight ? 'dance' : 'thinking',
          isCurRight
            ? tr(`Awesome! ${curTask.nums[0]} + … + ${curTask.nums[curTask.nums.length - 1]} = ${curTask.ans}!`, `शानदार! जोड़ बिल्कुल सही = ${curTask.ans}!`, `અદ્ભુત! સરવાળો બિલકુલ સાચો = ${curTask.ans}!`)
            : tr('Check with the Rainbow Hint or Calculator, tap a wrong digit out, or click Reset!', 'रेनबो हिंट या कैलकुलेटर से जाँचें, गलत अंक हटाएँ या Reset दबाएँ!', 'રેઈનબો હિન્ટ કે કેલ્ક્યુલેટરથી તપાસો અથવા Reset દબાવો!')
        );
      } else {
        setMascot(
          'curious',
          tr('Use Rainbow Pairs + Calculator — then drag/tap digits into the Answer Box!', 'रेनबो जोड़ियों और कैलकुलेटर से हल करें और अंक उत्तर बॉक्स में रखें!', 'રેઈનબો જોડી અને કેલ્ક્યુલેટર વાપરી જવાબના ખાનામાં અંક મૂકો!')
        );
      }
    }
  }, [stage, boxStep, q3Checked, q3Ans5, q3Ans6, isCurChecked, isCurRight, curTask, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === 4 && (isCurRight || allCoreSolved)) {
      markCompleted('page-5');
    }
  }, [stage, isCurRight, allCoreSolved, markCompleted]);

  const appendDigit = (taskId: string, d: number) => {
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setDigitsMap((prev) => {
      const cur = prev[taskId] ?? [];
      if (cur.length >= 5) return prev;
      return { ...prev, [taskId]: [...cur, d] };
    });
  };

  const removeDigitAt = (taskId: string, idx: number) => {
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setDigitsMap((prev) => {
      const cur = prev[taskId] ?? [];
      return { ...prev, [taskId]: cur.filter((_, i) => i !== idx) };
    });
  };

  const resetCurrentTask = (taskId: string) => {
    suppressTapUntilRef.current = Date.now() + 300;
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setDigitsMap((p) => ({ ...p, [taskId]: [] }));
  };

  const handlerRef = useRef({ taskId: curTask.id, appendDigit, removeDigitAt });
  handlerRef.current = { taskId: curTask.id, appendDigit, removeDigitAt };

  const startDigitDrag = (val: number, origin: 'tray' | 'ans', e: React.PointerEvent, originIdx?: number) => {
    e.preventDefault();
    e.stopPropagation();
    suppressTapUntilRef.current = Date.now() + 700;
    const p: DigitDrag = {
      val,
      origin,
      originIdx,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      hover: false,
    };
    dragRef.current = p;
    setDragDigit(p);
  };

  const isDragging = Boolean(dragDigit);

  useEffect(() => {
    if (!isDragging) return;

    const isHoverAns = (cx: number, cy: number) => {
      const r = ansBoxRef.current?.getBoundingClientRect();
      if (!r) return false;
      const pad = 10;
      return cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad;
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      suppressTapUntilRef.current = Date.now() + 500;
      const nextP: DigitDrag = {
        ...dragRef.current,
        x: e.clientX,
        y: e.clientY,
        hover: isHoverAns(e.clientX, e.clientY),
      };
      dragRef.current = nextP;
      setDragDigit(nextP);
    };

    const onUp = (e: PointerEvent) => {
      suppressTapUntilRef.current = Date.now() + 500;
      const d = dragRef.current;
      dragRef.current = null;
      setDragDigit(null);
      if (!d) return;

      const { taskId, appendDigit: addD, removeDigitAt: rmD } = handlerRef.current;
      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      const hit = isHoverAns(e.clientX, e.clientY);

      if (dist < 7) {
        if (d.origin === 'tray') addD(taskId, d.val);
        else if (d.originIdx !== undefined) rmD(taskId, d.originIdx);
      } else {
        if (hit && d.origin === 'tray') {
          addD(taskId, d.val);
        } else if (!hit && d.origin === 'ans' && d.originIdx !== undefined) {
          rmD(taskId, d.originIdx);
        }
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [isDragging]);

  const clueText =
    stage === 2
      ? tr('Each consecutive row adds +1 to every number: 2 numbers → +2, 3 numbers → +3, 4 numbers → +4!', 'हर अगली पंक्ति में हर संख्या 1 बढ़ती है: 2 संख्या → +2, 3 संख्या → +3, 4 संख्या → +4!', 'દરેક નવી લાઇનમાં બધી સંખ્યા 1 વધે: 2 સંખ્યા → +2, 3 → +3, 4 → +4!')
      : stage === 3
        ? tr('Pair outer numbers together! Example: 1+4 = 5 and 2+3 = 5, so 1+2+3+4 = 5+5 = 10.', 'बाहरी संख्याओं की जोड़ी बनाएँ! जैसे 1+4 = 5 और 2+3 = 5 → 5+5 = 10।', 'બહારની સંખ્યાઓની જોડી બનાવો! જેમ કે 1+4 = 5 અને 2+3 = 5 → 5+5 = 10.')
        : curTask.shortcutFormula;

  const answerText =
    stage === 2
      ? tr('5 consecutive → +5 | 6 consecutive → +6', '5 लगातार → +5 | 6 लगातार → +6', '5 ક્રમિક → +5 | 6 ક્રમિક → +6')
      : stage === 3
        ? '1+2+3 = 6 | 1+2+3+4 = 10 | 1+2+3+4+5 = 15'
        : `${curTask.nums[0]} + … + ${curTask.nums[curTask.nums.length - 1]} = ${curTask.ans}`;

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-5');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const handleSingleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 1) {
      if (introStep < 1) setIntroStep(1);
      else next();
      return;
    }
    if (stage === 2) {
      if (boxStep < 2) setBoxStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 3) {
      if (arcStep < 2) {
        setArcStep((s) => s + 1);
      } else if (arcGroup === '3') {
        setArcGroup('4');
        setArcStep(1);
      } else if (arcGroup === '4') {
        setArcGroup('5');
        setArcStep(1);
      } else {
        next();
      }
      return;
    }
    if (stage === 4) {
      if (solveIdx < SOLVE_TASKS.length - 1) setSolveIdx((i) => i + 1);
      else next();
      return;
    }
    next();
  };

  const handleDoubleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 1 && introStep > 0) {
      setIntroStep(0);
      return;
    }
    if (stage === 2 && boxStep > 0) {
      setBoxStep((s) => s - 1);
      return;
    }
    if (stage === 3) {
      if (arcStep > 0) {
        setArcStep((s) => s - 1);
      } else if (arcGroup === '5') {
        setArcGroup('4');
        setArcStep(2);
      } else if (arcGroup === '4') {
        setArcGroup('3');
        setArcStep(2);
      } else {
        back();
      }
      return;
    }
    if (stage === 4 && solveIdx > 0) {
      setSolveIdx((i) => i - 1);
      return;
    }
    back();
  };

  const rootTap = useDoubleTapHandler(handleSingleTap, handleDoubleTap);
  const guardedRootTap = (e: React.MouseEvent) => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    rootTap(e);
  };

  return (
    <div
      onClick={guardedRootTap}
      className="w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar px-5 sm:px-10 lg:px-14 py-4 cursor-pointer"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`p5-s${stage}`}
          {...FADE}
          className="w-full max-w-[1440px] mx-auto flex-1 flex flex-col justify-between gap-4"
        >
          <StageTopBar
            totalSteps={TOTAL_STEPS}
            stage={stage}
            onBack={handleDoubleTap}
            onNext={handleSingleTap}
            showClue={showClue}
            setShowClue={setShowClue}
            showAnswer={showAnswer}
            setShowAnswer={setShowAnswer}
            clueText={clueText}
            answerText={answerText}
            hideHelpers={stage <= 1}
          />

          {/* STAGE 0: Clean Mascot Hook */}
          {stage === 0 && (
            <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 pb-10">
              <div className="shrink-0">
                <Mascot3D mood="wave" width={285} height={300} />
              </div>
              <div className="max-w-2xl text-center md:text-left space-y-4">
                <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-sm font-extrabold">
                  {tr('Let’s Learn', 'आओ सीखें', 'ચાલો શીખીએ')}
                </span>
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {tr('Sums of Consecutive Numbers', 'लगातार संख्याओं के जोड़', 'ક્રમિક સંખ્યાઓના સરવાળા')}
                </h1>
              </div>
            </div>
          )}

          {/* STAGE 1: What are Consecutive Numbers? (+1 Hops Visual) */}
          {stage === 1 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-7 pb-8 text-center">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-block px-4 py-1 rounded-full bg-emerald-100 text-emerald-800 text-sm font-extrabold">
                  {tr('Consecutive Numbers', 'लगातार संख्याएँ (Consecutive)', 'ક્રમિક સંખ્યાઓ')}
                </span>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
                  {tr(
                    'Numbers that follow one another in order without skipping!',
                    'वे संख्याएँ जो बिना कोई संख्या छोड़े क्रम से एक के बाद एक आती हैं!',
                    'કોઈ પણ સંખ્યા છોડ્યા વગર ક્રમમાં એક પછી એક આવતી સંખ્યાઓ!'
                  )}
                </h2>
              </div>

              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl">
                {[
                  { nums: [1, 2, 3, 4, 5], color: 'bg-sky-50 border-sky-300 text-sky-900' },
                  { nums: [29, 30, 31, 32], color: 'bg-amber-50 border-amber-300 text-amber-950' },
                  { nums: [512, 513], color: 'bg-emerald-50 border-emerald-300 text-emerald-900' },
                  { nums: [2023, 2024, 2025], color: 'bg-violet-50 border-violet-300 text-violet-900' },
                ].map((ex, gIdx) => (
                  <motion.div
                    key={gIdx}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: gIdx * 0.08 }}
                    className={`p-4 sm:p-5 rounded-3xl border-2 flex flex-wrap items-center justify-center gap-2 sm:gap-3 ${ex.color}`}
                  >
                    {ex.nums.map((n, i) => (
                      <React.Fragment key={n}>
                        <span className="px-3.5 py-2 rounded-2xl bg-white shadow-xs text-xl sm:text-2xl font-black tabular-nums">
                          {n}
                        </span>
                        {i < ex.nums.length - 1 && (
                          <span className={`text-xs sm:text-sm font-extrabold px-2 py-0.5 rounded-full transition ${
                            introStep >= 1 ? 'bg-slate-900 text-white scale-105' : 'text-slate-400'
                          }`}>
                            +1 →
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 2: Three NCERT Green Boxes + Q1 (Odd/Even) + Q2 (+2/+3/+4) + Q3 Mini Quiz */}
          {stage === 2 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col items-center justify-center gap-5 pb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
                {[
                  {
                    count: 2,
                    title: tr('Sum of 2 consecutive', '2 लगातार संख्याओं का जोड़', '2 ક્રમિક સંખ્યાઓનો સરવાળો'),
                    rows: ['1 + 2 = 3', '2 + 3 = 5', '3 + 4 = 7', '4 + 5 = 9'],
                    parity: tr('Always Odd!', 'हमेशा विषम (Odd)!', 'હંમેશા એકી (Odd)!'),
                    parityDesc: tr('Even + Odd = Odd', 'सम + विषम = विषम', 'બેકી + એકી = એકી'),
                    jump: '+2',
                  },
                  {
                    count: 3,
                    title: tr('Sum of 3 consecutive', '3 लगातार संख्याओं का जोड़', '3 ક્રમિક સંખ્યાઓનો સરવાળો'),
                    rows: ['1 + 2 + 3 = 6', '2 + 3 + 4 = 9', '3 + 4 + 5 = 12', '4 + 5 + 6 = 15'],
                    parity: tr('Even, Odd, Even, Odd!', 'बारी-बारी सम, विषम!', 'વારાફરતી બેકી, એકી!'),
                    parityDesc: tr('Alternates every step', 'हर कदम पर बदलता है', 'દરેક પગલે બદલાય છે'),
                    jump: '+3',
                  },
                  {
                    count: 4,
                    title: tr('Sum of 4 consecutive', '4 लगातार संख्याओं का जोड़', '4 ક્રમિક સંખ્યાઓનો સરવાળો'),
                    rows: ['1 + 2 + 3 + 4 = 10', '2 + 3 + 4 + 5 = 14', '3 + 4 + 5 + 6 = 18', '4 + 5 + 6 + 7 = 22'],
                    parity: tr('Always Even!', 'हमेशा सम (Even)!', 'હંમેશા બેકી (Even)!'),
                    parityDesc: tr('2 Odd + 2 Even = Even', '2 विषम + 2 सम = सम', '2 એકી + 2 બેકી = બેકી'),
                    jump: '+4',
                  },
                ].map((box, bIdx) => (
                  <div
                    key={box.count}
                    className="rounded-3xl bg-[#D8E8C8] border-2 border-emerald-700/40 p-4 flex flex-col justify-between gap-3 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base sm:text-lg font-black text-emerald-950">{box.title}</span>
                      {boxStep >= 1 && (
                        <motion.span
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="px-2.5 py-0.5 rounded-full bg-amber-300 text-amber-950 text-xs font-black shrink-0"
                        >
                          {box.jump}
                        </motion.span>
                      )}
                    </div>

                    <div className="space-y-1.5 text-center font-black text-lg sm:text-xl text-slate-900 tabular-nums">
                      {box.rows.map((r, rIdx) => (
                        <div key={rIdx} className="px-3 py-1 rounded-xl bg-white/75 flex items-center justify-between">
                          <span>{r}</span>
                          {boxStep >= 1 && rIdx > 0 && (
                            <span className="text-xs font-extrabold text-rose-600">{box.jump}</span>
                          )}
                        </div>
                      ))}
                    </div>

                    {boxStep >= 1 && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="px-3 py-2 rounded-2xl bg-emerald-900/10 text-emerald-950 text-center"
                      >
                        <div className="text-sm font-black">{box.parity}</div>
                        <div className="text-xs font-bold text-emerald-900/80">{box.parityDesc}</div>
                      </motion.div>
                    )}

                    {bIdx === 0 && boxStep === 0 && (
                      <span className="text-xs font-bold text-emerald-900 text-center">
                        {tr('Odd + Even?', 'सम या विषम?', 'એકી કે બેકી?')}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Q3 Interactive Mini Prediction (5 and 6 consecutive numbers) */}
              {boxStep >= 2 && (
                <motion.div
                  data-no-tap="true"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full p-4 sm:p-5 rounded-3xl bg-indigo-50 border-2 border-indigo-200 flex flex-col lg:flex-row items-center justify-between gap-4"
                >
                  <div className="space-y-3 flex-1">
                    <div className="text-base sm:text-lg font-black text-indigo-950">
                      {tr(
                        'Q3. What will be the difference between two successive sums for:',
                        'प्र.3 दो लगातार जोड़ों के बीच कितना अंतर होगा:',
                        'પ્ર.3 બે ક્રમિક સરવાળા વચ્ચેનો તફાવત કેટલો હશે:'
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-5">
                      {[
                        { label: tr('(a) 5 consecutive:', '(a) 5 लगातार संख्याएँ:', '(a) 5 ક્રમિક સંખ્યાઓ:'), val: q3Ans5, set: setQ3Ans5, exp: 5 },
                        { label: tr('(b) 6 consecutive:', '(b) 6 लगातार संख्याएँ:', '(b) 6 ક્રમિક સંખ્યાઓ:'), val: q3Ans6, set: setQ3Ans6, exp: 6 },
                      ].map((q, idx) => (
                        <div key={idx} className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm sm:text-base font-extrabold text-slate-800">{q.label}</span>
                          {[3, 4, 5, 6, 7].map((opt) => {
                            const selected = q.val === opt;
                            const statusCls = !selected
                              ? 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400'
                              : !q3Checked
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : opt === q.exp
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'bg-rose-500 border-rose-500 text-white';
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setQ3Checked(false);
                                  q.set(opt);
                                }}
                                className={`w-9 h-9 rounded-xl border-2 text-base font-black cursor-pointer transition ${statusCls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {q3Ans5 !== null && q3Ans6 !== null && !(q3Checked && q3Ans5 === 5 && q3Ans6 === 6) && (
                      <button
                        type="button"
                        onClick={() => setQ3Checked(true)}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold cursor-pointer"
                      >
                        <Check size={16} /> {tr('Check', 'जाँचें', 'ચકાસો')}
                      </button>
                    )}
                    {(q3Ans5 !== null || q3Ans6 !== null) && (
                      <button
                        type="button"
                        onClick={() => {
                          setQ3Checked(false);
                          setQ3Ans5(null);
                          setQ3Ans6(null);
                        }}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-white border border-slate-300 text-xs font-extrabold text-slate-600 cursor-pointer"
                      >
                        <RotateCcw size={13} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                      </button>
                    )}
                    {q3Checked && q3Ans5 === 5 && q3Ans6 === 6 && (
                      <button
                        type="button"
                        onClick={next}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold cursor-pointer shadow-sm"
                      >
                        {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {/* STAGE 3: Super-Simple Step-by-Step Buddy Arrows (Low-IQ Friendly Visual!) */}
          {stage === 3 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-5 pb-6">
              <div className="flex flex-wrap items-center justify-center gap-2" data-no-tap="true">
                {(['3', '4', '5'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setArcGroup(g);
                      setArcStep(2);
                    }}
                    className={`px-5 py-2 rounded-full text-sm sm:text-base font-extrabold border-2 cursor-pointer transition ${
                      arcGroup === g
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    {tr(`${g} Numbers`, `${g} संख्याएँ`, `${g} સંખ્યાઓ`)}
                  </button>
                ))}
              </div>

              <h2 className="text-xl sm:text-3xl font-black text-slate-900 text-center max-w-3xl leading-snug">
                {arcGroup === '3'
                  ? tr('Easy Trick (3 Numbers): Big friend gives 1 to small friend → Everyone is EQUAL!', 'आसान ट्रिक (3 संख्याएँ): बड़ी संख्या 1 छोटे को दे देती है → सब बराबर हो जाते हैं!', 'સરળ ટ્રિક (3 સંખ્યાઓ): મોટી સંખ્યા 1 નાનીને આપે → બધાં સરખાં થાય!')
                  : arcGroup === '4'
                    ? tr('Easy Trick (4 Numbers): Join First+Last and Middle+Middle — Both pairs match!', 'आसान ट्रिक (4 संख्याएँ): बाहर-बाहर और अंदर-अंदर की जोड़ी बनाओ — दोनों बराबर!', 'સરળ ટ્રિક (4 સંખ્યાઓ): બહાર અને અંદરની જોડી બનાવો — બંને સરખી!')
                    : tr('Easy Trick (5 Numbers): Make 2 equal pairs + add the middle one!', 'आसान ट्रिक (5 संख्याएँ): 2 बराबर जोड़ियाँ बनाओ + बीच वाली संख्या जोड़ो!', 'સરળ ટ્રિક (5 સંખ્યાઓ): 2 સરખી જોડી બનાવો + વચ્ચેની સંખ્યા ઉમેરો!')}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl items-start">
                {arcGroup === '3' && (
                  <>
                    <div className="p-4 sm:p-5 rounded-3xl bg-white border-2 border-slate-200 shadow-xs flex flex-col items-center gap-3">
                      <RainbowArcDiagram nums={[1, 2, 3]} sum={6} showBottomOuter={arcStep >= 1} showTopInner={false} />
                      {arcStep >= 1 && (
                        <div className="text-sm sm:text-base font-extrabold text-rose-700">
                          {tr('First + Last: 1 + 3 = 4', 'पहली + आखिरी: 1 + 3 = 4', 'પહેલી + છેલ્લી: 1 + 3 = 4')}
                        </div>
                      )}
                      {arcStep >= 2 && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="w-full p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-1.5"
                        >
                          <div className="text-xs font-extrabold text-emerald-800">
                            {tr('3 gives 1 to 1 → All become 2!', '3 ने 1 को एक दिया → सब 2 बन गए!', '3 એ 1 ને એક આપ્યો → બધા 2 બની ગયા!')}
                          </div>
                          <div className="flex items-center justify-center gap-2 text-lg font-black text-emerald-950 tabular-nums">
                            <span className="px-3 py-1 rounded-xl bg-white border border-emerald-300">2</span>
                            <span>+</span>
                            <span className="px-3 py-1 rounded-xl bg-white border border-emerald-300">2</span>
                            <span>+</span>
                            <span className="px-3 py-1 rounded-xl bg-white border border-emerald-300">2</span>
                            <span>=</span>
                            <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white">3 × 2 = 6</span>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    <div className="p-4 sm:p-5 rounded-3xl bg-white border-2 border-slate-200 shadow-xs flex flex-col items-center gap-3">
                      <RainbowArcDiagram nums={[2, 3, 4]} sum={9} showBottomOuter={arcStep >= 1} showTopInner={false} />
                      {arcStep >= 1 && (
                        <div className="text-sm sm:text-base font-extrabold text-rose-700">
                          {tr('First + Last: 2 + 4 = 6', 'पहली + आखिरी: 2 + 4 = 6', 'પહેલી + છેલ્લી: 2 + 4 = 6')}
                        </div>
                      )}
                      {arcStep >= 2 && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="w-full p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-1.5"
                        >
                          <div className="text-xs font-extrabold text-emerald-800">
                            {tr('4 gives 1 to 2 → All become 3!', '4 ने 2 को एक दिया → सब 3 बन गए!', '4 એ 2 ને એક આપ્યો → બધા 3 બની ગયા!')}
                          </div>
                          <div className="flex items-center justify-center gap-2 text-lg font-black text-emerald-950 tabular-nums">
                            <span className="px-3 py-1 rounded-xl bg-white border border-emerald-300">3</span>
                            <span>+</span>
                            <span className="px-3 py-1 rounded-xl bg-white border border-emerald-300">3</span>
                            <span>+</span>
                            <span className="px-3 py-1 rounded-xl bg-white border border-emerald-300">3</span>
                            <span>=</span>
                            <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white">3 × 3 = 9</span>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </>
                )}

                {arcGroup === '4' && (
                  <>
                    <div className="p-4 sm:p-5 rounded-3xl bg-white border-2 border-slate-200 shadow-xs flex flex-col items-center gap-3">
                      <RainbowArcDiagram nums={[1, 2, 3, 4]} sum={10} showBottomOuter={arcStep >= 1} showTopInner={arcStep >= 1} />
                      {arcStep >= 2 && (
                        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="w-full p-3 rounded-2xl bg-amber-50 border border-amber-300 text-center space-y-1">
                          <div className="text-xs font-extrabold text-amber-900">
                            {tr('Both Buddy Pairs make 5!', 'दोनों जोड़ियाँ 5 बनाती हैं!', 'બંને જોડી 5 બનાવે છે!')}
                          </div>
                          <div className="text-lg font-black text-slate-900 tabular-nums">5 + 5 = 10 (2 × 5)</div>
                        </motion.div>
                      )}
                    </div>

                    <div className="p-4 sm:p-5 rounded-3xl bg-white border-2 border-slate-200 shadow-xs flex flex-col items-center gap-3">
                      <RainbowArcDiagram nums={[2, 3, 4, 5]} sum={14} showBottomOuter={arcStep >= 1} showTopInner={arcStep >= 1} />
                      {arcStep >= 2 && (
                        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="w-full p-3 rounded-2xl bg-amber-50 border border-amber-300 text-center space-y-1">
                          <div className="text-xs font-extrabold text-amber-900">
                            {tr('Both Buddy Pairs make 7!', 'दोनों जोड़ियाँ 7 बनाती हैं!', 'બંને જોડી 7 બનાવે છે!')}
                          </div>
                          <div className="text-lg font-black text-slate-900 tabular-nums">7 + 7 = 14 (2 × 7)</div>
                        </motion.div>
                      )}
                    </div>
                  </>
                )}

                {arcGroup === '5' && (
                  <>
                    <div className="p-4 sm:p-5 rounded-3xl bg-white border-2 border-slate-200 shadow-xs flex flex-col items-center gap-3">
                      <RainbowArcDiagram nums={[1, 2, 3, 4, 5]} sum={15} showBottomOuter={arcStep >= 1} showTopInner={arcStep >= 1} />
                      {arcStep >= 2 && (
                        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="w-full p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-1">
                          <div className="text-xs font-extrabold text-emerald-900">
                            {tr('2 Buddy Pairs of 6 + Middle 3 → Or 5 × Middle!', '6 की 2 जोड़ियाँ + बीच का 3 → या 5 × बीच की संख्या!', '6 ની 2 જોડી + વચ્ચેનો 3 → અથવા 5 × વચ્ચેની સંખ્યા!')}
                          </div>
                          <div className="text-lg font-black text-slate-900 tabular-nums">6 + 6 + 3 = 15 (5 × 3)</div>
                        </motion.div>
                      )}
                    </div>

                    <div className="p-4 sm:p-5 rounded-3xl bg-white border-2 border-slate-200 shadow-xs flex flex-col items-center gap-3">
                      <RainbowArcDiagram nums={[2, 3, 4, 5, 6]} sum={20} showBottomOuter={arcStep >= 1} showTopInner={arcStep >= 1} />
                      {arcStep >= 2 && (
                        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="w-full p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-1">
                          <div className="text-xs font-extrabold text-emerald-900">
                            {tr('2 Buddy Pairs of 8 + Middle 4 → Or 5 × 4!', '8 की 2 जोड़ियाँ + बीच का 4 → या 5 × 4!', '8 ની 2 જોડી + વચ્ચેનો 4 → અથવા 5 × 4!')}
                          </div>
                          <div className="text-lg font-black text-slate-900 tabular-nums">8 + 8 + 4 = 20 (5 × 4)</div>
                        </motion.div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* STAGE 4: Guided Practice (a..d + Bonus e,f) with Curved Buddy Arrows + 2-Step Easy Guide + Answer Tray */}
          {stage === 4 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4 w-full">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-3.5 py-1 rounded-full text-sm font-extrabold ${curTask.isExtra ? 'bg-amber-100 text-amber-900' : 'bg-indigo-100 text-indigo-800'}`}>
                    {curTask.isExtra
                      ? tr(`Bonus · ${curTask.tag}`, `बोनस · ${curTask.tag}`, `બોનસ · ${curTask.tag}`)
                      : tr(`Buddy Pairs Practice · ${curTask.tag}`, `आसान जोड़ी अभ्यास · ${curTask.tag}`, `સરળ જોડી મહાવરો · ${curTask.tag}`)}
                  </span>

                  <div className="flex flex-wrap gap-1.5">
                    {SOLVE_TASKS.map((t, idx) => {
                      const arr = digitsMap[t.id] ?? [];
                      const solved = checkedMap[t.id] && arr.length > 0 && Number(arr.join('')) === t.ans;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSolveIdx(idx)}
                          className={`px-3 py-1 rounded-full text-xs font-extrabold border cursor-pointer inline-flex items-center gap-1 transition ${
                            idx === solveIdx
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : solved
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          {t.tag} {solved && <Check size={12} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Consecutive Numbers Card with Curved Buddy Arrows & Answer Slot */}
                <div className="w-full p-4 sm:p-5 rounded-3xl bg-white border-2 border-slate-200 shadow-xs space-y-3">
                  <div className="flex flex-col xl:flex-row items-center gap-4">
                    <div className="flex-1 w-full">
                      <RainbowArcDiagram
                        nums={curTask.nums}
                        showBottomOuter={showHintArc}
                        showTopInner={showHintArc}
                        compact
                      />
                    </div>

                    {/* = [ Multi-Digit Answer Box ] */}
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-3xl font-black text-slate-700">=</span>
                      <div
                        ref={ansBoxRef}
                        style={{ touchAction: 'none' }}
                        className={`min-w-[144px] h-14 px-3 rounded-2xl border-2 flex items-center justify-center gap-1 transition ${
                          dragDigit?.hover
                            ? 'bg-indigo-100 border-indigo-600 ring-4 ring-indigo-200 scale-105'
                            : curDigits.length === 0
                              ? 'bg-indigo-50/70 border-dashed border-indigo-400 text-indigo-400'
                              : isCurChecked
                                ? isCurRight
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                                  : 'bg-rose-50 border-rose-500 text-rose-700'
                                : 'bg-sky-50 border-sky-500 text-slate-900'
                        }`}
                      >
                        {curDigits.length === 0 ? (
                          <span className="text-xl font-black">?</span>
                        ) : (
                          curDigits.map((d, dIdx) => (
                            <button
                              key={dIdx}
                              type="button"
                              onPointerDown={(e) => startDigitDrag(d, 'ans', e, dIdx)}
                              style={{ touchAction: 'none' }}
                              className="w-9 h-10 rounded-xl bg-white hover:bg-rose-50 border border-slate-300 shadow-2xs text-2xl font-black text-slate-900 flex items-center justify-center cursor-grab active:cursor-grabbing"
                            >
                              {d}
                            </button>
                          ))
                        )}
                        {isCurChecked && curDigits.length > 0 && (isCurRight ? <Check size={18} className="ml-1 shrink-0" /> : <X size={18} className="ml-1 shrink-0" />)}
                      </div>
                    </div>
                  </div>

                  {/* Crystal-Clear Baby-Step Helper Box + Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    {showHintArc ? (
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-extrabold">
                        <span className="px-3 py-1 rounded-xl bg-amber-100 text-amber-950 tabular-nums">
                          {curTask.shortcutKind === '3-mid'
                            ? tr(
                                `Easy Step: ${curTask.nums[1]} × 3 (or ${curTask.nums[0] + curTask.nums[2]} + ${curTask.nums[1]})`,
                                `आसान तरीका: ${curTask.nums[1]} × 3 (या ${curTask.nums[0] + curTask.nums[2]} + ${curTask.nums[1]})`,
                                `સરળ રીત: ${curTask.nums[1]} × 3`
                              )
                            : curTask.shortcutKind === '4-pair'
                              ? tr(
                                  `Easy Step: ${curTask.pairVal} + ${curTask.pairVal} (or ${curTask.pairVal} × 2)`,
                                  `आसान तरीका: ${curTask.pairVal} + ${curTask.pairVal} (या ${curTask.pairVal} × 2)`,
                                  `સરળ રીત: ${curTask.pairVal} + ${curTask.pairVal}`
                                )
                              : curTask.shortcutKind === '5-mid'
                                ? tr(
                                    `Easy Step: ${curTask.nums[0] + curTask.nums[4]} + ${curTask.nums[1] + curTask.nums[3]} + ${curTask.nums[2]} (or ${curTask.nums[2]} × 5)`,
                                    `आसान तरीका: ${curTask.nums[0] + curTask.nums[4]} + ${curTask.nums[1] + curTask.nums[3]} + ${curTask.nums[2]}`,
                                    `સરળ રીત: ${curTask.nums[0] + curTask.nums[4]} + ${curTask.nums[1] + curTask.nums[3]} + ${curTask.nums[2]}`
                                  )
                                : tr(
                                    `Easy Step: 3 pairs of ${curTask.pairVal} → ${curTask.pairVal} × 3`,
                                    `आसान तरीका: ${curTask.pairVal} की 3 जोड़ियाँ → ${curTask.pairVal} × 3`,
                                    `સરળ રીત: ${curTask.pairVal} ની 3 જોડી → ${curTask.pairVal} × 3`
                                  )}
                        </span>
                        <span className="text-indigo-700 font-bold">
                          {tr('Try on Yellow Calculator →', 'पीले कैलकुलेटर में गिनें →', 'પીળા કેલ્ક્યુલેટરમાં ગણો →')}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-slate-400">
                        {tr('Helper arrows hidden', 'तीर छिपे हैं', 'તીર છુપાયેલા છે')}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowArcHintMap((p) => ({ ...p, [curTask.id]: !showHintArc }))}
                      className="px-3 py-1 rounded-full text-xs font-extrabold border bg-slate-50 hover:bg-amber-50 border-slate-300 text-slate-700 cursor-pointer transition"
                    >
                      {showHintArc
                        ? tr('Hide Arrows', 'तीर छिपाएँ', 'તીર છુપાવો')
                        : tr('Show Arrows', 'तीर दिखाएँ', 'તીર બતાવો')}
                    </button>
                  </div>
                </div>

                {/* 0..9 Number Digit Tray */}
                <div className="flex flex-wrap justify-center lg:justify-start gap-2 p-3 rounded-3xl bg-slate-100/90 border border-slate-200 max-w-md">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                      style={{ touchAction: 'none' }}
                      className="w-10 h-10 rounded-xl bg-white border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-lg font-black text-indigo-900 shadow-xs cursor-grab active:cursor-grabbing transition"
                    >
                      {d}
                    </button>
                  ))}
                </div>

                {/* Check + Reset + Next */}
                <div className="flex flex-wrap items-center gap-3">
                  {curDigits.length > 0 && !isCurRight && (
                    <button
                      type="button"
                      onClick={() => setCheckedMap((p) => ({ ...p, [curTask.id]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {(curDigits.length > 0 || isCurChecked) && (
                    <button
                      type="button"
                      onClick={() => resetCurrentTask(curTask.id)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {isCurRight && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base tabular-nums">
                        <Sparkles size={16} /> = {curTask.ans}!
                      </span>
                      <button
                        type="button"
                        onClick={() => (solveIdx < SOLVE_TASKS.length - 1 ? setSolveIdx((i) => i + 1) : next())}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                      >
                        {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Right: Cartoon Calculator with × + − = */}
              <div className="flex flex-col items-center">
                <CartoonCalculator />
              </div>
            </div>
          )}

          {/* Floating Drag Ghost */}
          {dragDigit && (
            <div
              style={{
                position: 'fixed',
                left: dragDigit.x,
                top: dragDigit.y,
                transform: 'translate(-50%, -50%) scale(1.15)',
                pointerEvents: 'none',
                zIndex: 9999,
              }}
              className="w-12 h-12 rounded-2xl bg-indigo-600 text-white text-2xl font-black shadow-2xl flex items-center justify-center"
            >
              {dragDigit.val}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
