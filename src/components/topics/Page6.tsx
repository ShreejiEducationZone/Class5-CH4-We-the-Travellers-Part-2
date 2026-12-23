import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Delete, MapPin, RotateCcw, Sparkles, X } from 'lucide-react';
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

interface AddTask {
  id: string;
  tag: string;
  a: number;
  b: number;
  ans: number;
  cols: number;
}

const SOLVE_Q1: AddTask[] = [
  { id: 'a', tag: '(a)', a: 238, b: 367, ans: 605, cols: 3 },
  { id: 'b', tag: '(b)', a: 1234, b: 12345, ans: 13579, cols: 5 },
  { id: 'c', tag: '(c)', a: 12, b: 123, ans: 135, cols: 3 },
  { id: 'd', tag: '(d)', a: 46120, b: 12890, ans: 59010, cols: 5 },
  { id: 'e', tag: '(e)', a: 878, b: 8789, ans: 9667, cols: 4 },
  { id: 'f', tag: '(f)', a: 1749, b: 17490, ans: 19239, cols: 5 },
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

/** Exact NCERT Lavender Place-Value Worked Box (matches p.47 4-digit & 5-digit!) */
const LavenderWorkedAddBox: React.FC<{
  headers: string[];
  rowA: number[];
  rowB: number[];
  carries: (number | null)[]; // length cols, carry shown at col when step reaches its trigger
  carryTriggerSteps: number[]; // step >= trigger shows carry oval at col
  ansDigits: number[];
  rawSums: (number | null)[]; // >9 raw 2-digit values with crossed 1 (e.g. 11, 17, 10)
  colRevealStep: number[]; // right-to-left step needed to reveal column result
  step: number;
}> = ({ headers, rowA, rowB, carries, carryTriggerSteps, ansDigits, rawSums, colRevealStep, step }) => {
  const cols = headers.length;
  const gridColsCls = cols === 4 ? 'grid-cols-4 w-[280px] sm:w-[320px]' : 'grid-cols-5 w-[315px] sm:w-[365px]';

  return (
    <div className="flex items-center select-none">
      <span className="text-4xl font-black text-slate-800 mr-2.5 mt-14">+</span>
      <div className="bg-[#E9DCE8] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden">
        <div className={`grid ${gridColsCls} text-center`}>
          {/* Headers + Carry Ovals */}
          {headers.map((h, col) => {
            const hasCarry = carries[col] !== null;
            const showCarry = hasCarry && step >= carryTriggerSteps[col];
            return (
              <div
                key={h}
                className={`${col < cols - 1 ? 'border-r-2' : ''} border-b-2 border-slate-800 py-2 flex flex-col items-center gap-1`}
              >
                <span className="text-base sm:text-xl font-black text-slate-900">{h}</span>
                {col < cols - 1 ? (
                  <div className="w-11 sm:w-12 h-8 rounded-full border-2 border-fuchsia-600 bg-white/75 flex items-center justify-center">
                    {showCarry && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-lg sm:text-xl font-black text-slate-900">
                        {carries[col]}
                      </motion.span>
                    )}
                  </div>
                ) : (
                  <div className="h-8" />
                )}
              </div>
            );
          })}

          {/* Row A */}
          {rowA.map((d, col) => (
            <div
              key={`a-${col}`}
              className={`${col < cols - 1 ? 'border-r-2' : ''} border-slate-800 h-11 sm:h-12 flex items-center justify-center text-2xl sm:text-3xl font-bold text-slate-900`}
            >
              {d}
            </div>
          ))}

          {/* Row B */}
          {rowB.map((d, col) => (
            <div
              key={`b-${col}`}
              className={`${col < cols - 1 ? 'border-r-2' : ''} border-b-[2.5px] border-slate-800 h-11 sm:h-12 flex items-center justify-center text-2xl sm:text-3xl font-bold text-slate-900`}
            >
              {d}
            </div>
          ))}

          {/* Bottom Result Row (shows crossed 1 + digit just like NCERT p.47!) */}
          {ansDigits.map((d, col) => {
            const revealed = step >= colRevealStep[col];
            const raw = rawSums[col];
            const showCrossed = revealed && raw !== null;
            return (
              <div
                key={`ans-${col}`}
                className={`${col < cols - 1 ? 'border-r-2' : ''} border-b-[5px] border-double border-slate-800 h-13 sm:h-14 flex items-center justify-center text-2xl sm:text-3xl font-black`}
              >
                {revealed ? (
                  <motion.span initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="inline-flex items-center gap-0.5">
                    {showCrossed && (
                      <span className="relative px-0.5 text-lg sm:text-xl text-rose-500 border border-rose-400">
                        {Math.floor(raw! / 10)}
                        <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span className="w-5 h-[2px] bg-rose-600 -rotate-45 block" />
                        </span>
                      </span>
                    )}
                    <span className="text-emerald-800">{d}</span>
                  </motion.span>
                ) : (
                  <span className="text-slate-300">·</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Stages:
// 0: Hero Backdrop (India Corridor + World Longest Road Fact 15,150 km + Srinagar to Kanniyakumari Intro)
// 1: Interactive 2D Route Strip (Srinagar -> Center 1,855 km -> Kanniyakumari 1,862 km)
// 2: Worked 4-Digit Addition (1,855 + 1,862 = 3,717 km) in NCERT Th | H | T | O Box
// 3: Worked 5-Digit Addition (Mahesh's Expense: ₹21,880 + ₹38,900 = ₹60,780) in NCERT TTh | Th | H | T | O Box
// 4: Right-Wall Alignment Concept! (267 + 54 without headers — wrong left align vs right-wall align!)
// 5: Interactive Practice Q1 (a..f) without TTh/Th/H/T/O headers + Right-Wall Guide + Multi-Digit Drag/Tap + Reset + Check + Cartoon Calculator
const TOTAL_STEPS = 6;

export const Page6: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 0 typewriter
  const heroTitle = tr(
    'The Longest Land Route — Adding Large Numbers!',
    'सबसे लंबा सड़क मार्ग — बड़ी संख्याओं का जोड़!',
    'સૌથી લાંબો જમીન માર્ગ — મોટી સંખ્યાઓના સરવાળા!'
  );
  const [typedChars, setTypedChars] = useState(0);
  const [heroFactStep, setHeroFactStep] = useState(0);

  // Stage 1: 0 = Srinagar, 1 = 1,855 km, 2 = + 1,862 km
  const [routeStep, setRouteStep] = useState(0);

  // Stage 2: 0..4 steps for 1,855 + 1,862
  const [add4Step, setAdd4Step] = useState(0);

  // Stage 3: 0..5 steps for 21,880 + 38,900
  const [add5Step, setAdd5Step] = useState(0);

  // Stage 4: 0 = wrong left-aligned, 1 = pushed right to Right Wall, 2 = Tens carry, 3 = final 321
  const [alignStep, setAlignStep] = useState(0);

  // Stage 5: Q1 (a..f) — Interactive No-Label Grid with Right-Wall Guide + Multi-digit Slots
  // Slots keyed by `carry-${col}` or `ans-${col}` where col = 0..cols-1 (left-to-right)
  const [solveIdx, setSolveIdx] = useState(0);
  const [slotMap, setSlotMap] = useState<Record<string, Record<string, number[]>>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [activeSlot, setActiveSlot] = useState<string>('ans-2');

  interface DigitDrag {
    val: number;
    origin: 'tray' | string; // 'tray' or slot key like 'ans-4', 'carry-1'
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

  const isTaskSolved = (task: AddTask): boolean => {
    if (!checkedMap[task.id]) return false;
    const exp = toPaddedDigits(task.ans, task.cols);
    return exp.every((d, col) => {
      const arr = getSlotArr(task.id, `ans-${col}`);
      return evalSlot(arr) === d;
    });
  };

  const curSolvedClean = isTaskSolved(curTask);
  const hasAnyEntry =
    Object.values(curSlots).some((arr) => arr.length > 0) || isCurChecked;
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
        add4Step === 4 ? 'dance' : 'curious',
        add4Step === 0
          ? tr('Start from the RIGHT (Ones): 5 + 2 = ? Tap anywhere!', 'दाईं ओर (इकाई) से जोड़ना शुरू करें: 5 + 2 = ? टैप करें!', 'જમણી બાજુ (એકમ) થી શરૂ કરો: 5 + 2 = ? ટેપ કરો!')
          : add4Step < 4
            ? tr('10 or more? Keep 1 digit and carry 1 to the left oval! Tap next!', '10 या ज़्यादा आए तो बाईं ओर 1 हासिल (Carry) भेजें! आगे टैप करें!', '10 કે વધુ થાય તો ડાબી બાજુ 1 વદી મૂકો! આગળ ટેપ કરો!')
            : tr('3,717 km! You added 4-digit numbers easily!', '3,717 किमी! आपने 4 अंकों की संख्या आसानी से जोड़ ली!', '3,717 કિમી! તમે 4 અંકની સંખ્યા સરળતાથી ઉમેરી!')
      );
    } else if (stage === 3) {
      setMascot(
        add5Step === 5 ? 'dance' : 'happy',
        add5Step < 5
          ? tr('5-digit numbers follow the EXACT same right-to-left rule! Keep tapping!', '5 अंकों का जोड़ भी बिल्कुल वैसा ही है — दाएँ से बाएँ चलें! टैप करें!', '5 અંકનો સરવાળો પણ એવો જ છે — જમણેથી ડાબે જાઓ! ટેપ કરો!')
          : tr('Mahesh spent ₹60,780 in total!', 'महेश ने कुल ₹60,780 खर्च किए!', 'મહેશે કુલ ₹60,780 ખર્ચ્યા!')
      );
    } else if (stage === 4) {
      setMascot(
        alignStep === 3 ? 'dance' : 'thinking',
        alignStep === 0
          ? tr('Watch out! Never line up numbers on the left! Tap to push 54 to the Right Wall!', 'सावधान! बाईं ओर से मत मिलाओ! 54 को दाईं दीवार से सटाने के लिए टैप करें!', 'સાવધાન! ડાબેથી નહીં, જમણી દિવાલ પર અંક ગોઠવો! ટેપ કરો!')
          : tr('Now Ones are under Ones — add cleanly without needing H T O labels!', 'अब इकाई के नीचे इकाई है — बिना H T O लिखे जोड़ें!', 'હવે એકમ નીચે એકમ છે — H T O વગર સરવાળો કરો!')
      );
    } else if (stage === 5) {
      if (isCurChecked) {
        setMascot(
          curSolvedClean ? 'dance' : 'thinking',
          curSolvedClean
            ? tr(`Awesome! ${curTask.a.toLocaleString()} + ${curTask.b.toLocaleString()} = ${curTask.ans.toLocaleString()}!`, `शानदार! सही उत्तर = ${curTask.ans.toLocaleString()}!`, `અદ્ભુત! સાચો જવાબ = ${curTask.ans.toLocaleString()}!`)
            : tr('Check any red box — tap a digit out or press Reset!', 'लाल बॉक्स को सुधारें — अंक बाहर खींचें या Reset दबाएँ!', 'લાલ ખાનું સુધારો અથવા Reset દબાવો!')
        );
      } else {
        setMascot(
          'happy',
          tr('Notice how every number hugs the Right Wall! Fill from right to left, then Check!', 'ध्यान दो, सारी संख्याएँ दाईं दीवार से सटी हैं! दाएँ से बाएँ भरें और Check दबाएँ!', 'જુઓ, બધી સંખ્યા જમણી દિવાલને અડેલી છે! જમણેથી ડાબે ભરો અને Check દબાવો!')
        );
      }
    }
  }, [stage, add4Step, add5Step, alignStep, isCurChecked, curSolvedClean, curTask, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === 5 && (curSolvedClean || allSolved)) {
      markCompleted('page-6');
    }
  }, [stage, curSolvedClean, allSolved, markCompleted]);

  const appendToSlot = (taskId: string, slotKey: string, val: number) => {
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setSlotMap((prev) => {
      const taskObj = prev[taskId] ?? {};
      const arr = taskObj[slotKey] ?? [];
      const nextArr = arr.length < 2 ? [...arr, val] : [arr[0], val];
      const nextTask = { ...taskObj, [slotKey]: nextArr };

      // Auto-advance cursor right-to-left along answer boxes!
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
      const nextDst = dst.length < 2 ? [...dst, val] : [dst[0], val];
      return { ...prev, [taskId]: { ...taskObj, [fromKey]: src, [toKey]: nextDst } };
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
      ? tr('Add column by column starting from Ones (5+2=7, 5+6=11 carry 1, 1+8+8=17 carry 1, 1+1+1=3).', 'दाईं ओर इकाई से शुरू करें: 5+2=7, 5+6=11 (1 हासिल), 1+8+8=17 (1 हासिल), 1+1+1=3।', 'જમણી બાજુ એકમથી ગણો: 5+2=7, 5+6=11, 1+8+8=17, 1+1+1=3.')
      : stage === 3
        ? tr('Start at Ones: 0+0=0, 8+0=8, 8+9=17 (carry 1), 1+1+8=10 (carry 1), 1+2+3=6!', 'इकाई से: 0+0=0, 8+0=8, 8+9=17, 1+1+8=10, 1+2+3=6!', 'એકમથી: 0+0=0, 8+0=8, 8+9=17, 1+1+8=10, 1+2+3=6!')
        : stage === 4
          ? tr('Always push both numbers against the RIGHT WALL so Ones sits under Ones!', 'हमेशा दोनों संख्याओं को दाईं दीवार से सटाकर लिखें ताकि इकाई के नीचे इकाई रहे!', 'હંમેશા બંને સંખ્યાને જમણી દિવાલ સાથે ગોઠવો જેથી એકમ નીચે એકમ આવે!')
          : tr(`Line up ${curTask.a.toLocaleString()} and ${curTask.b.toLocaleString()} at the Right Wall and add from right to left!`, `${curTask.a.toLocaleString()} और ${curTask.b.toLocaleString()} को दाईं दीवार से सटाकर दाएँ से बाएँ जोड़ें!`, `${curTask.a.toLocaleString()} અને ${curTask.b.toLocaleString()} ને જમણેથી ડાબે ઉમેરો!`);

  const answerText =
    stage === 2
      ? '1,855 + 1,862 = 3,717 km'
      : stage === 3
        ? '₹21,880 + ₹38,900 = ₹60,780'
        : stage === 4
          ? '267 + 54 = 321'
          : `${curTask.a.toLocaleString()} + ${curTask.b.toLocaleString()} = ${curTask.ans.toLocaleString()}`;

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-6');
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
      if (routeStep < 2) setRouteStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 2) {
      if (add4Step < 4) setAdd4Step((s) => s + 1);
      else next();
      return;
    }
    if (stage === 3) {
      if (add5Step < 5) setAdd5Step((s) => s + 1);
      else next();
      return;
    }
    if (stage === 4) {
      if (alignStep < 3) setAlignStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 5) {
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
    if (stage === 1 && routeStep > 0) {
      setRouteStep((s) => s - 1);
      return;
    }
    if (stage === 2 && add4Step > 0) {
      setAdd4Step((s) => s - 1);
      return;
    }
    if (stage === 3 && add5Step > 0) {
      setAdd5Step((s) => s - 1);
      return;
    }
    if (stage === 4 && alignStep > 0) {
      setAlignStep((s) => s - 1);
      return;
    }
    if (stage === 5 && solveIdx > 0) {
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
          key={`p6-s${stage}`}
          {...FADE}
          className={
            stage === 0
              ? 'w-full h-full relative flex flex-col justify-between'
              : 'w-full max-w-[1440px] mx-auto flex-1 flex flex-col justify-between gap-4'
          }
        >
          {/* Top Bar */}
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

          {/* STAGE 0: Scenic Full-Screen Highway Storybook Artwork + Crisp Light Shading & Typewriter */}
          {stage === 0 && (
            <div className="absolute inset-0 z-10 flex flex-col justify-between overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/india-corridor.jpg`}
                alt="India North-South Corridor highway scenic illustration"
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* Subtle soft scrim matching user's clean Page 2 style */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/92 via-white/70 to-transparent" />

              <div className="relative z-10 flex-1 flex flex-col justify-center px-7 sm:px-14 lg:px-20 max-w-3xl gap-5 pt-10">
                <span className="self-start px-4 py-1.5 rounded-full bg-indigo-100/95 text-indigo-800 text-sm font-extrabold">
                  {tr('North–South Corridor', 'उत्तर–दक्षिण गलियारा', 'ઉત્તર–દક્ષિણ માર્ગ')}
                </span>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {heroTitle.slice(0, typedChars)}
                  <span className="inline-block w-1 h-9 sm:h-12 bg-indigo-600 ml-1 align-middle animate-pulse" />
                </h1>

                {heroFactStep >= 1 && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-2 text-lg sm:text-2xl font-bold text-slate-800"
                  >
                    <p>
                      {tr(
                        'World’s longest road: Talon (Russia) → Sagres (Portugal) = 15,150 km!',
                        'दुनिया की सबसे लंबी सड़क: टैलन (रूस) → साग्रेस (पुर्तगाल) = 15,150 किमी!',
                        'વિશ્વનો સૌથી લાંબો રસ્તો: ટેલન → સાગ્રેસ = 15,150 કિમી!'
                      )}
                    </p>
                    <p className="text-indigo-700 font-extrabold">
                      {tr(
                        'In India: Srinagar → Kanniyakumari! Let’s measure its length!',
                        'भारत में: श्रीनगर → कन्याकुमारी! आओ इसकी लंबाई जोड़ें!',
                        'ભારતમાં: શ્રીનગર → કન્યાકુમારી! ચાલો તેની લંબાઈ ગણીએ!'
                      )}
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          )}

          {/* STAGE 1: Interactive Srinagar -> Mid-Stop -> Kanniyakumari Route Story */}
          {stage === 1 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-8 pb-8">
              <div className="text-center space-y-2 max-w-3xl">
                <span className="inline-block px-4 py-1 rounded-full bg-amber-100 text-amber-900 text-sm font-extrabold">
                  {tr('2019 Longest Road in India', '2019 भारत का सबसे लंबा सड़क मार्ग', '2019 ભારતનો સૌથી લાંબો માર્ગ')}
                </span>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
                  {routeStep === 0
                    ? tr('Start at Srinagar (Jammu & Kashmir) in the snowy North!', 'उत्तर में श्रीनगर (जम्मू और कश्मीर) से यात्रा शुरू करें!', 'ઉત્તરમાં શ્રીનગરથી મુસાફરી શરૂ કરો!')
                    : routeStep === 1
                      ? tr('First reach a midpoint: 1,855 km from Srinagar!', 'बीच के स्थान तक की दूरी: श्रीनगर से 1,855 किमी!', 'વચ્ચેના સ્થળ સુધી: શ્રીનગરથી 1,855 કિમી!')
                      : tr('From there to Kanniyakumari is 1,862 km more! Total = 1,855 + 1,862 km!', 'वहाँ से कन्याकुमारी 1,862 किमी और है! कुल = 1,855 + 1,862 किमी!', 'ત્યાંથી કન્યાકુમારી 1,862 કિમી વધુ! કુલ = 1,855 + 1,862 કિમી!')}
                </h2>
              </div>

              {/* Animated 3-Stop Highway Track */}
              <div className="w-full max-w-4xl p-6 sm:p-8 rounded-3xl bg-white border-2 border-slate-200 shadow-sm">
                <div className="relative flex items-center justify-between gap-2">
                  {/* Highway Base Track */}
                  <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-3 rounded-full bg-slate-200 overflow-hidden z-0">
                    <motion.div
                      animate={{ width: routeStep === 0 ? '0%' : routeStep === 1 ? '50%' : '100%' }}
                      transition={{ duration: 0.65, ease: 'easeOut' }}
                      className="h-full bg-gradient-to-r from-sky-500 via-indigo-500 to-rose-500"
                    />
                  </div>

                  {/* Stop 1: Srinagar */}
                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-md">
                      <MapPin size={22} />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-xs sm:text-sm font-black text-sky-900">
                      {tr('Srinagar', 'श्रीनगर', 'શ્રીનગર')}
                    </span>
                  </div>

                  {/* Leg 1 Distance Badge */}
                  <motion.span
                    animate={{ scale: routeStep >= 1 ? 1 : 0.85, opacity: routeStep >= 1 ? 1 : 0.35 }}
                    className="relative z-10 -mt-12 px-3.5 py-1.5 rounded-full bg-indigo-600 text-white text-sm sm:text-base font-black tabular-nums shadow-sm"
                  >
                    1,855 km
                  </motion.span>

                  {/* Stop 2: Central Point */}
                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <div className={`w-11 h-11 rounded-full border-4 flex items-center justify-center font-black transition ${
                      routeStep >= 1 ? 'bg-amber-400 border-amber-600 text-amber-950 scale-110' : 'bg-white border-slate-300 text-slate-400'
                    }`}>
                      •
                    </div>
                    <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs sm:text-sm font-black text-amber-900">
                      {tr('Midpoint', 'मध्य बिंदु', 'વચ્ચેનું સ્થળ')}
                    </span>
                  </div>

                  {/* Leg 2 Distance Badge */}
                  <motion.span
                    animate={{ scale: routeStep >= 2 ? 1 : 0.85, opacity: routeStep >= 2 ? 1 : 0.35 }}
                    className="relative z-10 -mt-12 px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-sm sm:text-base font-black tabular-nums shadow-sm"
                  >
                    1,862 km
                  </motion.span>

                  {/* Stop 3: Kanniyakumari */}
                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-md transition ${
                      routeStep >= 2 ? 'bg-emerald-600 text-white scale-110' : 'bg-slate-200 text-slate-500'
                    }`}>
                      <MapPin size={22} />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-black text-emerald-900">
                      {tr('Kanniyakumari', 'कन्याकुमारी', 'કન્યાકુમારી')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: Worked 4-Digit Addition (1,855 + 1,862 = 3,717 km) */}
          {stage === 2 && (
            <div className="flex-1 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-6">
              <div className="lg:col-span-6 flex flex-col gap-4 text-left">
                <span className="self-start px-3.5 py-1 rounded-full bg-purple-100 text-purple-900 text-sm font-extrabold">
                  {tr('4-Digit Addition · North–South Corridor', '4 अंकों का जोड़ · उत्तर–दक्षिण मार्ग', '4 અંકનો સરવાળો · માર્ગની લંબાઈ')}
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
                  1,855 km + 1,862 km = ?
                </h2>

                <div className="space-y-2.5 text-base sm:text-lg font-bold">
                  {[
                    { s: 1, label: 'O: 5 + 2 = 7' },
                    {
                      s: 2,
                      label: tr('T: 5 + 6 = 11 → Keep 1, carry 1 (10 Tens = 1 Hundred)', 'T: 5 + 6 = 11 → 1 रखें, 1 सैकड़ा में भेजें', 'T: 5 + 6 = 11 → 1 મૂકો, 1 વદી સોમાં'),
                    },
                    {
                      s: 3,
                      label: tr('H: 1 + 8 + 8 = 17 → Keep 7, carry 1 to Th', 'H: 1 + 8 + 8 = 17 → 7 रखें, 1 हज़ार में भेजें', 'H: 1 + 8 + 8 = 17 → 7 મૂકો, 1 વદી હજારમાં'),
                    },
                    {
                      s: 4,
                      label: tr('Th: 1 + 1 + 1 = 3 → Total = 3,717 km!', 'Th: 1 + 1 + 1 = 3 → कुल = 3,717 किमी!', 'Th: 1 + 1 + 1 = 3 → કુલ = 3,717 કિમી!'),
                    },
                  ].map(
                    (item) =>
                      add4Step >= item.s && (
                        <motion.div
                          key={item.s}
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          className={`px-4 py-2.5 rounded-2xl border-l-4 ${
                            add4Step === item.s
                              ? 'bg-purple-50 border-fuchsia-600 text-purple-950'
                              : 'bg-slate-50 border-slate-300 text-slate-600'
                          }`}
                        >
                          {item.label}
                        </motion.div>
                      )
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col items-center gap-4">
                <LavenderWorkedAddBox
                  headers={['Th', 'H', 'T', 'O']}
                  rowA={[1, 8, 5, 5]}
                  rowB={[1, 8, 6, 2]}
                  carries={[1, 1, null, null]}
                  carryTriggerSteps={[3, 2, 99, 99]}
                  ansDigits={[3, 7, 1, 7]}
                  rawSums={[null, 17, 11, null]}
                  colRevealStep={[4, 3, 2, 1]}
                  step={add4Step}
                />
                {add4Step > 0 && (
                  <button
                    type="button"
                    onClick={() => setAdd4Step(0)}
                    data-no-tap="true"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    <RotateCcw size={13} /> {tr('Replay', 'फिर देखें', 'ફરી જુઓ')}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STAGE 3: Worked 5-Digit Addition (Mahesh's Trip: ₹21,880 + ₹38,900 = ₹60,780) */}
          {stage === 3 && (
            <div className="flex-1 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-6">
              <div className="lg:col-span-6 flex flex-col gap-4 text-left">
                <span className="self-start px-3.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-sm font-extrabold">
                  {tr('5-Digit Addition · Road Trip Expenses', '5 अंकों का जोड़ · यात्रा का खर्च', '5 અંકનો સરવાળો · મુસાફરીનો ખર્ચ')}
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
                  ₹21,880 + ₹38,900 = ?
                </h2>
                <p className="text-lg font-bold text-slate-700">
                  {tr(
                    'Mahesh spent ₹21,880 on fuel & toll and ₹38,900 on other things. Adding 5-digit numbers is the EXACT same!',
                    'महेश ने ईंधन और टोल पर ₹21,880 तथा अन्य खर्च ₹38,900 किए। 5 अंकों का जोड़ भी बिल्कुल वैसा ही है!',
                    'મહેશે ₹21,880 ઈંધણ-ટોલ અને ₹38,900 અન્ય ખર્ચ કર્યો. 5 અંકનો સરવાળો પણ બિલકુલ એવો જ છે!'
                  )}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm sm:text-base font-bold">
                  {[
                    { s: 1, text: 'O: 0 + 0 = 0' },
                    { s: 2, text: 'T: 8 + 0 = 8' },
                    { s: 3, text: 'H: 8 + 9 = 17 (carry 1)' },
                    { s: 4, text: 'Th: 1 + 1 + 8 = 10 (carry 1)' },
                    { s: 5, text: 'TTh: 1 + 2 + 3 = 6 → ₹60,780!' },
                  ].map(
                    (it) =>
                      add5Step >= it.s && (
                        <motion.div
                          key={it.s}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`px-3.5 py-2 rounded-xl border ${
                            it.s === 5 ? 'sm:col-span-2 bg-emerald-50 border-emerald-400 text-emerald-900 font-black text-lg' : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          {it.text}
                        </motion.div>
                      )
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col items-center gap-4">
                <LavenderWorkedAddBox
                  headers={['TTh', 'Th', 'H', 'T', 'O']}
                  rowA={[2, 1, 8, 8, 0]}
                  rowB={[3, 8, 9, 0, 0]}
                  carries={[1, 1, null, null, null]}
                  carryTriggerSteps={[4, 3, 99, 99, 99]}
                  ansDigits={[6, 0, 7, 8, 0]}
                  rawSums={[null, 10, 17, null, null]}
                  colRevealStep={[5, 4, 3, 2, 1]}
                  step={add5Step}
                />
                {add5Step > 0 && (
                  <button
                    type="button"
                    onClick={() => setAdd5Step(0)}
                    data-no-tap="true"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    <RotateCcw size={13} /> {tr('Replay', 'फिर देखें', 'ફરી જુઓ')}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STAGE 4: Right-Wall Alignment Concept! (267 + 54 without labels, PDF p.47 bottom) */}
          {stage === 4 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-6 pb-8">
              <div className="text-center space-y-2 max-w-3xl">
                <span className="inline-block px-4 py-1 rounded-full bg-rose-100 text-rose-800 text-sm font-extrabold">
                  {tr('Secret Alignment Rule (No Labels Needed!)', 'सीधे जोड़ने का नियम (बिना Th/H/T/O के!)', 'સાચો ગોઠવણી નિયમ (H/T/O વગર!)')}
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
                  {alignStep === 0
                    ? tr('Why is this WRONG? Look at 267 + 54!', 'यह गलत क्यों है? 267 + 54 को देखो!', 'આ કેમ ખોટું છે? 267 + 54 જુઓ!')
                    : tr('Right-Wall Rule! Line up numbers on the RIGHT side!', 'दाईं दीवार का नियम! हमेशा दाईं तरफ से सटाकर लिखो!', 'જમણી દિવાલનો નિયમ! હંમેશા જમણી બાજુથી ગોઠવો!')}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl items-center">
                {/* Wrong vs Right Alignment Demo Card */}
                <div
                  className={`p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition ${
                    alignStep === 0 ? 'bg-rose-50 border-rose-400' : 'bg-emerald-50 border-emerald-400'
                  }`}
                >
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black ${
                      alignStep === 0 ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {alignStep === 0
                      ? tr('❌ Wrong: Pushed Left!', '❌ गलत: बाईं तरफ खिसकाया!', '❌ ખોટું: ડાબી બાજુ ખસેડ્યું!')
                      : tr('✓ Right: Hugs the Right Wall!', '✓ सही: दाईं दीवार से सटाया!', '✓ સાચું: જમણી દિવાલને અડેલું!')}
                  </span>

                  {/* Animated 3-column number aligner (no headers!) */}
                  <div className="relative bg-white px-6 py-4 rounded-2xl border-2 border-slate-700 shadow-sm">
                    {/* Glowing Right Wall */}
                    <div className="absolute right-3 top-2 bottom-2 w-1 rounded-full bg-amber-500" />
                    <div className="grid grid-cols-3 gap-x-4 text-center text-3xl font-black tabular-nums w-[160px]">
                      {/* Carry Ovals */}
                      <div className="h-9 flex items-center justify-center">
                        <div className="w-9 h-7 rounded-full border-2 border-fuchsia-600 flex items-center justify-center text-lg">
                          {alignStep >= 3 ? 1 : ''}
                        </div>
                      </div>
                      <div className="h-9 flex items-center justify-center">
                        <div className="w-9 h-7 rounded-full border-2 border-fuchsia-600 flex items-center justify-center text-lg">
                          {alignStep >= 2 ? 1 : ''}
                        </div>
                      </div>
                      <div className="h-9 flex items-center justify-center">
                        <div className="w-9 h-7 rounded-full border-2 border-fuchsia-600" />
                      </div>

                      {/* 267 */}
                      <div>2</div>
                      <div>6</div>
                      <div className="text-amber-700">7</div>

                      {/* 54: Wrong left-aligned on step 0 vs Right-aligned on step >= 1! */}
                      {alignStep === 0 ? (
                        <>
                          <div className="text-rose-600">5</div>
                          <div className="text-rose-600">4</div>
                          <div className="text-slate-300">_</div>
                        </>
                      ) : (
                        <>
                          <div />
                          <motion.div initial={{ x: -35 }} animate={{ x: 0 }} className="text-emerald-700">5</motion.div>
                          <motion.div initial={{ x: -35 }} animate={{ x: 0 }} className="text-emerald-700">4</motion.div>
                        </>
                      )}

                      {/* Divider line */}
                      <div className="col-span-3 border-t-[2.5px] border-slate-800 my-1" />

                      {/* Answer */}
                      <div className="text-emerald-700">{alignStep >= 3 ? 3 : ''}</div>
                      <div className="text-emerald-700">{alignStep >= 2 ? 2 : ''}</div>
                      <div className="text-emerald-700">{alignStep >= 2 ? 1 : ''}</div>
                    </div>
                  </div>
                </div>

                {/* Simple Explanation Box */}
                <div className="space-y-3 text-left">
                  <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 font-extrabold text-base sm:text-lg">
                    {tr(
                      'Every number ends in Ones! So the LAST digits MUST stand in the SAME right column.',
                      'हर संख्या का आखिरी अंक इकाई (Ones) होता है — इसलिए आखिरी अंक हमेशा दाईं तरफ एक साथ खड़े होने चाहिए!',
                      'દરેક સંખ્યાનો છેલ્લો અંક એકમ હોય છે — તેથી છેલ્લા અંકો હંમેશા જમણી બાજુ એક જ લાઇનમાં હોવા જોઈએ!'
                    )}
                  </div>
                  {alignStep >= 2 && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 text-emerald-950 font-black text-lg tabular-nums">
                      7+4 = 11 → 1+6+5 = 12 → 1+2 = 3 → 267 + 54 = 321 ✓
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 5: Interactive Practice Q1 (a..f) — Align Without Headers + Right Wall Guide + Multi-digit Slots + Reset + Check + Cartoon Calculator */}
          {stage === 5 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4 w-full">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-sm font-extrabold">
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

                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {curTask.a.toLocaleString()} + {curTask.b.toLocaleString()} = ?
                </h2>

                {/* No-Header NCERT Lavender Addition Grid with Right-Wall Guide */}
                <div className="flex items-center">
                  <span className="text-4xl font-black text-slate-800 mr-2.5 mt-12">+</span>
                  <div className="relative bg-[#E9DCE8] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden">
                    {/* Right-Wall Highlight Stripe */}
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-amber-500 z-10 pointer-events-none" />

                    <div
                      style={{
                        gridTemplateColumns: `repeat(${curTask.cols}, minmax(54px, 66px))`,
                      }}
                      className="grid text-center"
                    >
                      {/* Top Purple Carry Ovals (All Interactive! 1-2 digits) */}
                      {Array.from({ length: curTask.cols }, (_, col) => {
                        const sKey = `carry-${col}`;
                        const arr = getSlotArr(curTask.id, sKey);
                        const isHover = dragDigit?.hover === sKey;
                        const isAct = activeSlot === sKey && arr.length === 0;
                        return (
                          <div
                            key={sKey}
                            className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-b-2 border-slate-700 py-2 px-1 flex items-center justify-center`}
                          >
                            {col < curTask.cols - 1 ? (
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
                                    className="min-w-[20px] h-6 px-1 rounded-full bg-fuchsia-100 hover:bg-rose-100 text-sm font-black text-slate-900 flex items-center justify-center cursor-grab"
                                  >
                                    {digit}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[10px] font-black text-amber-800 uppercase tracking-tight">
                                {tr('Right', 'दायाँ', 'જમણું')}
                              </span>
                            )}
                          </div>
                        );
                      })}

                      {/* Number A aligned to Right Wall */}
                      {toPaddedDigits(curTask.a, curTask.cols).map((d, col) => (
                        <div
                          key={`na-${col}`}
                          className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-slate-500/40 h-11 flex items-center justify-center text-2xl sm:text-3xl font-bold text-slate-900`}
                        >
                          {d ?? ''}
                        </div>
                      ))}

                      {/* Number B aligned to Right Wall */}
                      {toPaddedDigits(curTask.b, curTask.cols).map((d, col) => (
                        <div
                          key={`nb-${col}`}
                          className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-slate-500/40 border-b-[2.5px] border-slate-800 h-11 flex items-center justify-center text-2xl sm:text-3xl font-bold text-slate-900`}
                        >
                          {d ?? ''}
                        </div>
                      ))}

                      {/* Interactive Answer Slots (Neutral until Check; 1-2 digits fit per box!) */}
                      {expAnsDigits.map((expD, col) => {
                        const sKey = `ans-${col}`;
                        const arr = getSlotArr(curTask.id, sKey);
                        const isColOk = evalSlot(arr) === expD;
                        const isHover = dragDigit?.hover === sKey;
                        const cls = isHover
                          ? 'bg-indigo-100 border-indigo-600 text-indigo-800 ring-2 ring-indigo-200 scale-105'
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

                {/* Check Answer + Reset + Next */}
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

              {/* Right: Cartoon Calculator */}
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
