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

interface SubTask {
  id: string;
  qNum: number;
  a: number;
  b: number;
  ans: number;
}

const SOLVE_Q2_TO_Q9: SubTask[] = [
  { id: 'q2', qNum: 2, a: 57, b: 11, ans: 46 },
  { id: 'q3', qNum: 3, a: 23, b: 19, ans: 4 },
  { id: 'q4', qNum: 4, a: 49, b: 21, ans: 28 },
  { id: 'q5', qNum: 5, a: 56, b: 18, ans: 38 },
  { id: 'q6', qNum: 6, a: 93, b: 35, ans: 58 },
  { id: 'q7', qNum: 7, a: 84, b: 23, ans: 61 },
  { id: 'q8', qNum: 8, a: 70, b: 43, ans: 27 },
  { id: 'q9', qNum: 9, a: 65, b: 47, ans: 18 },
];

/** 2D SVG Minibus with Animated Fuel Tank Meter (18 l -> 65 l) matching Book p.44 */
const MinibusFuelVisual: React.FC<{ step: number; refilled: boolean }> = ({ step, refilled }) => {
  const { tr } = useI18n();
  return (
    <div className="w-full max-w-[440px] flex flex-col items-center gap-4 select-none">
      <svg viewBox="0 0 380 185" className="w-full h-[170px] overflow-visible drop-shadow-sm">
        <ellipse cx="190" cy="162" rx="155" ry="11" fill="#E2E8F0" />
        {/* Body */}
        <path
          d="M 38 134 L 38 62 Q 38 42 62 42 L 280 42 Q 310 42 326 68 L 344 100 Q 348 110 348 134 Q 348 144 336 144 L 50 144 Q 38 144 38 134 Z"
          fill="#F59E0B"
          stroke="#B45309"
          strokeWidth="3.5"
        />
        {/* Windows */}
        <rect x="62" y="58" width="44" height="34" rx="6" fill="#E0F2FE" />
        <rect x="116" y="58" width="44" height="34" rx="6" fill="#E0F2FE" />
        <rect x="170" y="58" width="44" height="34" rx="6" fill="#E0F2FE" />
        <path d="M 226 58 L 298 58 L 322 94 L 226 94 Z" fill="#DBEAFE" />
        {/* Decorative Stripe */}
        <rect x="40" y="106" width="306" height="10" fill="#D97706" />

        {/* Visible Side Transparent Fuel Tank Window */}
        <defs>
          <clipPath id="busTankClip">
            <rect x="150" y="118" width="84" height="22" rx="6" />
          </clipPath>
        </defs>
        <rect x="150" y="118" width="84" height="22" rx="6" fill="#FFFFFF" stroke="#78350F" strokeWidth="2.5" />
        <g clipPath="url(#busTankClip)">
          {/* Initial 18 l fuel */}
          <rect x="150" y="118" width="24" height="22" fill="#EF4444" />
          {/* Added fuel (47 l) animates on step >= 1 */}
          <motion.rect
            x="174"
            y="118"
            height="22"
            animate={{ width: refilled ? 60 : step >= 1 ? 60 : 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            fill={refilled ? '#10B981' : '#93C5FD'}
          />
        </g>

        {/* Wheels */}
        <circle cx="102" cy="144" r="24" fill="#1E293B" />
        <circle cx="102" cy="144" r="11" fill="#CBD5E1" />
        <circle cx="284" cy="144" r="24" fill="#1E293B" />
        <circle cx="284" cy="144" r="11" fill="#CBD5E1" />
      </svg>

      {/* NCERT p.44 Diagram: [ 18 l ] ── + ? / + 47 l ──▶ [ 65 l ] */}
      <div className="flex items-center gap-3 sm:gap-4">
        <span className="px-4 py-2 rounded-2xl bg-rose-100 border-2 border-rose-300 text-rose-900 text-xl font-black tabular-nums">
          18 l
        </span>
        <div className="flex flex-col items-center">
          <span className={`text-base font-black ${refilled ? 'text-emerald-700' : 'text-indigo-700'}`}>
            {refilled ? '+ 47 l' : step >= 1 ? '+ ? l' : tr('before', 'पहले', 'પહેલાં')}
          </span>
          <div className="w-28 h-2 rounded-full bg-slate-200 overflow-hidden mt-0.5">
            <motion.div
              animate={{ width: refilled ? '100%' : step >= 1 ? '100%' : '28%' }}
              transition={{ duration: 0.7 }}
              className={`h-full ${refilled ? 'bg-emerald-500' : step >= 1 ? 'bg-indigo-400' : 'bg-rose-500'}`}
            />
          </div>
        </div>
        <motion.span
          animate={{ scale: step >= 1 ? 1 : 0.9, opacity: step >= 1 ? 1 : 0.35 }}
          className="px-4 py-2 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-emerald-900 text-xl font-black tabular-nums"
        >
          65 l
        </motion.span>
      </div>
    </div>
  );
};

/** Exact NCERT Blue T | O Worked Teaching Box (65 - 18 = 47) */
const ToWorkedSubBox: React.FC<{ a: number; b: number; step: number }> = ({ a, b, step }) => {
  const { tr } = useI18n();
  const t1 = Math.floor(a / 10);
  const o1 = a % 10;
  const t2 = Math.floor(b / 10);
  const o2 = b % 10;
  const newT = t1 - 1;
  const newO = o1 + 10;
  const ansO = newO - o2;
  const ansT = newT - t2;

  return (
    <div className="relative flex flex-col items-center select-none">
      <div className="flex items-center">
        <span className="text-4xl font-black text-slate-800 mr-3 mt-16">−</span>
        <div className="bg-[#CFE2EA] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden">
          <div className="grid grid-cols-2 text-center w-[224px] sm:w-[250px]">
            {/* T | O Headers + Purple Regroup Ovals */}
            <div className="border-r-2 border-b-2 border-slate-800 py-2.5 flex flex-col items-center gap-1.5">
              <span className="text-xl sm:text-2xl font-black text-slate-900">T</span>
              <div className="w-16 h-10 rounded-full border-2 border-fuchsia-600 bg-white/75 flex items-center justify-center">
                {step >= 1 && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-2xl font-black text-slate-900">
                    {newT}
                  </motion.span>
                )}
              </div>
            </div>

            <div className="border-b-2 border-slate-800 py-2.5 flex flex-col items-center gap-1.5">
              <span className="text-xl sm:text-2xl font-black text-slate-900">O</span>
              <div className="w-16 h-10 rounded-full border-2 border-fuchsia-600 bg-white/75 flex items-center justify-center">
                {step >= 1 && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-2xl font-black text-slate-900">
                    {newO}
                  </motion.span>
                )}
              </div>
            </div>

            {/* Top number with red slash on step >= 1 */}
            <div className="border-r-2 border-slate-800 h-14 flex items-center justify-center">
              <span className={`relative text-3xl font-bold ${step >= 1 ? 'text-slate-500' : 'text-slate-900'}`}>
                {t1}
                {step >= 1 && (
                  <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="w-8 h-[2.5px] bg-rose-600 -rotate-45 block" />
                  </span>
                )}
              </span>
            </div>
            <div className="h-14 flex items-center justify-center">
              <span className={`relative text-3xl font-bold ${step >= 1 ? 'text-slate-500' : 'text-slate-900'}`}>
                {o1}
                {step >= 1 && (
                  <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="w-8 h-[2.5px] bg-rose-600 -rotate-45 block" />
                  </span>
                )}
              </span>
            </div>

            {/* Bottom subtracted number */}
            <div className="border-r-2 border-b-[2.5px] border-slate-800 h-14 flex items-center justify-center text-3xl font-bold text-slate-900">
              {t2}
            </div>
            <div className="border-b-[2.5px] border-slate-800 h-14 flex items-center justify-center text-3xl font-bold text-slate-900">
              {o2}
            </div>

            {/* Answer boxes */}
            <div className="border-r-2 border-b-[5px] border-double border-slate-800 h-16 flex items-center justify-center p-1.5">
              {step >= 3 ? (
                <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-3xl font-black text-emerald-800">
                  {ansT}
                </motion.span>
              ) : (
                <div className="w-full h-11 rounded border border-slate-500/70 bg-white/80" />
              )}
            </div>
            <div className="border-b-[5px] border-double border-slate-800 h-16 flex items-center justify-center p-1.5">
              {step >= 2 ? (
                <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-3xl font-black text-slate-900">
                  {ansO}
                </motion.span>
              ) : (
                <div className="w-full h-11 rounded border border-slate-500/70 bg-white/80" />
              )}
            </div>
          </div>
        </div>
      </div>

      {step >= 1 && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-2.5 text-sm font-extrabold text-rose-600">
          {tr('Regroup: 1 Ten = 10 Ones ↑', 'पुनर्समूहन: 1 दहाई = 10 इकाई ↑', 'પુનઃસમૂહ: 1 દશક = 10 એકમ ↑')}
        </motion.div>
      )}
    </div>
  );
};

