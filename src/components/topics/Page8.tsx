import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Anchor, ArrowRight, Check, Delete, RotateCcw, Ship, Sparkles, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';

const FADE = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: 0.25, ease: 'easeOut' as const },
};

interface SubTask {
  id: string;
  tag: string;
  a: number;
  b: number;
  ans: number;
  cols: number;
}

const SOLVE_Q1: SubTask[] = [
  { id: 'a', tag: '(a)', a: 4578, b: 2222, ans: 2356, cols: 4 },
  { id: 'b', tag: '(b)', a: 15324, b: 11780, ans: 3544, cols: 5 },
  { id: 'c', tag: '(c)', a: 5423, b: 423, ans: 5000, cols: 4 },
  { id: 'd', tag: '(d)', a: 123, b: 12, ans: 111, cols: 3 },
  { id: 'e', tag: '(e)', a: 77777, b: 777, ans: 77000, cols: 5 },
  { id: 'f', tag: '(f)', a: 826, b: 752, ans: 74, cols: 3 },
];

const toPaddedDigits = (num: number, cols: number): (number | null)[] => {
  const s = String(num);
  const pad = cols - s.length;
  return Array.from({ length: cols }, (_, i) => (i < pad ? null : Number(s[i - pad])));
};

/** Chunky Cartoon Calculator (+, −, ×, =) */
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

      <div className="relative z-10 w-[246px] p-4 rounded-[34px] bg-[#FFE680] border-4 border-amber-600 border-b-[10px] shadow-xl">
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
          <button type="button" onClick={() => pressOp('+')} className={`h-9 rounded-2xl border-2 border-b-4 text-xl font-black cursor-pointer active:translate-y-0.5 transition ${pendingOp === '+' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-sky-400 hover:bg-sky-500 border-sky-600 text-white'}`}>
            +
          </button>

          {['4', '5', '6'].map((d) => (
            <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-2xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer active:translate-y-0.5 transition">
              {d}
            </button>
          ))}
          <button type="button" onClick={() => pressOp('−')} className={`h-9 rounded-2xl border-2 border-b-4 text-xl font-black cursor-pointer active:translate-y-0.5 transition ${pendingOp === '−' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-rose-400 hover:bg-rose-500 border-rose-600 text-white'}`}>
            −
          </button>

          {['1', '2', '3'].map((d) => (
            <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-2xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer active:translate-y-0.5 transition">
              {d}
            </button>
          ))}
          <button type="button" onClick={() => pressOp('×')} className={`h-9 rounded-2xl border-2 border-b-4 text-xl font-black cursor-pointer active:translate-y-0.5 transition ${pendingOp === '×' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-violet-500 hover:bg-violet-600 border-violet-700 text-white'}`}>
            ×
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

/** Interactive SVG India Sea Ports Map (Mumbai -> Cochin -> Chennai) matching PDF p.49 */
const SeaPortsMap: React.FC<{ portStep: number }> = ({ portStep }) => {
  const { tr } = useI18n();
  return (
    <div className="w-full max-w-[390px] p-3 rounded-3xl bg-sky-100/75 border-2 border-sky-300 shadow-xs select-none">
      <svg viewBox="0 0 360 360" className="w-full h-[290px] sm:h-[320px] overflow-visible">
        {/* Stylized Southern & Central India Coastline */}
        <path
          d="M 110 25 L 175 20 L 235 42 L 265 95 L 250 160 L 222 212 L 194 274 L 166 322 L 138 308 L 116 254 L 88 192 L 62 140 L 42 98 L 76 74 Z"
          fill="#FEF9C3"
          stroke="#CA8A04"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Full Sea Route Mumbai -> Chennai (Blue Dashed = 2,700 km) */}
        <path
          d="M 78 168 Q 52 248 132 332 Q 208 352 208 262"
          fill="none"
          stroke="#2563EB"
          strokeWidth="3.5"
          strokeDasharray="6 5"
        />

        {/* First Leg Mumbai -> Cochin (Red Active Arc = 1,083 km) */}
        {portStep >= 1 && (
          <motion.path
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6 }}
            d="M 78 168 Q 52 238 122 292"
            fill="none"
            stroke="#E11D48"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        )}

        {/* Second Remaining Leg Cochin -> Chennai (Question mark) */}
        {portStep >= 2 && (
          <motion.path
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6 }}
            d="M 122 292 Q 168 356 208 262"
            fill="none"
            stroke="#10B981"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        )}

        {/* Port Pins */}
        {/* Mumbai Port */}
        <circle cx="78" cy="168" r="8" fill="#E11D48" stroke="#FFFFFF" strokeWidth="2.5" />
        <text x="64" y="164" textAnchor="end" fill="#0F172A" fontSize="12" fontWeight="900">
          {tr('Mumbai', 'मुंबई', 'મુંબઈ')}
        </text>

        {/* Cochin Port */}
        <circle cx="122" cy="292" r={portStep >= 1 ? 8 : 6} fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2.5" />
        <text x="108" y="298" textAnchor="end" fill="#0F172A" fontSize="12" fontWeight="900">
          {tr('Cochin', 'कोच्चि', 'કોચીન')}
        </text>

        {/* Chennai Port */}
        <circle cx="208" cy="262" r={portStep >= 2 ? 8 : 6} fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" />
        <text x="222" y="266" textAnchor="start" fill="#0F172A" fontSize="12" fontWeight="900">
          {tr('Chennai', 'चेन्नई', 'ચેન્નાઈ')}
        </text>

        {/* Distance Badges */}
        {portStep >= 1 && (
          <g>
            <rect x="12" y="218" width="76" height="22" rx="11" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2" />
            <text x="50" y="233" textAnchor="middle" fill="#BE123C" fontSize="11.5" fontWeight="900">
              1,083 km
            </text>
          </g>
        )}

        <g>
          <rect x="130" y="328" width="110" height="22" rx="11" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <text x="185" y="343" textAnchor="middle" fill="#1D4ED8" fontSize="11.5" fontWeight="900">
            Total: 2,700 km
          </text>
        </g>
      </svg>
    </div>
  );
};

