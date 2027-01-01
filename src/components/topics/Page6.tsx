import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Delete, MapPin } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { pick, useI18n } from '../../i18n/useI18n';
import { DragGhostPortal } from '../ui/DragGhostPortal';
import {
  BottomActionDock,
  LessonStage,
  LessonTopBar,
  OpenIntroCanvas,
  QuestionHeader,
  StepDots,
} from '../ui/LessonStage';
import { buildAddMicroSteps, WorkedAdd14View } from '../ui/WorkedAdd14Style';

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
    <div className="relative flex flex-col items-center select-none shrink-0 pt-2">
      <div className="flex items-center justify-between w-36 -mb-2 z-0 pointer-events-none">
        <div className="w-8 h-6 rounded-t-full bg-amber-300 border-4 border-amber-600 rotate-[-14deg]" />
        <div className="w-8 h-6 rounded-t-full bg-amber-300 border-4 border-amber-600 rotate-[14deg]" />
      </div>
      <div className="relative z-10 w-[232px] p-3.5 rounded-[30px] bg-[#FFE680] border-4 border-amber-600 border-b-[8px] shadow-md">
        <div className="flex items-center justify-between px-1.5 mb-2">
          <span className="text-sm font-bold text-amber-900 tabular-nums">
            {firstOp !== null && pendingOp ? `${firstOp} ${pendingOp}` : 'Calc'}
          </span>
          <button
            type="button"
            onClick={clear}
            className="px-2.5 py-0.5 rounded-full bg-rose-500 hover:bg-rose-600 border-b-2 border-rose-700 text-white text-xs font-semibold cursor-pointer"
          >
            Clr
          </button>
        </div>
        <div className="w-full px-3 py-1.5 rounded-xl bg-[#E8F8E5] border-[2.5px] border-amber-700/70 text-right font-mono text-2xl font-bold text-slate-900 tabular-nums mb-2.5 overflow-hidden">
          {display}
        </div>
        <div className="grid grid-cols-4 gap-1.5 text-base font-bold tabular-nums">
          {['7', '8', '9'].map((d) => (
            <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer">{d}</button>
          ))}
          <button type="button" onClick={() => pressOp('+')} className={`h-9 rounded-xl border-2 border-b-4 text-lg font-bold cursor-pointer ${pendingOp === '+' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-sky-400 hover:bg-sky-500 border-sky-600 text-white'}`}>+</button>
          {['4', '5', '6'].map((d) => (
            <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer">{d}</button>
          ))}
          <button type="button" onClick={() => pressOp('−')} className={`h-9 rounded-xl border-2 border-b-4 text-lg font-bold cursor-pointer ${pendingOp === '−' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-rose-400 hover:bg-rose-500 border-rose-600 text-white'}`}>−</button>
          {['1', '2', '3'].map((d) => (
            <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer">{d}</button>
          ))}
          <button type="button" onClick={() => pressOp('×')} className={`h-9 rounded-xl border-2 border-b-4 text-lg font-bold cursor-pointer ${pendingOp === '×' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-violet-500 hover:bg-violet-600 border-violet-700 text-white'}`}>×</button>
          <button type="button" onClick={() => pressDigit('0')} className="col-span-2 h-9 rounded-xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer">0</button>
          <button type="button" onClick={() => setDisplay((d) => (d.length > 1 ? d.slice(0, -1) : '0'))} className="h-9 rounded-xl bg-orange-200 hover:bg-orange-300 border-2 border-orange-400 border-b-4 text-orange-950 flex items-center justify-center cursor-pointer" aria-label="Backspace">
            <Delete size={14} />
          </button>
          <button type="button" onClick={pressEq} className="h-9 rounded-xl bg-emerald-400 hover:bg-emerald-500 border-2 border-emerald-600 border-b-4 text-emerald-950 text-lg font-bold cursor-pointer">=</button>
        </div>
      </div>
    </div>
  );
};