/** Cute Chunky Cartoony Calculator for Checking Addition / Subtraction */
const CartoonCalculator: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [firstOp, setFirstOp] = useState<number | null>(null);
  const [pendingOp, setPendingOp] = useState<'+' | '−' | null>(null);
  const [freshInput, setFreshInput] = useState(true);

  const pressDigit = (d: string) => {
    if (freshInput || display === '0') {
      setDisplay(d);
      setFreshInput(false);
    } else if (display.length < 7) {
      setDisplay(display + d);
    }
  };

  const pressOp = (op: '+' | '−') => {
    const cur = Number(display) || 0;
    if (firstOp !== null && pendingOp && !freshInput) {
      const res = pendingOp === '+' ? firstOp + cur : firstOp - cur;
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
    const res = pendingOp === '+' ? firstOp + cur : firstOp - cur;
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

      <div className="relative z-10 w-[248px] p-4 rounded-[34px] bg-[#FFE680] border-4 border-amber-600 border-b-[10px] shadow-xl">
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
          <button type="button" onClick={() => setDisplay((d) => (d.length > 1 ? d.slice(0, -1) : '0'))} className="h-9 rounded-2xl bg-orange-200 hover:bg-orange-300 border-2 border-orange-400 border-b-4 text-orange-950 flex items-center justify-center cursor-pointer active:translate-y-0.5 transition" aria-label="Backspace">
            <Delete size={15} />
          </button>

          <button type="button" onClick={() => pressDigit('0')} className="col-span-2 h-9 rounded-2xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer active:translate-y-0.5 transition">
            0
          </button>
          <button type="button" onClick={pressEq} className="col-span-2 h-9 rounded-2xl bg-emerald-400 hover:bg-emerald-500 border-2 border-emerald-600 border-b-4 text-emerald-950 text-xl font-black cursor-pointer active:translate-y-0.5 transition">
            =
          </button>
        </div>
      </div>
    </div>
  );
};