/** Exact NCERT Olive-Green Place-Value Worked Subtraction Box (matches p.49 & p.50!) */
const OliveWorkedSubBox: React.FC<{
  headers?: string[]; // omit for no-label mode like 613 - 154!
  rowA: number[];
  rowB: number[];
  borrows: (number | null)[];
  crossedA: boolean[]; // slashed top digits
  borrowTriggerStep: number[]; // step >= trigger shows oval + slash at col
  ansDigits: number[];
  colRevealStep: number[];
  step: number;
}> = ({ headers, rowA, rowB, borrows, crossedA, borrowTriggerStep, ansDigits, colRevealStep, step }) => {
  const cols = rowA.length;
  const gridColsCls =
    cols === 3
      ? 'grid-cols-3 w-[210px] sm:w-[235px]'
      : cols === 4
        ? 'grid-cols-4 w-[275px] sm:w-[310px]'
        : 'grid-cols-5 w-[315px] sm:w-[360px]';

  return (
    <div className="flex items-center select-none">
      <span className="text-4xl font-black text-slate-800 mr-2.5 mt-12">−</span>
      <div className="bg-[#D8E2C8] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden">
        <div className={`grid ${gridColsCls} text-center`}>
          {/* Optional Headers + Borrow Ovals */}
          {rowA.map((_, col) => {
            const showOvalVal = borrows[col] !== null && step >= borrowTriggerStep[col];
            return (
              <div
                key={`hd-${col}`}
                className={`${col < cols - 1 ? 'border-r-2' : ''} border-b-2 border-slate-800 py-2 flex flex-col items-center gap-1`}
              >
                {headers && <span className="text-base sm:text-xl font-black text-slate-900">{headers[col]}</span>}
                {borrows[col] !== null ? (
                  <div className="w-11 sm:w-12 h-8 rounded-full border-2 border-fuchsia-600 bg-white/80 flex items-center justify-center">
                    {showOvalVal && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-lg sm:text-xl font-black text-slate-900">
                        {borrows[col]}
                      </motion.span>
                    )}
                  </div>
                ) : (
                  <div className="h-8" />
                )}
              </div>
            );
          })}

          {/* Top Row A (with red diagonal slashes when borrowed) */}
          {rowA.map((d, col) => {
            const isSlashed = crossedA[col] && step >= borrowTriggerStep[col];
            return (
              <div
                key={`ra-${col}`}
                className={`${col < cols - 1 ? 'border-r-2' : ''} border-slate-800 h-11 sm:h-12 flex items-center justify-center text-2xl sm:text-3xl font-bold`}
              >
                <span className={`relative ${isSlashed ? 'text-slate-500' : 'text-slate-900'}`}>
                  {d}
                  {isSlashed && (
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="w-7 h-[2px] bg-rose-600 -rotate-45 block" />
                    </span>
                  )}
                </span>
              </div>
            );
          })}

          {/* Bottom Row B */}
          {rowB.map((d, col) => (
            <div
              key={`rb-${col}`}
              className={`${col < cols - 1 ? 'border-r-2' : ''} border-b-[2.5px] border-slate-800 h-11 sm:h-12 flex items-center justify-center text-2xl sm:text-3xl font-bold text-slate-900`}
            >
              {d}
            </div>
          ))}

          {/* Bottom Answer Row */}
          {ansDigits.map((d, col) => (
            <div
              key={`ans-${col}`}
              className={`${col < cols - 1 ? 'border-r-2' : ''} border-b-[5px] border-double border-slate-800 h-13 flex items-center justify-center text-2xl sm:text-3xl font-black`}
            >
              {step >= colRevealStep[col] ? (
                <motion.span initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-emerald-900">
                  {d}
                </motion.span>
              ) : (
                <span className="text-slate-400">·</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Stages:
// 0: Hero Ship Port Backdrop (/images/ship-ports.jpg) + Port Definition (Bus Stand / Train Station / Ship Port)
// 1: Interactive Sea Ports Map (Mumbai -> Cochin 1,083 km vs Total Chennai 2,700 km)
// 2: Worked Double-Zero Borrow Example (2,700 - 1,083 = 1,617 km) in Olive Th|H|T|O Box
// 3: Worked 5-Digit World Road Difference (15,150 - 10,228 = 4,922 km) + No-Label Example (613 - 154 = 459)
// 4: Let Us Solve Q1 (a..f) Interactive No-Label Olive Grid + Multi-Digit Drag/Tap + Reset + Check + Cartoon Calculator
const TOTAL_STEPS = 5;

export const Page8: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const heroTitle = tr(
    'Subtracting Large Numbers — By Sea & Land!',
    'बड़ी संख्याओं का घटाव — समुद्र और सड़क मार्ग!',
    'મોટી સંખ્યાની બાદબાકી — દરિયાઈ અને જમીન માર્ગ!'
  );
  const [typedChars, setTypedChars] = useState(0);
  const [heroFactStep, setHeroFactStep] = useState(0);

  // Stage 1: 0 = Mumbai, 1 = Cochin 1,083 km, 2 = Remaining to Chennai?
  const [portStep, setPortStep] = useState(1);

  // Stage 2: 0..4 steps for 2,700 - 1,083
  const [sub4Step, setSub4Step] = useState(0);

  // Stage 3: 0..4 steps for 15,150 - 10,228 (and shows 613 - 154 on final step!)
  const [sub5Step, setSub5Step] = useState(0);

  // Stage 4: Interactive Q1 (a..f) — No-Label Olive Grid with Borrow Ovals & Right-Wall Guide
  const [solveIdx, setSolveIdx] = useState(0);
  const [slotMap, setSlotMap] = useState<Record<string, Record<string, number[]>>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [activeSlot, setActiveSlot] = useState<string>('ans-3');

  interface DigitDrag {
    val: number;
    origin: 'tray' | string;
    originIdx?: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    hover: string | null;
  }
  const [dragDigit, setDragDigit] = useState<DigitDrag | null>(null);
  const dragRef = useRef<DigitDrag | null>(null);
  const suppressTapUntilRef = useRef<number>(0);
  const slotRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const curTask = SOLVE_Q1[solveIdx];
  const curSlots = slotMap[curTask.id] ?? {};
  const isCurChecked = Boolean(checkedMap[curTask.id]);
  const expAnsDigits = toPaddedDigits(curTask.ans, curTask.cols);

  const getSlotArr = (taskId: string, key: string): number[] => slotMap[taskId]?.[key] ?? [];
  const evalSlot = (arr: number[]): number | null => (arr.length > 0 ? Number(arr.join('')) : null);

  const isColMatch = (task: SubTask, col: number, expD: number | null): boolean => {
    const arr = getSlotArr(task.id, `ans-${col}`);
    if (expD === null) return arr.length === 0 || evalSlot(arr) === 0;
    return evalSlot(arr) === expD;
  };

  const isTaskSolved = (task: SubTask): boolean => {
    if (!checkedMap[task.id]) return false;
    const exp = toPaddedDigits(task.ans, task.cols);
    return exp.every((d, col) => isColMatch(task, col, d));
  };

  const curSolvedClean = isTaskSolved(curTask);
  const hasAnyEntry = Object.values(curSlots).some((a) => a.length > 0) || isCurChecked;
  const anyAnsFilled = Array.from({ length: curTask.cols }, (_, col) =>
    getSlotArr(curTask.id, `ans-${col}`).length > 0
  ).some(Boolean);
  const allSolved = SOLVE_Q1.every(isTaskSolved);

  useEffect(() => {
    setTypedChars(0);
    const id = window.setInterval(() => {
      setTypedChars((c) => {
        if (c >= heroTitle.length) {
          window.clearInterval(id);
          return c;
        }
        return c + 1;
      });
    }, 26);
    return () => window.clearInterval(id);
  }, [heroTitle]);

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    setActiveSlot(`ans-${curTask.cols - 1}`);
    dragRef.current = null;
    setDragDigit(null);
  }, [stage, solveIdx, curTask.cols]);

  useEffect(() => {
    stopTimer();
    if (stage <= 1) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 2) {
      setMascot(
        sub4Step === 4 ? 'dance' : 'curious',
        sub4Step === 0
          ? tr('Double zeroes in 2,700! Tap to see how 7 Hundreds shares with T and O!', '2,700 में दो शून्य हैं! 7 कैसे T और O को उधार देता है, देखने के लिए टैप करें!', '2,700 માં બે શૂન્ય છે! 7 કેવી રીતે T અને O ને આપે તે જોવા ટેપ કરો!')
          : sub4Step < 4
            ? tr('7 becomes 6, T becomes 9, O becomes 10! Now subtract step by step!', '7 बना 6, T बना 9 और O बना 10! अब क्रम से घटाएँ!', '7 થયો 6, T થયો 9 અને O થયો 10! હવે બાદબાકી કરો!')
            : tr('1,617 km left to Chennai! Check: 1,083 + 1,617 = 2,700 ✓', 'चेन्नई तक 1,617 किमी बाकी! जाँच: 1,083 + 1,617 = 2,700 ✓', 'ચેન્નાઈ સુધી 1,617 કિમી બાકી! ચકાસણી: 1,083 + 1,617 = 2,700 ✓')
      );
    } else if (stage === 3) {
      setMascot(
        sub5Step === 4 ? 'dance' : 'happy',
        tr('Large 5-digit subtraction works the EXACT same way — borrow cleanly from the left!', '5 अंकों का घटाव भी बिल्कुल वैसा ही है — बाईं ओर से उधार लेकर घटाएँ!', '5 અંકની બાદબાકી પણ એવી જ છે — ડાબેથી દસકો લઈ બાદ કરો!')
      );
    } else if (stage === 4) {
      if (isCurChecked) {
        setMascot(
          curSolvedClean ? 'dance' : 'thinking',
          curSolvedClean
            ? tr(`Awesome! ${curTask.a.toLocaleString()} − ${curTask.b.toLocaleString()} = ${curTask.ans.toLocaleString()}!`, `शानदार! सही उत्तर = ${curTask.ans.toLocaleString()}!`, `અદ્ભુત! સાચો જવાબ = ${curTask.ans.toLocaleString()}!`)
            : tr('Check any red box! You can put 1 or 2 digits inside borrow ovals too, or press Reset!', 'लाल बॉक्स को सुधारें! उधार वाले गोलों में भी 2 अंक आ सकते हैं, या Reset दबाएँ!', 'લાલ ખાનું સુધારો! ગોળમાં 2 અંક પણ મૂકી શકો છો, અથવા Reset દબાવો!')
        );
      } else {
        setMascot(
          'happy',
          tr('Start from the Right Wall (Ones)! Use purple ovals for borrowing if needed, then Check!', 'दाईं दीवार (इकाई) से शुरू करें! ज़रूरत हो तो ऊपर गोले में उधार लिखें, फिर Check दबाएँ!', 'જમણી દિવાલ (એકમ) થી શરૂ કરો! જરૂર પડે તો ઉપર ગોળમાં વદી-દસકો મૂકો!')
        );
      }
    }
  }, [stage, sub4Step, sub5Step, isCurChecked, curSolvedClean, curTask, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === 4 && (curSolvedClean || allSolved)) {
      markCompleted('page-8');
    }
  }, [stage, curSolvedClean, allSolved, markCompleted]);

  const appendToSlot = (taskId: string, slotKey: string, val: number) => {
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setSlotMap((prev) => {
      const taskObj = prev[taskId] ?? {};
      const arr = taskObj[slotKey] ?? [];
      const nextArr = arr.length < 2 ? [...arr, val] : [arr[0], val];
      const nextTask = { ...taskObj, [slotKey]: nextArr };
      if (slotKey.startsWith('ans-')) {
        const colNum = Number(slotKey.split('-')[1]);
        if (colNum > 0 && !(nextTask[`ans-${colNum - 1}`]?.length)) {
          setActiveSlot(`ans-${colNum - 1}`);
        }
      }
      return { ...prev, [taskId]: nextTask };
    });
  };

  const removeFromSlot = (taskId: string, slotKey: string, idx: number) => {
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setSlotMap((prev) => {
      const taskObj = prev[taskId] ?? {};
      const nextArr = (taskObj[slotKey] ?? []).filter((_, i) => i !== idx);
      setActiveSlot(slotKey);
      return { ...prev, [taskId]: { ...taskObj, [slotKey]: nextArr } };
    });
  };

  const moveBetweenSlots = (taskId: string, fromKey: string, fromIdx: number, toKey: string, val: number) => {
    if (fromKey === toKey) return;
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setSlotMap((prev) => {
      const taskObj = prev[taskId] ?? {};
      const src = (taskObj[fromKey] ?? []).filter((_, i) => i !== fromIdx);
      const dst = taskObj[toKey] ?? [];
      return { ...prev, [taskId]: { ...taskObj, [fromKey]: src, [toKey]: dst.length < 2 ? [...dst, val] : [dst[0], val] } };
    });
  };

  const resetCurrentTask = (taskId: string) => {
    suppressTapUntilRef.current = Date.now() + 300;
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setSlotMap((p) => ({ ...p, [taskId]: {} }));
    setActiveSlot(`ans-${curTask.cols - 1}`);
  };

  const handlerRef = useRef({
    taskId: curTask.id,
    activeSlot,
    appendToSlot,
    removeFromSlot,
    moveBetweenSlots,
  });
  handlerRef.current = {
    taskId: curTask.id,
    activeSlot,
    appendToSlot,
    removeFromSlot,
    moveBetweenSlots,
  };

  const startDigitDrag = (val: number, origin: 'tray' | string, e: React.PointerEvent, originIdx?: number) => {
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
      hover: null,
    };
    dragRef.current = p;
    setDragDigit(p);
  };

  const isDragging = Boolean(dragDigit);

  useEffect(() => {
    if (!isDragging) return;

    const detectHover = (cx: number, cy: number): string | null => {
      const pad = 8;
      for (const [key, el] of Object.entries(slotRefs.current)) {
        const r = el?.getBoundingClientRect();
        if (r && cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad) {
          return key;
        }
      }
      return null;
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      suppressTapUntilRef.current = Date.now() + 500;
      const nextP: DigitDrag = {
        ...dragRef.current,
        x: e.clientX,
        y: e.clientY,
        hover: detectHover(e.clientX, e.clientY),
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

      const { taskId, activeSlot: actNow, appendToSlot: addS, removeFromSlot: rmS, moveBetweenSlots: mvS } =
        handlerRef.current;
      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      const hit = detectHover(e.clientX, e.clientY);

      if (dist < 7) {
        if (d.origin === 'tray') addS(taskId, actNow, d.val);
        else if (d.originIdx !== undefined) rmS(taskId, d.origin, d.originIdx);
      } else {
        if (hit) {
          if (d.origin === 'tray') addS(taskId, hit, d.val);
          else if (d.origin !== hit && d.originIdx !== undefined) mvS(taskId, d.origin, d.originIdx, hit, d.val);
        } else if (d.origin !== 'tray' && d.originIdx !== undefined) {
          rmS(taskId, d.origin, d.originIdx);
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
      ? tr('Regroup 700 → 6 Hundreds, 9 Tens, 10 Ones. Then 10−3=7, 9−8=1, 6−0=6, 2−1=1.', '700 को 6 सैकड़ा + 9 दहाई + 10 इकाई में बदलें, फिर आसानी से घटाएँ!', '700 ને 6 સો + 9 દશક + 10 એકમમાં ફેરવી બાદબાકી કરો!')
      : stage === 3
        ? tr('15,150 − 10,228: 0 borrows from 5 (4, 10), then 1 borrows from 5 (4, 11) → 4,922 km!', '15,150 − 10,228: क्रम से उधार लेकर दाएँ से बाएँ घटाएँ → 4,922 किमी!', '15,150 − 10,228: જમણેથી ડાબે દસકો લઈ બાદ કરો → 4,922 કિમી!')
        : tr(`Line up ${curTask.a.toLocaleString()} and ${curTask.b.toLocaleString()} at the Right Wall and subtract right to left! Check on calculator: answer + ${curTask.b.toLocaleString()} = ${curTask.a.toLocaleString()}?`, `दाईं दीवार से सटाकर घटाएँ! कैलकुलेटर से जाँचें: उत्तर + ${curTask.b.toLocaleString()} = ${curTask.a.toLocaleString()}?`, `જમણી દિવાલ પર ગોઠવી બાદ કરો! કેલ્ક્યુલેટરથી ચકાસો!`);

  const answerText =
    stage === 2
      ? '2,700 − 1,083 = 1,617 km'
      : stage === 3
        ? '15,150 − 10,228 = 4,922 km  |  613 − 154 = 459'
        : `${curTask.a.toLocaleString()} − ${curTask.b.toLocaleString()} = ${curTask.ans.toLocaleString()}`;

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-8');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const handleSingleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 0) {
      if (heroFactStep < 1) setHeroFactStep(1);
      else next();
      return;
    }
    if (stage === 1) {
      if (portStep < 2) setPortStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 2) {
      if (sub4Step < 4) setSub4Step((s) => s + 1);
      else next();
      return;
    }
    if (stage === 3) {
      if (sub5Step < 4) setSub5Step((s) => s + 1);
      else next();
      return;
    }
    if (stage === 4) {
      if (solveIdx < SOLVE_Q1.length - 1) setSolveIdx((i) => i + 1);
      else next();
      return;
    }
    next();
  };

  const handleDoubleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 0 && heroFactStep > 0) {
      setHeroFactStep(0);
      return;
    }
    if (stage === 1 && portStep > 0) {
      setPortStep((s) => s - 1);
      return;
    }
    if (stage === 2 && sub4Step > 0) {
      setSub4Step((s) => s - 1);
      return;
    }
    if (stage === 3 && sub5Step > 0) {
      setSub5Step((s) => s - 1);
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
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`p8-s${stage}`}
          {...FADE}
          className={
            stage === 0
              ? 'w-full h-full relative flex flex-col justify-between'
              : 'w-full max-w-[1440px] mx-auto flex-1 flex flex-col justify-between gap-4'
          }
        >
          <div className={stage === 0 ? 'relative z-20 px-5 sm:px-10 lg:px-14 pt-4' : ''}>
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
          </div>

          {/* STAGE 0: Scenic Harbor & Ship Port Backdrop */}
          {stage === 0 && (
            <div className="absolute inset-0 z-10 flex flex-col justify-between overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/ship-ports.jpg`}
                alt="Coastal harbor and passenger ship"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white/92 via-white/70 to-transparent" />

              <div className="relative z-10 flex-1 flex flex-col justify-center px-7 sm:px-14 lg:px-20 max-w-3xl gap-5 pt-10">
                <span className="self-start px-4 py-1.5 rounded-full bg-sky-100/95 text-sky-900 text-sm font-extrabold inline-flex items-center gap-1.5">
                  <Anchor size={15} /> {tr('Sea Routes & Ports', 'समुद्री मार्ग और बंदरगाह', 'દરિયાઈ માર્ગ અને બંદરો')}
                </span>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {heroTitle.slice(0, typedChars)}
                  <span className="inline-block w-1 h-9 sm:h-12 bg-sky-600 ml-1 align-middle animate-pulse" />
                </h1>

                {heroFactStep >= 1 && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-2 text-lg sm:text-2xl font-bold text-slate-800">
                    <p>
                      {tr(
                        'Buses stop at bus stands, trains at stations — and ships board at a PORT!',
                        'बस बस-स्टैंड पर, रेल स्टेशन पर — और जहाज़ बंदरगाह (Port) पर रुकते हैं!',
                        'બસ બસ-સ્ટેન્ડે, ટ્રેન સ્ટેશને — અને વહાણ બંદરે (Port) થોભે છે!'
                      )}
                    </p>
                    <p className="text-sky-800 font-extrabold">
                      {tr(
                        'Let’s sail from Mumbai → Cochin → Chennai Port!',
                        'आओ मुंबई → कोच्चि → चेन्नई बंदरगाह की समुद्री दूरी मापें!',
                        'ચાલો મુંબઈ → કોચીન → ચેન્નાઈ બંદરની સફર કરીએ!'
                      )}
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          )}

          {/* STAGE 1: Interactive Sea Ports Map Story (Mumbai -> Cochin 1,083 km vs Total 2,700 km) */}
          {stage === 1 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 pb-6">
              <div className="shrink-0">
                <SeaPortsMap portStep={portStep} />
              </div>

              <div className="flex-1 max-w-xl space-y-5">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-100 text-sky-900 text-sm font-extrabold">
                  <Ship size={16} /> {tr('Sea Voyage Story', 'समुद्री यात्रा की कहानी', 'દરિયાઈ મુસાફરી')}
                </div>

                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
                  {portStep === 0
                    ? tr('Total sea route from Mumbai Port to Chennai Port is 2,700 km!', 'मुंबई से चेन्नई बंदरगाह का कुल समुद्री मार्ग 2,700 किमी है!', 'મુંબઈથી ચેન્નાઈ બંદરનો કુલ દરિયાઈ માર્ગ 2,700 કિમી છે!')
                    : portStep === 1
                      ? tr('First, the ship sails 1,083 km from Mumbai to reach Cochin Port!', 'पहले जहाज़ मुंबई से 1,083 किमी चलकर कोच्चि बंदरगाह पहुँचता है!', 'પહેલાં વહાણ મુંબઈથી 1,083 કિમી ચાલી કોચીન બંદરે પહોંચે છે!')
                      : tr('How much MORE distance left to reach Chennai? Total − Covered = 2,700 − 1,083!', 'चेन्नई पहुँचने के लिए कितनी और दूरी बाकी है? कुल − तय दूरी = 2,700 − 1,083!', 'ચેન્નાઈ પહોંચવા કેટલું અંતર બાકી? કુલ − કાપેલું = 2,700 − 1,083!')}
                </h2>

                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200">
                    <div className="text-xs font-extrabold text-sky-700">{tr('Total Route', 'कुल दूरी', 'કુલ અંતર')}</div>
                    <div className="text-2xl font-black text-sky-950 tabular-nums">2,700 km</div>
                  </div>
                  <div className={`p-4 rounded-2xl border-2 transition ${portStep >= 1 ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200 opacity-40'}`}>
                    <div className="text-xs font-extrabold text-rose-700">{tr('Reached Cochin', 'कोच्चि तक', 'કોચીન સુધી')}</div>
                    <div className="text-2xl font-black text-rose-900 tabular-nums">1,083 km</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: Worked Double-Zero Borrow Example (2,700 - 1,083 = 1,617 km) */}
          {stage === 2 && (
            <div className="flex-1 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-6">
              <div className="lg:col-span-6 flex flex-col gap-4 text-left">
                <span className="self-start px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-sm font-extrabold">
                  {tr('4-Digit Subtraction (Double Zeros!)', '4 अंकों का घटाव (दो शून्य!)', '4 અંકની બાદબાકી (બે શૂન્ય!)')}
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tabular-nums">
                  2,700 km − 1,083 km = ?
                </h2>

                <div className="space-y-2.5 text-base sm:text-lg font-bold">
                  {sub4Step >= 1 && (
                    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="px-4 py-2.5 rounded-2xl border-l-4 bg-rose-50 border-rose-500 text-rose-950">
                      {tr(
                        'Magic Borrow Chain: 7 H lends 1 → 6 H, 10 T → T lends 1 to O → 9 T & 10 O!',
                        'उधार की चेन: 7 सैकड़ा → 6 सैकड़ा, 0 दहाई → 9 दहाई, और 0 इकाई → 10 इकाई!',
                        'દસકાની ચેન: 7 સો → 6 સો, વચ્ચેના 0 → 9 દશક, અને છેલ્લો 0 → 10 એકમ!'
                      )}
                    </motion.div>
                  )}
                  {sub4Step >= 2 && (
                    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="px-4 py-2.5 rounded-2xl border-l-4 bg-sky-50 border-sky-500 text-sky-950">
                      O: 10 − 3 = 7
                    </motion.div>
                  )}
                  {sub4Step >= 3 && (
                    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="px-4 py-2.5 rounded-2xl border-l-4 bg-amber-50 border-amber-500 text-amber-950">
                      T: 9 − 8 = 1 &nbsp;|&nbsp; H: 6 − 0 = 6
                    </motion.div>
                  )}
                  {sub4Step >= 4 && (
                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="px-4 py-3 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-emerald-950 font-black">
                      Th: 2 − 1 = 1 → Remaining = 1,617 km! (Check: 1,083 + 1,617 = 2,700 ✓)
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col items-center gap-4">
                <OliveWorkedSubBox
                  headers={['Th', 'H', 'T', 'O']}
                  rowA={[2, 7, 0, 0]}
                  rowB={[1, 0, 8, 3]}
                  borrows={[null, 6, 9, 10]}
                  crossedA={[false, true, true, true]}
                  borrowTriggerStep={[99, 1, 1, 1]}
                  ansDigits={[1, 6, 1, 7]}
                  colRevealStep={[4, 3, 3, 2]}
                  step={sub4Step}
                />
                {sub4Step > 0 && (
                  <button
                    type="button"
                    onClick={() => setSub4Step(0)}
                    data-no-tap="true"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    <RotateCcw size={13} /> {tr('Replay', 'फिर देखें', 'ફરી જુઓ')}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STAGE 3: 5-Digit Highway Difference (15,150 - 10,228 = 4,922) + No-Label 613 - 154 */}
          {stage === 3 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col gap-6 items-center justify-center pb-6">
              <div className="text-center max-w-3xl space-y-1.5">
                <span className="inline-block px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 text-sm font-extrabold">
                  {tr('5-Digit Subtraction · World Longest Roads', '5 अंकों का घटाव · विश्व की सबसे लंबी सड़कें', '5 અંકની બાદબાકી · વિશ્વના સૌથી લાંબા રસ્તા')}
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tabular-nums">
                  {tr('Talon–Sagres (15,150 km) vs Cairo–Cape Town (10,228 km)', 'टैलन–साग्रेस (15,150 किमी) बनाम काहिरा–केप टाउन (10,228 किमी)', 'ટેલન (15,150 કિમી) વિ. કૈરો–કેપ ટાઉન (10,228 કિમી)')}
                </h2>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-12">
                <OliveWorkedSubBox
                  headers={['TTh', 'Th', 'H', 'T', 'O']}
                  rowA={[1, 5, 1, 5, 0]}
                  rowB={[1, 0, 2, 2, 8]}
                  borrows={[null, 4, 11, 4, 10]}
                  crossedA={[false, true, true, true, true]}
                  borrowTriggerStep={[99, 3, 3, 1, 1]}
                  ansDigits={[0, 4, 9, 2, 2]}
                  colRevealStep={[4, 4, 3, 2, 1]}
                  step={sub5Step}
                />

                {sub5Step >= 4 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-2 p-4 rounded-3xl bg-slate-50 border-2 border-slate-200"
                  >
                    <span className="text-xs font-black text-rose-700">
                      {tr('Without Labels Example (613 − 154):', 'बिना शीर्षक के उदाहरण (613 − 154):', 'H/T/O વગર ઉદાહરણ (613 − 154):')}
                    </span>
                    <OliveWorkedSubBox
                      rowA={[6, 1, 3]}
                      rowB={[1, 5, 4]}
                      borrows={[5, 10, 13]}
                      crossedA={[true, true, true]}
                      borrowTriggerStep={[0, 0, 0]}
                      ansDigits={[4, 5, 9]}
                      colRevealStep={[0, 0, 0]}
                      step={4}
                    />
                  </motion.div>
                )}
              </div>

              {sub5Step >= 4 && (
                <div className="px-5 py-2.5 rounded-full bg-emerald-100 text-emerald-900 font-black text-base sm:text-lg tabular-nums">
                  15,150 − 10,228 = 4,922 km {tr('longer!', 'अधिक लंबा!', 'વધુ લાંબો!')} ✓
                </div>
              )}
            </div>
          )}

          {/* STAGE 4: Let Us Solve Q1 (a..f) — Interactive No-Label Olive Grid + Borrow Ovals + Reset + Check + Cartoon Calculator */}
          {stage === 4 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4 w-full">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-sm font-extrabold">
                    {tr(`Let Us Solve · Q1 ${curTask.tag}`, `आओ हल करें · प्र.1 ${curTask.tag}`, `ચાલો ઉકેલીએ · પ્ર.1 ${curTask.tag}`)}
                  </span>

                  <div className="flex flex-wrap gap-1.5">
                    {SOLVE_Q1.map((q, idx) => {
                      const solved = isTaskSolved(q);
                      return (
                        <button
                          key={q.id}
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
                          1{q.tag} {solved && <Check size={12} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tabular-nums">
                  {curTask.a.toLocaleString()} − {curTask.b.toLocaleString()} = ?
                </h2>

                {/* Interactive No-Label Olive Subtraction Grid with Right-Wall Guide */}
                <div className="flex items-center">
                  <span className="text-4xl font-black text-slate-800 mr-2.5 mt-12">−</span>
                  <div className="relative bg-[#D8E2C8] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden">
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-amber-500 z-10 pointer-events-none" />

                    <div
                      style={{
                        gridTemplateColumns: `repeat(${curTask.cols}, minmax(54px, 66px))`,
                      }}
                      className="grid text-center"
                    >
                      {/* Top Interactive Borrow Ovals (ALL columns hold 1-2 digits like 10, 12, 13!) */}
                      {Array.from({ length: curTask.cols }, (_, col) => {
                        const sKey = `borrow-${col}`;
                        const arr = getSlotArr(curTask.id, sKey);
                        const isHover = dragDigit?.hover === sKey;
                        const isAct = activeSlot === sKey && arr.length === 0;
                        return (
                          <div
                            key={sKey}
                            className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-b-2 border-slate-700 py-2 px-1 flex flex-col items-center justify-center`}
                          >
                            <div
                              ref={(el) => {
                                slotRefs.current[sKey] = el;
                              }}
                              onPointerDown={() => setActiveSlot(sKey)}
                              style={{ touchAction: 'none' }}
                              className={`w-12 h-8 rounded-full border-2 flex items-center justify-center gap-0.5 cursor-pointer transition ${
                                isHover
                                  ? 'border-indigo-600 bg-indigo-100 ring-2 ring-indigo-300 scale-105'
                                  : isAct
                                    ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200'
                                    : 'border-fuchsia-600 bg-white/80'
                              }`}
                            >
                              {arr.map((digit, dIdx) => (
                                <button
                                  key={dIdx}
                                  type="button"
                                  onPointerDown={(e) => startDigitDrag(digit, sKey, e, dIdx)}
                                  style={{ touchAction: 'none' }}
                                  className="min-w-[19px] h-6 px-0.5 rounded-full bg-fuchsia-100 hover:bg-rose-100 text-sm font-black text-slate-900 flex items-center justify-center cursor-grab"
                                >
                                  {digit}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}

                      {/* Top Number A */}
                      {toPaddedDigits(curTask.a, curTask.cols).map((d, col) => (
                        <div
                          key={`na-${col}`}
                          className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-slate-500/40 h-11 flex items-center justify-center text-2xl sm:text-3xl font-bold text-slate-900`}
                        >
                          {d ?? ''}
                        </div>
                      ))}

                      {/* Bottom Number B aligned to Right Wall */}
                      {toPaddedDigits(curTask.b, curTask.cols).map((d, col) => (
                        <div
                          key={`nb-${col}`}
                          className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-slate-500/40 border-b-[2.5px] border-slate-800 h-11 flex items-center justify-center text-2xl sm:text-3xl font-bold text-slate-900`}
                        >
                          {d ?? ''}
                        </div>
                      ))}

                      {/* Interactive Answer Slots (Neutral until Check; Leading 0 or blank accepted cleanly) */}
                      {expAnsDigits.map((expD, col) => {
                        const sKey = `ans-${col}`;
                        const arr = getSlotArr(curTask.id, sKey);
                        const isColOk = isColMatch(curTask, col, expD);
                        const isHover = dragDigit?.hover === sKey;
                        const cls = isHover
                          ? 'bg-indigo-100 border-indigo-600 ring-2 ring-indigo-200 scale-105'
                          : arr.length === 0
                            ? activeSlot === sKey
                              ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-200'
                              : 'bg-white/90 border-slate-400'
                            : isCurChecked
                              ? isColOk
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                                : 'bg-rose-50 border-rose-500 text-rose-700'
                              : activeSlot === sKey
                                ? 'bg-sky-50 border-indigo-500 ring-2 ring-indigo-100'
                                : 'bg-sky-50 border-sky-500';

                        return (
                          <div
                            key={sKey}
                            className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-slate-500/40 border-b-[5px] border-double border-slate-800 h-14 flex items-center justify-center p-1`}
                          >
                            <div
                              ref={(el) => {
                                slotRefs.current[sKey] = el;
                              }}
                              onPointerDown={() => setActiveSlot(sKey)}
                              style={{ touchAction: 'none' }}
                              className={`w-full h-10 rounded border-2 px-0.5 flex items-center justify-center gap-0.5 cursor-pointer transition ${cls}`}
                            >
                              {arr.map((digit, dIdx) => (
                                <button
                                  key={dIdx}
                                  type="button"
                                  onPointerDown={(e) => startDigitDrag(digit, sKey, e, dIdx)}
                                  style={{ touchAction: 'none' }}
                                  className={`rounded-md font-black flex items-center justify-center cursor-grab active:cursor-grabbing ${
                                    arr.length === 2 ? 'w-5 h-7 text-sm bg-white border border-slate-300' : 'w-8 h-8 text-xl bg-white/85'
                                  } hover:bg-rose-50`}
                                >
                                  {digit}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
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
                  {anyAnsFilled && !curSolvedClean && (
                    <button
                      type="button"
                      onClick={() => setCheckedMap((p) => ({ ...p, [curTask.id]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {hasAnyEntry && (
                    <button
                      type="button"
                      onClick={() => resetCurrentTask(curTask.id)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {curSolvedClean && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base tabular-nums">
                        <Sparkles size={16} /> = {curTask.ans.toLocaleString()}!
                      </span>
                      <button
                        type="button"
                        onClick={() => (solveIdx < SOLVE_Q1.length - 1 ? setSolveIdx((i) => i + 1) : next())}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                      >
                        {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>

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