const IndiaCorridorMap: React.FC<{ routeStep: number }> = ({ routeStep }) => {
  const { tr } = useI18n();
  return (
    <div className="w-[330px] p-3 rounded-3xl bg-sky-50/90 border border-sky-200 shadow-xs select-none shrink-0">
      <svg viewBox="0 0 340 370" className="w-full h-[305px] overflow-visible">
        <defs>
          <linearGradient id="corridorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
        </defs>

        {/* Simplified India Silhouette */}
        <path
          d="M 134 22 L 176 18 L 194 46 L 214 64 L 250 104 L 284 102 L 306 94 L 326 116 L 310 148 L 274 170 L 258 212 L 222 250 L 194 308 L 166 356 L 140 344 L 118 292 L 90 234 L 66 190 L 44 156 L 78 136 L 84 104 L 114 70 Z"
          fill="#FEF3C7"
          stroke="#D97706"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Guide dashed corridor */}
        <path
          d="M 148 48 C 154 108, 162 152, 162 198 C 162 254, 164 298, 165 344"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="5"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />

        {/* Segment 1: Srinagar to Midpoint */}
        {routeStep >= 1 && (
          <motion.path
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            d="M 148 48 C 154 108, 162 152, 162 198"
            fill="none"
            stroke="#0284C7"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        )}

        {/* Segment 2: Midpoint to Kanniyakumari */}
        {routeStep >= 2 && (
          <motion.path
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            d="M 162 198 C 162 254, 164 298, 165 344"
            fill="none"
            stroke="#E11D48"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        )}

        {/* Segment 1 Badge */}
        {routeStep >= 1 && (
          <motion.g initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <rect x="64" y="108" width="84" height="24" rx="12" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
            <text x="106" y="124" textAnchor="middle" fill="#0369A1" fontSize="12.5" fontWeight="700">
              1,855 km
            </text>
          </motion.g>
        )}

        {/* Segment 2 Badge */}
        {routeStep >= 2 && (
          <motion.g initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <rect x="176" y="256" width="84" height="24" rx="12" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2" />
            <text x="218" y="272" textAnchor="middle" fill="#BE123C" fontSize="12.5" fontWeight="700">
              1,862 km
            </text>
          </motion.g>
        )}

        {/* Srinagar Pin */}
        <circle cx="148" cy="48" r="8" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.5" />
        <rect x="160" y="34" width="84" height="24" rx="12" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.5" />
        <text x="202" y="50" textAnchor="middle" fill="#0C4A6E" fontSize="12.5" fontWeight="700">
          {tr('Srinagar', 'श्रीनगर', 'શ્રીનગર')}
        </text>

        {/* Midpoint Pin */}
        <circle
          cx="162"
          cy="198"
          r={routeStep >= 1 ? 8 : 5.5}
          fill={routeStep >= 1 ? '#F59E0B' : '#94A3B8'}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <rect
          x="176"
          y="185"
          width="92"
          height="24"
          rx="12"
          fill={routeStep >= 1 ? '#FEF3C7' : '#F1F5F9'}
          stroke={routeStep >= 1 ? '#F59E0B' : '#CBD5E1'}
          strokeWidth="1.5"
        />
        <text
          x="222"
          y="201"
          textAnchor="middle"
          fill={routeStep >= 1 ? '#78350F' : '#64748B'}
          fontSize="12"
          fontWeight="700"
        >
          {tr('Midpoint', 'मध्य बिंदु', 'વચ્ચેનું સ્થળ')}
        </text>

        {/* Kanniyakumari Pin */}
        <circle
          cx="165"
          cy="344"
          r={routeStep >= 2 ? 8.5 : 6}
          fill={routeStep >= 2 ? '#10B981' : '#94A3B8'}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <rect
          x="180"
          y="331"
          width="116"
          height="25"
          rx="12.5"
          fill={routeStep >= 2 ? '#D1FAE5' : '#F1F5F9'}
          stroke={routeStep >= 2 ? '#10B981' : '#CBD5E1'}
          strokeWidth="1.5"
        />
        <text
          x="238"
          y="347.5"
          textAnchor="middle"
          fill={routeStep >= 2 ? '#064E3B' : '#64748B'}
          fontSize="12"
          fontWeight="700"
        >
          {tr('Kanniyakumari', 'कन्याकुमारी', 'કન્યાકુમારી')}
        </text>
      </svg>
    </div>
  );
};

const TOTAL_SLIDES = 6;