// Stages:
// 0: Mascot Hook ("Let's Learn: More Fuel Arithmetic")
// 1: Minibus Fuel Story Visual (18 l -> 65 l)
// 2: Worked Example 65 - 18 in NCERT T | O Box (Tap-by-tap)
// 3: Q1 Try This (82 - 37) Interactive T | O Box + Digit Tray + Check + Cartoon Calculator
// 4: Let Us Solve Q2..Q9 Interactive T | O Boxes + Digit Tray + Check + Cartoon Calculator
const TOTAL_STEPS = 5;

export const Page4: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 1: 0 = 18 l before, 1 = 65 l after
  const [busStoryStep, setBusStoryStep] = useState(0);
  // Stage 2: 0..3 worked steps on 65 - 18
  const [workedStep, setWorkedStep] = useState(0);

  // Interactive Subtraction State (Stage 3 = 'q1' 82-37; Stage 4 = Q2..Q9)
  type BoxCol = 'bt' | 'bo' | 't' | 'o';
  type BoxState = { bt: number[]; bo: number[]; t: number[]; o: number[] };
  const EMPTY_BOX: BoxState = { bt: [], bo: [], t: [], o: [] };

  const [solveIdx, setSolveIdx] = useState(0);
  const [borrowedMap, setBorrowedMap] = useState<Record<string, boolean>>({});
  const [digitMap, setDigitMap] = useState<Record<string, BoxState>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [activeCol, setActiveCol] = useState<BoxCol>('o');

  // Bulletproof Ref-backed Drag & Drop (Supports 1-2 digits per box & zero accidental page skip!)
  interface DigitDrag {
    val: number;
    origin: 'tray' | BoxCol;
    originIdx?: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    hover: BoxCol | null;
  }
  const [dragDigit, setDragDigit] = useState<DigitDrag | null>(null);
  const dragRef = useRef<DigitDrag | null>(null);
  const suppressTapUntilRef = useRef<number>(0);

  const btBoxRef = useRef<HTMLDivElement | null>(null);
  const boBoxRef = useRef<HTMLDivElement | null>(null);
  const tBoxRef = useRef<HTMLDivElement | null>(null);
  const oBoxRef = useRef<HTMLDivElement | null>(null);

  const curInteractive: SubTask | null =
    stage === 3 ? { id: 'q1', qNum: 1, a: 82, b: 37, ans: 45 } : stage === 4 ? SOLVE_Q2_TO_Q9[solveIdx] : null;

  const curId = curInteractive?.id ?? '';
  const curDigits = digitMap[curId] ?? EMPTY_BOX;
  const isBorrowed = Boolean(borrowedMap[curId]);
  const isChecked = Boolean(checkedMap[curId]);

  const needsBorrow = curInteractive ? curInteractive.a % 10 < curInteractive.b % 10 : false;
  const expectedT = curInteractive ? Math.floor(curInteractive.ans / 10) : 0;
  const expectedO = curInteractive ? curInteractive.ans % 10 : 0;

  const evalBox = (digits: number[]): number | null => (digits.length > 0 ? Number(digits.join('')) : null);
  const isTaskSolvedClean = (task: SubTask): boolean => {
    if (!checkedMap[task.id]) return false;
    const box = digitMap[task.id] ?? EMPTY_BOX;
    const expT = Math.floor(task.ans / 10);
    const expO = task.ans % 10;
    const tVal = evalBox(box.t);
    const oVal = evalBox(box.o);
    const tRight = expT === 0 ? box.t.length === 0 || tVal === 0 : tVal === expT;
    const oRight = oVal === expO;
    return tRight && oRight;
  };

  const tVal = evalBox(curDigits.t);
  const oVal = evalBox(curDigits.o);
  const tOk = expectedT === 0 ? curDigits.t.length === 0 || tVal === 0 : tVal === expectedT;
  const oOk = oVal === expectedO;
  const curSolvedClean = Boolean(curInteractive && isChecked && tOk && oOk);
  const hasAnyEntry = Boolean(
    curDigits.bt.length > 0 ||
      curDigits.bo.length > 0 ||
      curDigits.t.length > 0 ||
      curDigits.o.length > 0 ||
      isBorrowed ||
      isChecked
  );
  const allStage4Solved = SOLVE_Q2_TO_Q9.every(isTaskSolvedClean);

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    setActiveCol('o');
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
        workedStep === 3 ? 'dance' : 'curious',
        workedStep === 0
          ? tr('5 is smaller than 8! Tap anywhere to regroup 1 Ten = 10 Ones.', '5, 8 से छोटा है! 1 दहाई = 10 इकाई उधार लेने के लिए टैप करें।', '5 એ 8 થી નાનો છે! 1 દશક = 10 એકમ લેવા ટેપ કરો.')
          : workedStep === 1
            ? tr('Now subtract Ones: 15 − 8 = ? Tap to see!', 'अब इकाई घटाएँ: 15 − 8 = ? देखने के लिए टैप करें!', 'હવે એકમ બાદ કરો: 15 − 8 = ? જોવા ટેપ કરો!')
            : workedStep === 2
              ? tr('Great! Tap once more to subtract Tens (5 − 1) and check!', 'बढ़िया! दहाई घटाने (5 − 1) और जाँच के लिए टैप करें!', 'સરસ! દશક બાદ કરવા (5 − 1) અને ચકાસવા ટેપ કરો!')
              : tr('65 − 18 = 47 l! Check: 18 + 47 = 65!', '65 − 18 = 47 लीटर! जाँच: 18 + 47 = 65!', '65 − 18 = 47 લિટર! ચકાસણી: 18 + 47 = 65!')
      );
    } else if (curInteractive) {
      if (isChecked) {
        setMascot(
          curSolvedClean ? 'dance' : 'thinking',
          curSolvedClean
            ? tr(`Awesome! ${curInteractive.a} − ${curInteractive.b} = ${curInteractive.ans}!`, `शानदार! ${curInteractive.a} − ${curInteractive.b} = ${curInteractive.ans}!`, `અદ્ભુત! ${curInteractive.a} − ${curInteractive.b} = ${curInteractive.ans}!`)
            : tr('Check the red box! Tap or drag a wrong digit out, or tap Reset!', 'लाल बॉक्स को बाहर खींचें या Reset दबाकर दोबारा हल करें!', 'લાલ ખાનામાંથી અંક બહાર ખેંચો અથવા Reset દબાવો!')
        );
      } else if (needsBorrow && !isBorrowed) {
        setMascot(
          'curious',
          tr('Top Ones is smaller! Tap "Regroup 1 Ten" first, then fill O and T!', 'ऊपर की इकाई छोटी है! पहले "1 दहाई उधार लें" दबाएँ, फिर O और T भरें!', 'ઉપરનો એકમ નાનો છે! પહેલાં "1 દશક લો" દબાવો, પછી O અને T ભરો!')
        );
      } else {
        setMascot(
          'happy',
          tr('Drag or tap digits into any box (up to 2 digits fit!). Tap Reset anytime to clear.', 'किसी भी बॉक्स में 1 या 2 अंक रखें। साफ़ करने के लिए Reset दबाएँ।', 'કોઈપણ ખાનામાં 1 કે 2 અંક મૂકો. સાફ કરવા Reset દબાવો.')
        );
      }
    }
  }, [stage, workedStep, curInteractive, isChecked, curSolvedClean, needsBorrow, isBorrowed, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === 4 && (curSolvedClean || allStage4Solved)) {
      markCompleted('page-4');
    }
  }, [stage, curSolvedClean, allStage4Solved, markCompleted]);

  const appendDigitToBox = (taskId: string, col: BoxCol, val: number) => {
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setDigitMap((prev) => {
      const cur = prev[taskId] ?? EMPTY_BOX;
      const arr = cur[col];
      const nextArr = arr.length < 2 ? [...arr, val] : [arr[0], val];
      const updated = { ...cur, [col]: nextArr };
      if (col === 'o' && updated.t.length === 0) setActiveCol('t');
      else if (col === 't' && updated.o.length === 0) setActiveCol('o');
      return { ...prev, [taskId]: updated };
    });
  };

  const removeDigitFromBox = (taskId: string, col: BoxCol, idx: number) => {
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setDigitMap((prev) => {
      const cur = prev[taskId] ?? EMPTY_BOX;
      const nextArr = cur[col].filter((_, i) => i !== idx);
      setActiveCol(col);
      return { ...prev, [taskId]: { ...cur, [col]: nextArr } };
    });
  };

  const moveDigitBetweenBoxes = (taskId: string, fromCol: BoxCol, fromIdx: number, toCol: BoxCol, val: number) => {
    if (fromCol === toCol) return;
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setDigitMap((prev) => {
      const cur = prev[taskId] ?? EMPTY_BOX;
      const srcArr = cur[fromCol].filter((_, i) => i !== fromIdx);
      const dstArr = cur[toCol];
      const nextDst = dstArr.length < 2 ? [...dstArr, val] : [dstArr[0], val];
      return { ...prev, [taskId]: { ...cur, [fromCol]: srcArr, [toCol]: nextDst } };
    });
  };

  const resetCurrentTask = (taskId: string) => {
    suppressTapUntilRef.current = Date.now() + 300;
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setBorrowedMap((p) => ({ ...p, [taskId]: false }));
    setDigitMap((p) => ({ ...p, [taskId]: EMPTY_BOX }));
    setActiveCol('o');
  };

  const handlerRef = useRef({ curId, activeCol, appendDigitToBox, removeDigitFromBox, moveDigitBetweenBoxes });
  handlerRef.current = { curId, activeCol, appendDigitToBox, removeDigitFromBox, moveDigitBetweenBoxes };

  const startDigitDrag = (val: number, origin: 'tray' | BoxCol, e: React.PointerEvent, originIdx?: number) => {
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

    const isHit = (el: HTMLElement | null, cx: number, cy: number) => {
      const r = el?.getBoundingClientRect();
      if (!r) return false;
      const pad = 8;
      return cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad;
    };

    const detectHover = (cx: number, cy: number): BoxCol | null => {
      if (isHit(oBoxRef.current, cx, cy)) return 'o';
      if (isHit(tBoxRef.current, cx, cy)) return 't';
      if (isHit(boBoxRef.current, cx, cy)) return 'bo';
      if (isHit(btBoxRef.current, cx, cy)) return 'bt';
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

      const {
        curId: taskNow,
        activeCol: colNow,
        appendDigitToBox: addDigit,
        removeDigitFromBox: rmDigit,
        moveDigitBetweenBoxes: mvDigit,
      } = handlerRef.current;
      if (!taskNow) return;

      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      const hit = detectHover(e.clientX, e.clientY);

      if (dist < 7) {
        if (d.origin === 'tray') {
          addDigit(taskNow, colNow, d.val);
        } else if (d.originIdx !== undefined) {
          rmDigit(taskNow, d.origin, d.originIdx);
        }
      } else {
        if (hit) {
          if (d.origin === 'tray') {
            addDigit(taskNow, hit, d.val);
          } else if (d.origin !== hit && d.originIdx !== undefined) {
            mvDigit(taskNow, d.origin, d.originIdx, hit, d.val);
          }
        } else if (d.origin !== 'tray' && d.originIdx !== undefined) {
          rmDigit(taskNow, d.origin, d.originIdx);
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
      ? tr('Regroup 6 Tens + 5 Ones → 5 Tens + 15 Ones. Then 15 − 8 = 7, 5 − 1 = 4.', '6 दहाई + 5 इकाई → 5 दहाई + 15 इकाई। फिर 15 − 8 = 7, 5 − 1 = 4।', '6 દશક + 5 એકમ → 5 દશક + 15 એકમ. પછી 15 − 8 = 7, 5 − 1 = 4.')
      : curInteractive
        ? needsBorrow
          ? tr(`Borrow 1 Ten so ${curInteractive.a % 10} becomes ${(curInteractive.a % 10) + 10}, then subtract ${curInteractive.b}!`, `1 दहाई उधार लेकर ${curInteractive.a % 10} को ${(curInteractive.a % 10) + 10} बनाएँ, फिर ${curInteractive.b} घटाएँ!`, `1 દશક લઈ ${curInteractive.a % 10} ને ${(curInteractive.a % 10) + 10} બનાવો, પછી ${curInteractive.b} બાદ કરો!`)
          : tr(`No regrouping needed! Subtract Ones (${curInteractive.a % 10} − ${curInteractive.b % 10}) and Tens directly!`, `उधार की ज़रूरत नहीं! सीधे इकाई और दहाई घटाएँ!`, `દસકાની જરૂર નથી! સીધા એકમ અને દશક બાદ કરો!`)
        : '';

  const answerText =
    stage === 2
      ? '65 l − 18 l = 47 l'
      : curInteractive
        ? `${curInteractive.a} − ${curInteractive.b} = ${curInteractive.ans}`
        : '';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-4');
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
      if (busStoryStep < 1) setBusStoryStep(1);
      else next();
      return;
    }
    if (stage === 2) {
      if (workedStep < 3) setWorkedStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 4) {
      if (solveIdx < SOLVE_Q2_TO_Q9.length - 1) setSolveIdx((i) => i + 1);
      else next();
      return;
    }
    next();
  };

  const handleDoubleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 1 && busStoryStep > 0) {
      setBusStoryStep(0);
      return;
    }
    if (stage === 2 && workedStep > 0) {
      setWorkedStep((s) => s - 1);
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
          key={`p4-s${stage}`}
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
              <div className="max-w-xl text-center md:text-left space-y-4">
                <span className="inline-block px-4 py-1.5 rounded-full bg-rose-100 text-rose-800 text-sm font-extrabold">
                  {tr('Let’s Learn', 'आओ सीखें', 'ચાલો શીખીએ')}
                </span>
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {tr('More Fuel Arithmetic', 'और ईंधन गणित (घटाव)', 'વધુ ઈંધણ ગણિત (બાદબાકી)')}
                </h1>
              </div>
            </div>
          )}

          {/* STAGE 1: Minibus Fuel Meter Visual Story (18 l -> 65 l) */}
          {stage === 1 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16 pb-8">
              <div className="shrink-0">
                <MinibusFuelVisual step={busStoryStep} refilled={false} />
              </div>

              <div className="max-w-xl text-center lg:text-left space-y-5">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
                  {busStoryStep === 0
                    ? tr('A minibus has 18 l of fuel left.', 'एक मिनीबस में 18 लीटर ईंधन बचा है।', 'એક મિનીબસમાં 18 લિટર ઈંધણ બાકી છે.')
                    : tr('After refuelling, the meter shows 65 l!', 'ईंधन भरवाने के बाद मीटर 65 लीटर दिखाता है!', 'ઈંધણ ભરાવ્યા પછી મીટર 65 લિટર બતાવે છે!')}
                </h2>

                {busStoryStep === 1 && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xl sm:text-2xl font-bold text-indigo-700 leading-snug"
                  >
                    {tr(
                      'How much fuel was filled? To find the missing jump from 18 l to 65 l, we subtract: 65 l − 18 l!',
                      'टैंक में कितना ईंधन भरा गया? 18 से 65 तक का फ़र्क़ निकालने के लिए घटाते हैं: 65 l − 18 l!',
                      'ટાંકીમાં કેટલું ઈંધણ ભરાયું? 18 થી 65 નો તફાવત શોધવા બાદબાકી કરીએ: 65 l − 18 l!'
                    )}
                  </motion.p>
                )}
              </div>
            </div>
          )}

          {/* STAGE 2: Worked Example (65 - 18) in Exact NCERT T | O Box */}
          {stage === 2 && (
            <div className="flex-1 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-6">
              <div className="lg:col-span-6 flex flex-col gap-5 text-left">
                <span className="self-start px-3.5 py-1 rounded-full bg-rose-100 text-rose-800 text-sm font-extrabold">
                  {tr('More Fuel Arithmetic · 65 l − 18 l', 'और ईंधन गणित · 65 l − 18 l', 'વધુ ઈંધણ ગણિત · 65 l − 18 l')}
                </span>

                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-snug">
                  {tr('Find how much fuel was filled: 65 − 18', 'भरे गए ईंधन की मात्रा निकालें: 65 − 18', 'ભરાયેલા ઈંધણનું માપ શોધો: 65 − 18')}
                </h2>

                <div className="space-y-3 text-lg font-bold">
                  {workedStep >= 1 && (
                    <motion.div
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`px-4 py-3 rounded-2xl border-l-4 ${
                        workedStep === 1 ? 'bg-rose-50 border-rose-500 text-rose-900' : 'bg-slate-50 border-slate-300 text-slate-600'
                      }`}
                    >
                      5 &lt; 8!{' '}
                      {tr(
                        'Borrow 1 Ten = 10 Ones → 65 becomes 5 Tens and 15 Ones!',
                        '1 दहाई = 10 इकाई उधार लें → 65 बनता है 5 दहाई और 15 इकाई!',
                        '1 દશક = 10 એકમ લો → 65 બને છે 5 દશક અને 15 એકમ!'
                      )}
                    </motion.div>
                  )}

                  {workedStep >= 2 && (
                    <motion.div
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`px-4 py-3 rounded-2xl border-l-4 ${
                        workedStep === 2 ? 'bg-indigo-50 border-indigo-600 text-indigo-950' : 'bg-slate-50 border-slate-300 text-slate-600'
                      }`}
                    >
                      <span className="text-2xl font-black tabular-nums">15 − 8 = 7</span>{' '}
                      {tr('placed in Ones (O)!', 'इकाई (O) में रखा!', 'એકમ (O) માં મૂક્યા!')}
                    </motion.div>
                  )}

                  {workedStep >= 3 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-emerald-900"
                    >
                      <div>
                        <div className="text-2xl font-black tabular-nums">5 − 1 = 4 → 65 − 18 = 47 l</div>
                        <div className="text-sm font-extrabold text-emerald-700 mt-0.5">
                          {tr('Check: Is 18 + 47 = 65? Yes ✓', 'जाँच: क्या 18 + 47 = 65 है? हाँ ✓', 'ચકાસણી: શું 18 + 47 = 65 થાય? હા ✓')}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          next();
                        }}
                        data-no-tap="true"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-emerald-600 text-white text-sm font-extrabold cursor-pointer transition"
                      >
                        {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={16} />
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col items-center justify-center gap-4">
                <ToWorkedSubBox a={65} b={18} step={workedStep} />
                {workedStep > 0 && (
                  <button
                    type="button"
                    onClick={() => setWorkedStep(0)}
                    data-no-tap="true"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    <RotateCcw size={13} /> {tr('Replay', 'फिर देखें', 'ફરી જુઓ')}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STAGES 3 & 4: Interactive Q1 (82 - 37) and Let Us Solve Q2..Q9 + Digit Tray + Check + Reset + Cartoon Calculator */}
          {curInteractive && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 pb-6">
              {/* Left & Center: Question + Interactive NCERT T | O Box + 0..9 Tray + Check/Reset */}
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-sm font-extrabold">
                    {tr(`Let Us Solve · Q${curInteractive.qNum}`, `आओ हल करें · प्रश्न ${curInteractive.qNum}`, `ચાલો ઉકેલીએ · પ્રશ્ન ${curInteractive.qNum}`)}
                  </span>

                  {stage === 4 && (
                    <div className="flex flex-wrap gap-1.5">
                      {SOLVE_Q2_TO_Q9.map((q, idx) => {
                        const solved = isTaskSolvedClean(q);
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
                            Q{q.qNum} {solved && <Check size={12} />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 text-center lg:text-left">
                  {stage === 3
                    ? tr('What is the difference between 82 and 37?', '82 और 37 का अंतर क्या है?', '82 અને 37 નો તફાવત શું છે?')
                    : `${curInteractive.a} − ${curInteractive.b} = ?`}
                </h2>

                {/* Interactive NCERT Blue T | O Box + Regroup Button */}
                <div className="flex flex-wrap items-center justify-center gap-6">
                  <div className="flex items-center">
                    <span className="text-4xl font-black text-slate-800 mr-3 mt-16">−</span>
                    <div className="bg-[#CFE2EA] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden">
                      <div className="grid grid-cols-2 text-center w-[224px] sm:w-[248px]">
                        {/* Headers + Interactive Purple Ovals (bt, bo) supporting 1-2 digits */}
                        {(['bt', 'bo'] as const).map((col) => {
                          const arr = curDigits[col];
                          const isHover = dragDigit?.hover === col;
                          const isAct = activeCol === col && arr.length === 0;
                          return (
                            <div
                              key={col}
                              className={`${col === 'bt' ? 'border-r-2' : ''} border-b-2 border-slate-800 py-2 flex flex-col items-center gap-1.5`}
                            >
                              <span className="text-xl font-black text-slate-900">{col === 'bt' ? 'T' : 'O'}</span>
                              <div
                                ref={col === 'bt' ? btBoxRef : boBoxRef}
                                onPointerDown={() => setActiveCol(col)}
                                style={{ touchAction: 'none' }}
                                className={`w-[72px] h-9 rounded-full border-2 flex items-center justify-center gap-0.5 px-1 cursor-pointer transition ${
                                  isHover
                                    ? 'border-indigo-600 bg-indigo-100 ring-2 ring-indigo-300 scale-105'
                                    : isAct
                                      ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200'
                                      : 'border-fuchsia-600 bg-white/80'
                                }`}
                              >
                                {arr.map((digit, dIdx) => (
                                  <button
                                    key={`${col}-${dIdx}`}
                                    type="button"
                                    onPointerDown={(e) => startDigitDrag(digit, col, e, dIdx)}
                                    style={{ touchAction: 'none' }}
                                    className="min-w-[24px] h-6 px-1 rounded-full bg-fuchsia-100 hover:bg-rose-100 text-base font-black text-slate-900 flex items-center justify-center cursor-grab active:cursor-grabbing leading-none"
                                  >
                                    {digit}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })}

                        {/* Top Digits */}
                        <div className="border-r-2 border-slate-800 h-12 flex items-center justify-center">
                          <span className={`relative text-3xl font-bold ${isBorrowed ? 'text-slate-500' : 'text-slate-900'}`}>
                            {Math.floor(curInteractive.a / 10)}
                            {isBorrowed && (
                              <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <span className="w-8 h-[2px] bg-rose-600 -rotate-45 block" />
                              </span>
                            )}
                          </span>
                        </div>
                        <div className="h-12 flex items-center justify-center">
                          <span className={`relative text-3xl font-bold ${isBorrowed ? 'text-slate-500' : 'text-slate-900'}`}>
                            {curInteractive.a % 10}
                            {isBorrowed && (
                              <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <span className="w-8 h-[2px] bg-rose-600 -rotate-45 block" />
                              </span>
                            )}
                          </span>
                        </div>

                        {/* Bottom Digits */}
                        <div className="border-r-2 border-b-[2.5px] border-slate-800 h-12 flex items-center justify-center text-3xl font-bold text-slate-900">
                          {Math.floor(curInteractive.b / 10)}
                        </div>
                        <div className="border-b-[2.5px] border-slate-800 h-12 flex items-center justify-center text-3xl font-bold text-slate-900">
                          {curInteractive.b % 10}
                        </div>

                        {/* Interactive Answer Slots: T & O (Supports 1-2 digits per box, Neutral until Check!) */}
                        {(['t', 'o'] as const).map((col) => {
                          const arr = curDigits[col];
                          const isColOk = col === 't' ? tOk : oOk;
                          const isHover = dragDigit?.hover === col;
                          const cls = isHover
                            ? 'bg-indigo-100 border-indigo-600 text-indigo-800 ring-3 ring-indigo-200 scale-105'
                            : arr.length === 0
                              ? activeCol === col
                                ? 'bg-indigo-50 border-indigo-600 text-indigo-500 ring-2 ring-indigo-200'
                                : 'bg-white/90 border-slate-400 text-slate-400'
                              : isChecked
                                ? isColOk
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                                  : 'bg-rose-50 border-rose-500 text-rose-700'
                                : activeCol === col
                                  ? 'bg-sky-50 border-indigo-500 text-slate-900 ring-2 ring-indigo-100'
                                  : 'bg-sky-50 border-sky-500 text-slate-900';

                          return (
                            <div
                              key={col}
                              className={`${col === 't' ? 'border-r-2' : ''} border-b-[5px] border-double border-slate-800 h-16 flex items-center justify-center p-1.5`}
                            >
                              <div
                                ref={col === 't' ? tBoxRef : oBoxRef}
                                onPointerDown={() => setActiveCol(col)}
                                style={{ touchAction: 'none' }}
                                className={`w-full h-11 rounded border-2 px-1 flex items-center justify-center gap-1 cursor-pointer transition ${cls}`}
                              >
                                {arr.map((digit, dIdx) => (
                                  <button
                                    key={`${col}-${dIdx}`}
                                    type="button"
                                    onPointerDown={(e) => startDigitDrag(digit, col, e, dIdx)}
                                    style={{ touchAction: 'none' }}
                                    className={`rounded-lg font-black flex items-center justify-center cursor-grab active:cursor-grabbing leading-none transition ${
                                      arr.length === 2 ? 'w-7 h-8 text-lg bg-white/85 border border-slate-300 shadow-2xs' : 'w-9 h-9 text-2xl bg-white/80'
                                    } hover:bg-rose-50`}
                                  >
                                    {digit}
                                  </button>
                                ))}
                                {isChecked && arr.length > 0 && (isColOk ? <Check size={14} className="shrink-0" /> : <X size={14} className="shrink-0" />)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Regroup 1 Ten -> 10 Ones Button */}
                  {needsBorrow && (
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const nextBorrow = !isBorrowed;
                          setBorrowedMap((p) => ({ ...p, [curInteractive.id]: nextBorrow }));
                          setCheckedMap((p) => ({ ...p, [curInteractive.id]: false }));
                          setDigitMap((prev) => {
                            const cur = prev[curInteractive.id] ?? EMPTY_BOX;
                            return {
                              ...prev,
                              [curInteractive.id]: {
                                ...cur,
                                bt: nextBorrow ? [Math.floor(curInteractive.a / 10) - 1] : [],
                                bo: nextBorrow ? [1, curInteractive.a % 10] : [],
                              },
                            };
                          });
                        }}
                        className={`px-4 py-2.5 rounded-2xl border-2 text-sm font-extrabold cursor-pointer transition ${
                          isBorrowed
                            ? 'bg-rose-50 border-rose-300 text-rose-800'
                            : 'bg-amber-100 hover:bg-amber-200 border-amber-400 text-amber-950 shadow-xs'
                        }`}
                      >
                        {isBorrowed
                          ? tr('1 Ten = 10 Ones ✓', '1 दहाई = 10 इकाई ✓', '1 દશક = 10 એકમ ✓')
                          : tr('Regroup (1 Ten = 10 Ones)', 'उधार लें (1 दहाई = 10 इकाई)', 'દસકો લો (1 દશક = 10 એકમ)')}
                      </button>
                      {stage === 3 && (
                        <span className="text-xs font-extrabold text-rose-600 max-w-[190px]">
                          {tr(`Check your answer on the calculator: Is 37 + ____ = 82?`, `कैलकुलेटर से जाँचें: क्या 37 + ____ = 82?`, `કેલ્ક્યુલેટરથી ચકાસો: શું 37 + ____ = 82?`)}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* 0..9 Number Digit Tray (Drag or Tap into ANY box/oval — up to 2 digits fit!) */}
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

                {/* Check Answer + Reset Buttons -> Reveals Green/Red -> Next */}
                <div className="flex flex-wrap items-center gap-3">
                  {(curDigits.t.length > 0 || curDigits.o.length > 0) && !curSolvedClean && (
                    <button
                      type="button"
                      onClick={() => setCheckedMap((p) => ({ ...p, [curInteractive.id]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {hasAnyEntry && (
                    <button
                      type="button"
                      onClick={() => resetCurrentTask(curInteractive.id)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {curSolvedClean && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base tabular-nums">
                        <Sparkles size={16} />
                        {curInteractive.a} − {curInteractive.b} = {curInteractive.ans} ({curInteractive.b} + {curInteractive.ans} = {curInteractive.a})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (stage === 4 && solveIdx < SOLVE_Q2_TO_Q9.length - 1) {
                            setSolveIdx((i) => i + 1);
                          } else {
                            next();
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                      >
                        {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Right: Cute Cartoony Side Calculator */}
              <div className="flex flex-col items-center">
                <CartoonCalculator />
              </div>
            </div>
          )}

          {/* Floating Drag Ghost for Digits */}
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