export const Page6: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { lang, tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [routeStep, setRouteStep] = useState(0);
  const [add4Step, setAdd4Step] = useState(0);
  const [add5Step, setAdd5Step] = useState(0);
  const [alignStep, setAlignStep] = useState(0);

  const [solveIdx, setSolveIdx] = useState(0);
  const [slotMap, setSlotMap] = useState<Record<string, Record<string, number[]>>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [activeSlot, setActiveSlot] = useState<string>('ans-2');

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
  const slotRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    if (nextStage === 5) setSolveIdx(0);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

  const add4Model = buildAddMicroSteps(1855, 1862);
  const max4Step = add4Model.steps.length - 1;
  const curAdd4Micro = add4Model.steps[Math.min(add4Step, max4Step)];

  const add5Model = buildAddMicroSteps(21880, 38900);
  const max5Step = add5Model.steps.length - 1;
  const curAdd5Micro = add5Model.steps[Math.min(add5Step, max5Step)];

  const alignModel = buildAddMicroSteps(267, 54);
  const maxAlignStep = alignModel.steps.length; // 0 = wrong pushed left, 1..6 = aligned micro steps
  const curAlignMicro = alignModel.steps[Math.min(Math.max(alignStep - 1, 0), alignModel.steps.length - 1)];

  const curTask = SOLVE_Q1[solveIdx];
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
  const anyAnsFilled = Array.from({ length: curTask.cols }, (_, col) =>
    getSlotArr(curTask.id, `ans-${col}`).length > 0
  ).some(Boolean);
  const allSolved = SOLVE_Q1.every(isTaskSolved);

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    setActiveSlot(`ans-${curTask.cols - 1}`);
    dragRef.current = null;
    setDragDigit(null);
  }, [stage, solveIdx, curTask.cols]);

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
    stage === 1
      ? tr('Add the two route segments (1,855 km and 1,862 km) to find the total North–South distance.', 'श्रीनगर से कन्याकुमारी तक की कुल दूरी निकालने के लिए 1,855 किमी और 1,862 किमी जोड़ें।', 'કુલ અંતર શોધવા 1,855 કિમી અને 1,862 કિમીનો સરવાળો કરો.')
      : stage === 2
        ? tr('Add column by column starting from Ones (5+2=7, 5+6=11 carry 1, 1+8+8=17 carry 1, 1+1+1=3).', 'दाईं ओर इकाई से शुरू करें: 5+2=7, 5+6=11 (1 हासिल), 1+8+8=17 (1 हासिल), 1+1+1=3।', 'જમણી બાજુ એકમથી ગણો: 5+2=7, 5+6=11, 1+8+8=17, 1+1+1=3.')
        : stage === 3
          ? tr('Start at Ones: 0+0=0, 8+0=8, 8+9=17 (carry 1), 1+1+8=10 (carry 1), 1+2+3=6!', 'इकाई से: 0+0=0, 8+0=8, 8+9=17, 1+1+8=10, 1+2+3=6!', 'એકમથી: 0+0=0, 8+0=8, 8+9=17, 1+1+8=10, 1+2+3=6!')
          : stage === 4
            ? tr('Always push both numbers against the Right Wall so Ones sits under Ones!', 'हमेशा दोनों संख्याओं को दाईं दीवार से सटाकर लिखें ताकि इकाई के नीचे इकाई रहे!', 'હંમેશા બંને સંખ્યાને જમણી દિવાલ સાથે ગોઠવો જેથી એકમ નીચે એકમ આવે!')
            : tr(`Line up ${curTask.a.toLocaleString()} and ${curTask.b.toLocaleString()} at the Right Wall and add from right to left!`, `${curTask.a.toLocaleString()} और ${curTask.b.toLocaleString()} को दाईं दीवार से सटाकर जोड़ें!`, `${curTask.a.toLocaleString()} અને ${curTask.b.toLocaleString()} ને જમણેથી ડાબે ઉમેરો!`);

  const answerText =
    stage === 1 || stage === 2
      ? '1,855 + 1,862 = 3,717 km'
      : stage === 3
        ? '₹21,880 + ₹38,900 = ₹60,780'
        : stage === 4
          ? '267 + 54 = 321'
          : `${curTask.a.toLocaleString()} + ${curTask.b.toLocaleString()} = ${curTask.ans.toLocaleString()}`;

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-6');
      nextTopic();
    }
  };

  const backSlide = () => {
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
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const canCheckSolve = stage === 5 && anyAnsFilled && !isCurChecked;

  const handleDockAction = () => {
    if (stage === 1 && routeStep < 2) {
      setRouteStep((s) => s + 1);
      return;
    }
    if (stage === 2 && add4Step < max4Step) {
      setAdd4Step((s) => s + 1);
      return;
    }
    if (stage === 3 && add5Step < max5Step) {
      setAdd5Step((s) => s + 1);
      return;
    }
    if (stage === 4 && alignStep < maxAlignStep) {
      setAlignStep((s) => s + 1);
      return;
    }
    if (stage === 5) {
      if (canCheckSolve) {
        setCheckedMap((p) => ({ ...p, [curTask.id]: true }));
        return;
      }
      if (solveIdx < SOLVE_Q1.length - 1) {
        setSolveIdx((i) => i + 1);
        return;
      }
    }
    nextSlide();
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 0) {
      setRouteStep(0);
      setAdd4Step(0);
      setAdd5Step(0);
      setAlignStep(0);
      setSlotMap({});
      setCheckedMap({});
      setSolveIdx(0);
      setVisitedSlides([1]);
    } else if (stage === 1) setRouteStep(0);
    else if (stage === 2) setAdd4Step(0);
    else if (stage === 3) setAdd5Step(0);
    else if (stage === 4) setAlignStep(0);
    else if (stage === 5) {
      setCheckedMap((p) => ({ ...p, [curTask.id]: false }));
      setSlotMap((p) => ({ ...p, [curTask.id]: {} }));
      setActiveSlot(`ans-${curTask.cols - 1}`);
    }
  };

  const partLabel =
    stage === 0
      ? 'Intro'
      : stage === 1
        ? 'Corridor'
        : stage === 2
          ? '1,855 + 1,862'
          : stage === 3
            ? 'Mahesh Trip'
            : stage === 4
              ? 'Right Align'
              : `Q1 ${curTask.tag}`;

  const hasSubSteps =
    (stage === 1 && routeStep < 2) ||
    (stage === 2 && add4Step < max4Step) ||
    (stage === 3 && add5Step < max5Step) ||
    (stage === 4 && alignStep < maxAlignStep) ||
    (stage === 5 && solveIdx < SOLVE_Q1.length - 1);

  const actionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : canCheckSolve
        ? tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')
        : hasSubSteps
          ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
          : stage === TOTAL_SLIDES - 1
            ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
            : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const isSuccess =
    (stage === 1 && routeStep === 2) ||
    (stage === 2 && add4Step >= max4Step) ||
    (stage === 3 && add5Step >= max5Step) ||
    (stage === 4 && alignStep >= maxAlignStep) ||
    (stage === 5 && curSolvedClean);

  const feedbackText =
    stage === 0
      ? tr('World longest land route: Talon to Sagres is 15,150 km. Tap Start Activity to explore India’s corridor.', 'दुनिया की सबसे लंबी सड़क 15,150 किमी है। भारत का उत्तर–दक्षिण मार्ग देखने Start Activity दबाएँ।', 'વિશ્વનો સૌથી લાંબો માર્ગ 15,150 કિમી છે. ભારતનો માર્ગ જોવા Start Activity દબાવો.')
      : stage === 1
        ? routeStep === 2
          ? tr('Srinagar to Kanniyakumari = 1,855 km + 1,862 km.', 'श्रीनगर से कन्याकुमारी = 1,855 किमी + 1,862 किमी।', 'શ્રીનગર થી કન્યાકુમારી = 1,855 કિમી + 1,862 કિમી.')
          : tr('Tap Next Step to trace the North–South Corridor stops.', 'उत्तर–दक्षिण गलियारे के पड़ाव देखने Next Step दबाएँ।', 'માર્ગના તબક્કા જોવા Next Step દબાવો.')
        : stage === 2
          ? pick(lang, curAdd4Micro.en, curAdd4Micro.hi, curAdd4Micro.gu)
          : stage === 3
            ? pick(lang, curAdd5Micro.en, curAdd5Micro.hi, curAdd5Micro.gu)
            : stage === 4
              ? alignStep === 0
                ? tr('Wrong: 54 is pushed left! Tap Next Step to align Ones against the Right Wall.', 'गलत: 54 बाईं ओर खिसका है! दाईं दीवार से सटाने Next Step दबाएँ।', 'ખોટું: 54 ડાબી બાજુ ખસેડ્યું છે! જમણી દિવાલ પર ગોઠવવા Next Step દબાવો.')
                : pick(lang, curAlignMicro.en, curAlignMicro.hi, curAlignMicro.gu)
              : curSolvedClean
                ? tr(`Correct! ${curTask.a.toLocaleString()} + ${curTask.b.toLocaleString()} = ${curTask.ans.toLocaleString()}.`, `सही! कुल = ${curTask.ans.toLocaleString()}।`, `સાચું! સરવાળો = ${curTask.ans.toLocaleString()}.`)
                : tr('Fill digits right to left against the amber Right Wall, then click Check Answer.', 'दाईं दीवार से बाईं ओर अंक भरें, फिर Check Answer दबाएँ।', 'જમણી દિવાલથી ડાબે અંક ભરો, પછી Check Answer દબાવો.');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={stage >= 5 ? 'Let Us Solve' : 'The Longest Land Route'}
        partLabel={partLabel}
        subtitle={stage <= 1 ? 'Book p. 46' : stage <= 4 ? 'Book p. 47' : 'Book p. 48'}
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
          visual={
            <img
              src={`${import.meta.env.BASE_URL}images/india-corridor.jpg`}
              alt="India North-South Corridor highway scenic illustration"
              className="w-76 h-52 object-cover rounded-2xl border border-white/80 shadow-md"
            />
          }
          headline={tr(
            'The Longest Land Route—Adding Large Numbers',
            'सबसे लंबा सड़क मार्ग — बड़ी संख्याओं का जोड़',
            'સૌથી લાંબો જમીન માર્ગ — મોટી સંખ્યાઓના સરવાળા'
          )}
          body={tr(
            'The world’s longest drivable land route runs 15,150 km from Talon (Russia) to Sagres (Portugal). In India, the North–South Corridor stretches from Srinagar to Kanniyakumari!',
            'दुनिया का सबसे लंबा सड़क मार्ग रूस से पुर्तगाल तक 15,150 किमी लंबा है। भारत में उत्तर–दक्षिण गलियारा श्रीनगर से कन्याकुमारी तक फैला है!',
            'વિશ્વનો સૌથી લાંબો જમીન માર્ગ 15,150 કિમી છે. ભારતમાં ઉત્તર–દક્ષિણ કોરિડોર શ્રીનગરથી કન્યાકુમારી સુધી જાય છે!'
          )}
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {routeStep === 0
              ? tr('The North–South Corridor starts at Srinagar in Jammu & Kashmir.', 'उत्तर–दक्षिण गलियारा जम्मू और कश्मीर के श्रीनगर से शुरू होता है।', 'ઉત્તર–દક્ષિણ કોરિડોર જમ્મુ-કાશ્મીરના શ્રીનગરથી શરૂ થાય છે.')
              : routeStep === 1
                ? tr('First leg: From Srinagar to a central town (Nagpur/Midpoint) along the highway is 1,855 km.', 'पहला भाग: श्रीनगर से मध्य शहर तक की दूरी 1,855 किमी है।', 'પ્રથમ તબક્કો: શ્રીનગરથી વચ્ચેના સ્થળ સુધી 1,855 કિમી છે.')
                : tr('Second leg: From there to Kanniyakumari (southern tip of India) is 1,862 km. What is the total length of the North–South Corridor?', 'दूसरा भाग: वहाँ से भारत के दक्षिणी सिरे कन्याकुमारी तक 1,862 किमी है। उत्तर–दक्षिण गलियारे की कुल लंबाई कितनी है?', 'બીજો તબક્કો: ત્યાંથી કન્યાકુમારી સુધી 1,862 કિમી છે. કુલ લંબાઈ કેટલી થાય?')}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10 px-6">
            <IndiaCorridorMap routeStep={routeStep} />

            <div className="flex-1 max-w-lg flex flex-col gap-3.5">
              <div className="flex justify-start">
                <StepDots total={3} current={routeStep} onSelect={setRouteStep} />
              </div>

              <button
                type="button"
                onClick={() => setRouteStep(0)}
                className={`p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  routeStep === 0 ? 'bg-sky-50 border-sky-400 text-sky-950' : 'bg-white border-sky-200 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                    <MapPin size={20} />
                  </span>
                  <div>
                    <div className="text-lg font-bold">{tr('Start: Srinagar (North)', 'शुरुआत: श्रीनगर (उत्तर)', 'શરૂઆત: શ્રીનગર (ઉત્તર)')}</div>
                    <div className="text-sm font-medium text-slate-600">{tr('Jammu & Kashmir highway start point', 'जम्मू-कश्मीर से यात्रा की शुरुआत', 'જમ્મુ-કાશ્મીરથી મુસાફરીની શરૂઆત')}</div>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-900 font-bold text-sm tabular-nums">0 km</span>
              </button>

              <button
                type="button"
                onClick={() => setRouteStep(1)}
                className={`p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  routeStep === 1
                    ? 'bg-blue-50 border-blue-500 text-blue-950'
                    : routeStep > 1
                      ? 'bg-white border-blue-200 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0 ${routeStep >= 1 ? 'bg-amber-400 text-amber-950' : 'bg-slate-200 text-slate-400'}`}>
                    1
                  </span>
                  <div>
                    <div className="text-lg font-bold">{tr('Srinagar → Midpoint', 'श्रीनगर → मध्य बिंदु', 'શ્રીનગર → વચ્ચેનું સ્થળ')}</div>
                    <div className="text-sm font-medium opacity-80">{tr('Northern stretch across plains', 'उत्तरी राजमार्ग का हिस्सा', 'ઉત્તર ભારતનો હાઇવે માર્ગ')}</div>
                  </div>
                </div>
                <span className={`px-3.5 py-1 rounded-full font-bold text-base tabular-nums ${routeStep >= 1 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                  {routeStep >= 1 ? '1,855 km' : '? km'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRouteStep(2)}
                className={`p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  routeStep === 2
                    ? 'bg-rose-50 border-rose-500 text-rose-950'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${routeStep >= 2 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    <MapPin size={20} />
                  </span>
                  <div>
                    <div className="text-lg font-bold">{tr('Midpoint → Kanniyakumari (South)', 'मध्य बिंदु → कन्याकुमारी (दक्षिण)', 'વચ્ચેનું સ્થળ → કન્યાકુમારી (દક્ષિણ)')}</div>
                    <div className="text-sm font-medium opacity-80">{tr('Reaching India’s southern tip', 'भारत के दक्षिणी सिरे तक', 'ભારતના દક્ષિણ છેડા સુધી')}</div>
                  </div>
                </div>
                <span className={`px-3.5 py-1 rounded-full font-bold text-base tabular-nums ${routeStep >= 2 ? 'bg-rose-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                  {routeStep >= 2 ? '1,862 km' : '? km'}
                </span>
              </button>

              {routeStep === 2 && (
                <div className="px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-lg font-bold tabular-nums text-center">
                  {tr('Total Corridor Length = 1,855 km + 1,862 km = ?', 'कुल लंबाई = 1,855 किमी + 1,862 किमी = ?', 'કુલ લંબાઈ = 1,855 કિમી + 1,862 કિમી = ?')}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {tr(
                'What is the total length of the North–South Corridor? Add 1,855 km + 1,862 km.',
                'उत्तर–दक्षिण गलियारे की कुल लंबाई कितनी है? जोड़ें 1,855 किमी + 1,862 किमी।',
                'ઉત્તર–દક્ષિણ કોરિડોરની કુલ લંબાઈ કેટલી છે? ઉમેરો 1,855 કિમી + 1,862 કિમી.'
              )}
            </QuestionHeader>
            <span className="text-sm font-semibold text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
              {tr(`Step ${add4Step} of ${max4Step}`, `चरण ${add4Step} / ${max4Step}`, `પગલું ${add4Step} / ${max4Step}`)}
            </span>
          </div>

          <WorkedAdd14View
            idKey="corridor"
            a={1855}
            b={1862}
            model={add4Model}
            step={add4Step}
            solvedText={`1,855 + 1,862 = 3,717 ${tr('km', 'किमी', 'કિમી')}`}
          />
        </div>
      )}

      {stage === 3 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {tr(
                'Mahesh spent ₹21,880 on fuel and toll, and ₹38,900 on other things during a road trip. How much money did he spend in total?',
                'महेश ने सड़क यात्रा में ईंधन व टोल पर ₹21,880 और अन्य चीज़ों पर ₹38,900 खर्च किए। उसने कुल कितने रुपये खर्च किए?',
                'મહેશે રોડ ટ્રીપમાં ઈંધણ-ટોલ પર ₹21,880 અને અન્ય ખર્ચ ₹38,900 કર્યો. તેણે કુલ કેટલા રૂપિયા ખર્ચ્યા?'
              )}
            </QuestionHeader>
            <span className="text-sm font-semibold text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
              {tr(`Step ${add5Step} of ${max5Step}`, `चरण ${add5Step} / ${max5Step}`, `પગલું ${add5Step} / ${max5Step}`)}
            </span>
          </div>

          <WorkedAdd14View
            idKey="mahesh"
            a={21880}
            b={38900}
            model={add5Model}
            step={add5Step}
            solvedText="₹21,880 + ₹38,900 = ₹60,780"
          />
        </div>
      )}

      {stage === 4 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {tr(
                'Can we add numbers without writing TTh, Th, H, T, O? Always align the last digits (Ones) on the right: 267 + 54.',
                'क्या हम बिना TTh, Th, H, T, O लिखे संख्याएँ जोड़ सकते हैं? हमेशा दाईं तरफ इकाई के अंक एक साथ रखें: 267 + 54।',
                'શું આપણે TTh, Th, H, T, O લખ્યા વગર સરવાળો કરી શકીએ? હંમેશા જમણી બાજુ એકમના અંક ગોઠવો: 267 + 54.'
              )}
            </QuestionHeader>
            <span className="text-sm font-semibold text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
              {tr(`Step ${alignStep} of ${maxAlignStep}`, `चरण ${alignStep} / ${maxAlignStep}`, `પગલું ${alignStep} / ${maxAlignStep}`)}
            </span>
          </div>

          {alignStep === 0 ? (
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
              <div className="flex items-center justify-center select-none tabular-nums">
                <span className="text-5xl font-bold mr-4 mt-14 text-rose-500">+</span>
                <div className="relative rounded-2xl border-2 border-rose-500 shadow-sm overflow-hidden bg-rose-50/70">
                  <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-amber-500 z-10 pointer-events-none" />
                  <div
                    style={{ gridTemplateColumns: 'repeat(3, minmax(74px, 88px))' }}
                    className="grid text-center"
                  >
                    {[0, 1, 2].map((col) => (
                      <div
                        key={col}
                        className={`${col < 2 ? 'border-r border-rose-200' : ''} border-b-2 border-rose-400 py-2 px-1 flex flex-col items-center gap-1.5`}
                      >
                        <div className="min-w-[44px] h-8 px-1.5 rounded-full border-2 border-dashed border-rose-300 bg-white/60" />
                      </div>
                    ))}
                    {[2, 6, 7].map((d, col) => (
                      <div
                        key={`wa-${col}`}
                        className={`${col < 2 ? 'border-r border-rose-200' : ''} h-14 flex items-center justify-center text-4xl font-bold text-slate-900`}
                      >
                        {d}
                      </div>
                    ))}
                    <div className="border-r border-rose-200 border-b-[2.5px] border-rose-400 h-14 flex items-center justify-center text-4xl font-bold text-rose-600">
                      5
                    </div>
                    <div className="border-r border-rose-200 border-b-[2.5px] border-rose-400 h-14 flex items-center justify-center text-4xl font-bold text-rose-600">
                      4
                    </div>
                    <div className="border-b-[2.5px] border-rose-400 h-14 flex items-center justify-center text-4xl font-bold text-slate-300">
                      _
                    </div>
                    {[0, 1, 2].map((col) => (
                      <div
                        key={`wans-${col}`}
                        className={`${col < 2 ? 'border-r border-rose-200' : ''} border-b-[5px] border-double border-rose-400 h-16 flex items-center justify-center text-3xl font-bold bg-white/75 text-slate-300`}
                      >
                        ·
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="w-full max-w-xl bg-rose-50 border border-rose-300 rounded-2xl px-5 py-3.5 shadow-xs flex items-center justify-between gap-4">
                <span className="text-lg font-semibold text-rose-950">
                  {tr(
                    'Wrong: 54 is pushed left! Always align the last digits (Ones) on the right.',
                    'गलत: 54 बाईं तरफ खिसका है! हमेशा आखिरी अंक (इकाई) दाईं ओर मिलाएँ।',
                    'ખોટું: 54 ડાબી બાજુ ખસેડ્યું છે! હંમેશા છેલ્લો અંક (એકમ) જમણી બાજુ ગોઠવો.'
                  )}
                </span>
                <span className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-lg font-bold whitespace-nowrap shrink-0 tabular-nums">
                  267 + 54
                </span>
              </div>
            </div>
          ) : (
            <WorkedAdd14View
              idKey="align267"
              a={267}
              b={54}
              model={alignModel}
              step={alignStep - 1}
              solvedText="267 + 54 = 321"
              rightWall
              hideHeaders
            />
          )}
        </div>
      )}

      {stage === 5 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tr(
              `1. Add the following numbers: ${curTask.tag} ${curTask.a.toLocaleString()} + ${curTask.b.toLocaleString()}`,
              `1. निम्नलिखित संख्याओं को जोड़ें: ${curTask.tag} ${curTask.a.toLocaleString()} + ${curTask.b.toLocaleString()}`,
              `1. નીચેની સંખ્યાઓનો સરવાળો કરો: ${curTask.tag} ${curTask.a.toLocaleString()} + ${curTask.b.toLocaleString()}`
            )}
          </QuestionHeader>

          <div className="flex items-center justify-center gap-2 pt-0.5">
            <StepDots total={SOLVE_Q1.length} current={solveIdx} onSelect={setSolveIdx} />
            <div className="flex items-center gap-1 ml-3">
              {SOLVE_Q1.map((q, idx) => {
                const solved = isTaskSolved(q);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setSolveIdx(idx)}
                    className={`px-3 py-1 rounded-full text-sm font-semibold border tabular-nums cursor-pointer inline-flex items-center gap-1 transition-colors ${
                      idx === solveIdx
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : solved
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    1{q.tag} {solved && <Check size={13} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-between gap-8 px-4">
            <div className="flex-1 flex flex-col gap-3">
              <div className="flex items-center">
                <span className="text-4xl font-bold text-slate-800 mr-2.5 mt-10">+</span>
                <div className="relative bg-[#E9DCE8] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden tabular-nums">
                  <div className="absolute right-0 top-0 bottom-0 w-1 bg-amber-500 z-10 pointer-events-none" />
                  <div
                    style={{ gridTemplateColumns: `repeat(${curTask.cols}, minmax(54px, 64px))` }}
                    className="grid text-center"
                  >
                    {Array.from({ length: curTask.cols }, (_, col) => {
                      const sKey = `carry-${col}`;
                      const arr = getSlotArr(curTask.id, sKey);
                      const isHover = dragDigit?.hover === sKey;
                      const isAct = activeSlot === sKey && arr.length === 0;
                      return (
                        <div
                          key={sKey}
                          className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-b-2 border-slate-700 py-1.5 px-1 flex items-center justify-center`}
                        >
                          {col < curTask.cols - 1 ? (
                            <div
                              ref={(el) => {
                                slotRefs.current[sKey] = el;
                              }}
                              onPointerDown={() => setActiveSlot(sKey)}
                              style={{ touchAction: 'none' }}
                              className={`w-11 h-7 rounded-full border-2 flex items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                                isHover
                                  ? 'border-blue-600 bg-blue-100 ring-2 ring-blue-300'
                                  : isAct
                                    ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200'
                                    : 'border-fuchsia-600 bg-white/80'
                              }`}
                            >
                              {arr.map((digit, dIdx) => (
                                <button
                                  key={dIdx}
                                  type="button"
                                  onPointerDown={(e) => startDigitDrag(digit, sKey, e, dIdx)}
                                  style={{ touchAction: 'none' }}
                                  className="min-w-[18px] h-5 px-1 rounded-full bg-fuchsia-100 hover:bg-rose-100 text-xs font-bold text-slate-900 flex items-center justify-center cursor-grab"
                                >
                                  {digit}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs font-semibold text-amber-900">
                              {tr('Right', 'दायाँ', 'જમણું')}
                            </span>
                          )}
                        </div>
                      );
                    })}

                    {toPaddedDigits(curTask.a, curTask.cols).map((d, col) => (
                      <div
                        key={`na-${col}`}
                        className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-slate-500/40 h-10 flex items-center justify-center text-2xl font-bold text-slate-900`}
                      >
                        {d ?? ''}
                      </div>
                    ))}

                    {toPaddedDigits(curTask.b, curTask.cols).map((d, col) => (
                      <div
                        key={`nb-${col}`}
                        className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-slate-500/40 border-b-[2.5px] border-slate-800 h-10 flex items-center justify-center text-2xl font-bold text-slate-900`}
                      >
                        {d ?? ''}
                      </div>
                    ))}

                    {expAnsDigits.map((expD, col) => {
                      const sKey = `ans-${col}`;
                      const arr = getSlotArr(curTask.id, sKey);
                      const isColOk = evalSlot(arr) === expD;
                      const isHover = dragDigit?.hover === sKey;
                      const cls = isHover
                        ? 'bg-blue-100 border-blue-600 text-blue-800 ring-2 ring-blue-200'
                        : arr.length === 0
                          ? activeSlot === sKey
                            ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-200'
                            : 'bg-white/90 border-slate-400'
                          : isCurChecked
                            ? isColOk
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                              : 'bg-rose-50 border-rose-500 text-rose-700'
                            : activeSlot === sKey
                              ? 'bg-sky-50 border-blue-500 ring-2 ring-blue-100'
                              : 'bg-sky-50 border-sky-500';

                      return (
                        <div
                          key={sKey}
                          className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-slate-500/40 border-b-[5px] border-double border-slate-800 h-13 flex items-center justify-center p-1`}
                        >
                          <div
                            ref={(el) => {
                              slotRefs.current[sKey] = el;
                            }}
                            onPointerDown={() => setActiveSlot(sKey)}
                            style={{ touchAction: 'none' }}
                            className={`w-full h-10 rounded border-2 px-0.5 flex items-center justify-center gap-0.5 cursor-pointer transition-colors ${cls}`}
                          >
                            {arr.map((digit, dIdx) => (
                              <button
                                key={dIdx}
                                type="button"
                                onPointerDown={(e) => startDigitDrag(digit, sKey, e, dIdx)}
                                style={{ touchAction: 'none' }}
                                className={`rounded font-bold flex items-center justify-center cursor-grab ${
                                  arr.length === 2 ? 'w-5 h-7 text-xs bg-white border border-slate-300' : 'w-8 h-8 text-xl bg-white/85'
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

              <div className="flex items-center gap-3">
                <div className="flex flex-wrap gap-1.5 p-2.5 rounded-2xl bg-white/80 border border-slate-200">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                      style={{ touchAction: 'none' }}
                      className="w-10 h-10 rounded-xl bg-white border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50 text-lg font-bold text-blue-900 cursor-grab active:cursor-grabbing tabular-nums transition-colors"
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <CartoonCalculator />
          </div>
        </div>
      )}

      {dragDigit && (
        <DragGhostPortal>
          <div
            style={{
              position: 'fixed',
              left: dragDigit.x,
              top: dragDigit.y,
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
              zIndex: 9999,
            }}
            className="w-11 h-11 rounded-xl bg-blue-600 text-white text-xl font-bold shadow-xl flex items-center justify-center tabular-nums"
          >
            {dragDigit.val}
          </div>
        </DragGhostPortal>
      )}

      <BottomActionDock
        showMiniMascot={stage > 0}
        mascotMood={isSuccess ? 'dance' : isCurChecked ? 'thinking' : 'curious'}
        status={isSuccess ? 'success' : (stage === 5 && isCurChecked && !curSolvedClean) ? 'warning' : 'info'}
        feedbackText={feedbackText}
        onPrevious={stage > 0 ? backSlide : undefined}
        actionLabel={actionLabel}
        onAction={handleDockAction}
      />
    </LessonStage>
  );
};
