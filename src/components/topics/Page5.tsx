import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Delete, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { useI18n } from '../../i18n/useI18n';
import { DragGhostPortal } from '../ui/DragGhostPortal';
import {
  BottomActionDock,
  LessonStage,
  LessonTopBar,
  OpenIntroCanvas,
  QuestionHeader,
  StepDots,
} from '../ui/LessonStage';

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
    shortcutFormula: '237 + 242 = 479 (3 equal pairs) → 3 × 479',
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
          <button type="button" onClick={() => pressOp('×')} className={`h-9 rounded-xl border-2 border-b-4 text-lg font-bold cursor-pointer ${pendingOp === '×' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-violet-500 hover:bg-violet-600 border-violet-700 text-white'}`}>×</button>
          {['4', '5', '6'].map((d) => (
            <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer">{d}</button>
          ))}
          <button type="button" onClick={() => pressOp('+')} className={`h-9 rounded-xl border-2 border-b-4 text-lg font-bold cursor-pointer ${pendingOp === '+' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-sky-400 hover:bg-sky-500 border-sky-600 text-white'}`}>+</button>
          {['1', '2', '3'].map((d) => (
            <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer">{d}</button>
          ))}
          <button type="button" onClick={() => pressOp('−')} className={`h-9 rounded-xl border-2 border-b-4 text-lg font-bold cursor-pointer ${pendingOp === '−' ? 'bg-amber-500 border-amber-700 text-white' : 'bg-rose-400 hover:bg-rose-500 border-rose-600 text-white'}`}>−</button>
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

const RainbowArcDiagram: React.FC<{
  nums: number[];
  sum?: number | string;
  showBottomOuter?: boolean;
  showTopInner?: boolean;
  balanceTransfer?: boolean;
  compact?: boolean;
}> = ({ nums, sum, showBottomOuter = true, showTopInner = true, balanceTransfer = false, compact = false }) => {
  const n = nums.length;
  const W = 600;
  const xOf = (idx: number) => ((idx + 0.5) / n) * W;

  const pairs: Array<{ i: number; j: number; val: number; pos: 'top' | 'bottom'; depth: number }> = [];
  if (!balanceTransfer) {
    for (let i = 0; i < Math.floor(n / 2); i++) {
      const j = n - 1 - i;
      if (i === 0) pairs.push({ i, j, val: nums[i] + nums[j], pos: 'bottom', depth: n >= 6 ? 68 : 42 });
      else if (i === 1) pairs.push({ i, j, val: nums[i] + nums[j], pos: 'top', depth: 42 });
      else pairs.push({ i, j, val: nums[i] + nums[j], pos: 'bottom', depth: 14 });
    }
  }

  const hasMid = n % 2 === 1;
  const midIdx = Math.floor(n / 2);
  const topPairs = pairs.filter((p) => p.pos === 'top');
  const botPairs = pairs.filter((p) => p.pos === 'bottom');
  const gridColsCls =
    n === 3 ? 'grid-cols-3' : n === 4 ? 'grid-cols-4' : n === 5 ? 'grid-cols-5' : 'grid-cols-6';

  const firstVal = nums[0];
  const midVal = nums[1];
  const lastVal = nums[n - 1];

  return (
    <div
      className={`w-full ${compact ? 'max-w-[500px]' : 'max-w-[460px]'} grid ${
        sum !== undefined ? 'grid-cols-[minmax(0,1fr)_auto] gap-x-2' : 'grid-cols-1'
      } items-center select-none`}
    >
      {balanceTransfer && n === 3 && (
        <>
          <div className="w-full px-2 flex flex-col items-center">
            {showBottomOuter ? (
              <>
                <div className="mb-1 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-500 text-emerald-900 text-sm font-bold tabular-nums whitespace-nowrap">
                  {`gives +1 (${lastVal}→${midVal}, ${firstVal}→${midVal})`}
                </div>
                <div className="w-full h-10 relative">
                  <svg viewBox="0 0 600 44" className="w-full h-full overflow-visible">
                    <defs>
                      <marker id={`arrowTransferLeft-${firstVal}`} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                        <path d="M 0 0 L 7 3.5 L 0 7 z" fill="#059669" />
                      </marker>
                    </defs>
                    <motion.path
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 0.55 }}
                      d={`M ${xOf(2)},38 Q ${xOf(1)},2 ${xOf(0)},34`}
                      fill="none"
                      stroke="#059669"
                      strokeWidth="4"
                      strokeLinecap="round"
                      markerEnd={`url(#arrowTransferLeft-${firstVal})`}
                    />
                    <circle cx={xOf(2)} cy="38" r="5" fill="#059669" />
                  </svg>
                </div>
              </>
            ) : (
              <div className="h-[74px]" />
            )}
          </div>
          {sum !== undefined && <div />}
        </>
      )}

      {!balanceTransfer && topPairs.length > 0 && (
        <>
          <div className="w-full px-2 h-14 relative">
            {showTopInner && (
              <svg viewBox="0 0 600 60" className="w-full h-full overflow-visible">
                {topPairs.map((p) => {
                  const x1 = xOf(p.i);
                  const x2 = xOf(p.j);
                  const xm = (x1 + x2) / 2;
                  const yCtrl = 56 - p.depth * 1.15;
                  const yMid = (56 + 2 * yCtrl + 56) / 4;
                  const badgeW = Math.max(60, String(p.val).length * 16 + 24);
                  return (
                    <g key={`top-${p.i}`}>
                      <motion.path
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.45 }}
                        d={`M ${x1},56 Q ${xm},${yCtrl} ${x2},56`}
                        fill="none"
                        stroke="#E11D48"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      <circle cx={x1} cy="56" r="5" fill="#E11D48" />
                      <circle cx={x2} cy="56" r="5" fill="#E11D48" />
                      <rect
                        x={xm - badgeW / 2}
                        y={yMid - 14}
                        width={badgeW}
                        height="28"
                        rx="10"
                        fill="#FFF1F2"
                        stroke="#FB7185"
                        strokeWidth="2.5"
                      />
                      <text x={xm} y={yMid + 7} textAnchor="middle" fill="#BE123C" fontSize="20" fontWeight="700">
                        {p.val}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
          {sum !== undefined && <div />}
        </>
      )}

      <div className={`w-full grid ${gridColsCls} gap-1.5 p-2 rounded-2xl bg-white border-2 border-slate-700 shadow-xs`}>
        {nums.map((num, idx) => {
          const isMid = hasMid && idx === midIdx;
          const isOuter = idx === 0 || idx === n - 1;
          const boxBg =
            balanceTransfer && isMid
              ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
              : showTopInner && isMid
                ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                : showBottomOuter && isOuter
                  ? 'bg-rose-50 border-rose-400 text-rose-800'
                  : showTopInner
                    ? 'bg-amber-50 border-amber-400 text-amber-900'
                    : 'bg-slate-50 border-slate-200 text-slate-900';
          return (
            <div key={`${num}-${idx}`} className="flex items-center justify-center relative">
              <div className={`w-full py-1.5 rounded-xl border-2 text-center font-bold tabular-nums ${compact ? 'text-lg' : 'text-xl'} ${boxBg}`}>
                {num}
              </div>
              {idx < n - 1 && (
                <span className="absolute -right-2 text-sm font-bold text-slate-400 z-10 pointer-events-none">+</span>
              )}
            </div>
          );
        })}
      </div>

      {sum !== undefined && (
        <div className="shrink-0 flex items-center gap-1.5 text-xl font-bold text-slate-800 tabular-nums">
          <span>=</span>
          <span className="px-3 py-1.5 rounded-xl bg-blue-100 border-2 border-blue-400 text-blue-900 min-w-[46px] text-center">
            {sum}
          </span>
        </div>
      )}

      {!balanceTransfer && (
        <>
          <div className={`w-full px-2 relative ${n >= 6 ? 'h-20' : 'h-14'}`}>
            {showBottomOuter && (
              <svg viewBox={n >= 6 ? '0 0 600 84' : '0 0 600 60'} className="w-full h-full overflow-visible">
                {botPairs.map((p) => {
                  const x1 = xOf(p.i);
                  const x2 = xOf(p.j);
                  const xm = (x1 + x2) / 2;
                  const yCtrl = 4 + p.depth * 1.15;
                  const yMid = (4 + 2 * yCtrl + 4) / 4;
                  const yBadge = n >= 6 && p.i === 0 ? yMid + 7 : yMid;
                  const badgeW = Math.max(60, String(p.val).length * 16 + 24);
                  return (
                    <g key={`bot-${p.i}`}>
                      <motion.path
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.45 }}
                        d={`M ${x1},4 Q ${xm},${yCtrl} ${x2},4`}
                        fill="none"
                        stroke="#E11D48"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      <circle cx={x1} cy="4" r="5" fill="#E11D48" />
                      <circle cx={x2} cy="4" r="5" fill="#E11D48" />
                      <rect
                        x={xm - badgeW / 2}
                        y={yBadge - 14}
                        width={badgeW}
                        height="28"
                        rx="10"
                        fill="#FEF3C7"
                        stroke="#F59E0B"
                        strokeWidth="2.5"
                      />
                      <text x={xm} y={yBadge + 7} textAnchor="middle" fill="#92400E" fontSize="20" fontWeight="700">
                        {p.val}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
          {sum !== undefined && <div />}
        </>
      )}
    </div>
  );
};

const TOTAL_SLIDES = 5;

export const Page5: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [introStep, setIntroStep] = useState(0);
  const [boxStep, setBoxStep] = useState(0);
  const [q3Step, setQ3Step] = useState<0 | 1>(0);
  const [q3Ans5, setQ3Ans5] = useState<number | null>(null);
  const [q3Ans6, setQ3Ans6] = useState<number | null>(null);
  const [q3Checked5, setQ3Checked5] = useState(false);
  const [q3Checked6, setQ3Checked6] = useState(false);

  const [arcGroup, setArcGroup] = useState<'3' | '4' | '5'>('3');
  const [arcStep, setArcStep] = useState(2);

  const [solveIdx, setSolveIdx] = useState(0);
  const [digitsMap, setDigitsMap] = useState<Record<string, number[]>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [showArcHintMap, setShowArcHintMap] = useState<Record<string, boolean>>({});

  interface DigitDrag {
    val: number;
    origin: 'tray' | 'ans' | 'q3tray' | 'q3slot';
    originIdx?: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    hover: boolean;
    hoverQ3?: boolean;
  }
  const [dragDigit, setDragDigit] = useState<DigitDrag | null>(null);
  const dragRef = useRef<DigitDrag | null>(null);
  const ansBoxRef = useRef<HTMLDivElement | null>(null);
  const q3SlotRef = useRef<HTMLButtonElement | null>(null);

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    if (nextStage === 4) setSolveIdx(0);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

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

  const handlerRef = useRef({ taskId: curTask.id, appendDigit, removeDigitAt });
  handlerRef.current = { taskId: curTask.id, appendDigit, removeDigitAt };

  const startDigitDrag = (
    val: number,
    origin: 'tray' | 'ans' | 'q3tray' | 'q3slot',
    e: React.PointerEvent,
    originIdx?: number
  ) => {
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
      hover: false,
      hoverQ3: false,
    };
    dragRef.current = p;
    setDragDigit(p);
  };

  const q3Ref = useRef({ q3Step, setQ3Ans5, setQ3Ans6, setQ3Checked5, setQ3Checked6 });
  q3Ref.current = { q3Step, setQ3Ans5, setQ3Ans6, setQ3Checked5, setQ3Checked6 };

  const isDragging = Boolean(dragDigit);

  useEffect(() => {
    if (!isDragging) return;

    const isHoverAns = (cx: number, cy: number) => {
      const r = ansBoxRef.current?.getBoundingClientRect();
      if (!r) return false;
      const pad = 10;
      return cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad;
    };

    const detectQ3Hover = (cx: number, cy: number): boolean => {
      const pad = 10;
      const r = q3SlotRef.current?.getBoundingClientRect();
      return Boolean(r && cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad);
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const d = dragRef.current;
      const isQ3 = d.origin === 'q3tray' || d.origin === 'q3slot';
      const nextP: DigitDrag = {
        ...d,
        x: e.clientX,
        y: e.clientY,
        hover: !isQ3 && isHoverAns(e.clientX, e.clientY),
        hoverQ3: isQ3 ? detectQ3Hover(e.clientX, e.clientY) : false,
      };
      dragRef.current = nextP;
      setDragDigit(nextP);
    };

    const onUp = (e: PointerEvent) => {
      const d = dragRef.current;
      dragRef.current = null;
      setDragDigit(null);
      if (!d) return;

      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      const isQ3 = d.origin === 'q3tray' || d.origin === 'q3slot';

      if (isQ3) {
        const { q3Step: stepNow, setQ3Ans5: s5, setQ3Ans6: s6, setQ3Checked5: sc5, setQ3Checked6: sc6 } = q3Ref.current;
        const hitQ3 = detectQ3Hover(e.clientX, e.clientY);
        const setVal = (v: number | null) => {
          if (stepNow === 0) {
            s5(v);
            sc5(false);
          } else {
            s6(v);
            sc6(false);
          }
        };
        if (dist < 7) {
          if (d.origin === 'q3tray') setVal(d.val);
          else setVal(null);
        } else {
          if (hitQ3) setVal(d.val);
          else if (d.origin === 'q3slot') setVal(null);
        }
        return;
      }

      const { taskId, appendDigit: addD, removeDigitAt: rmD } = handlerRef.current;
      const hit = isHoverAns(e.clientX, e.clientY);

      if (dist < 7) {
        if (d.origin === 'tray') addD(taskId, d.val);
        else if (d.originIdx !== undefined) rmD(taskId, d.originIdx);
      } else {
        if (hit && d.origin === 'tray') addD(taskId, d.val);
        else if (!hit && d.origin === 'ans' && d.originIdx !== undefined) rmD(taskId, d.originIdx);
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
      ? tr('Consecutive numbers increase by +1 each step with no numbers skipped.', 'लगातार संख्याएँ बिना किसी संख्या को छोड़े +1 से बढ़ती हैं।', 'ક્રમિક સંખ્યાઓ વચ્ચે +1 નો તફાવત હોય છે.')
      : stage === 2
        ? tr('Each consecutive row adds +1 to every number: 2 numbers → +2, 3 numbers → +3, 4 numbers → +4.', 'हर अगली पंक्ति में हर संख्या 1 बढ़ती है: 2 संख्या → +2, 3 → +3, 4 → +4।', 'દરેક નવી લાઇનમાં બધી સંખ્યા 1 વધે: 2 → +2, 3 → +3, 4 → +4.')
        : stage === 3
          ? tr('Pair outer numbers together! Example: 1+4 = 5 and 2+3 = 5, so 1+2+3+4 = 5+5 = 10.', 'बाहरी संख्याओं की जोड़ी बनाएँ! जैसे 1+4 = 5 और 2+3 = 5 → 5+5 = 10।', 'બહારની સંખ્યાઓની જોડી બનાવો! જેમ કે 1+4 = 5 અને 2+3 = 5 → 5+5 = 10.')
          : curTask.shortcutFormula;

  const curQ3Val = q3Step === 0 ? q3Ans5 : q3Ans6;
  const curQ3Exp = q3Step === 0 ? 5 : 6;
  const isCurQ3Checked = q3Step === 0 ? q3Checked5 : q3Checked6;
  const isCurQ3Right = isCurQ3Checked && curQ3Val === curQ3Exp;
  const canCheckQ3 = stage === 2 && boxStep === 2 && curQ3Val !== null && !isCurQ3Checked;

  const answerText =
    stage === 1
      ? '1, 2, 3, 4, 5 | 29, 30, 31, 32 | 512, 513 | 2023, 2024, 2025'
      : stage === 2
        ? boxStep === 2 && q3Step === 0
          ? tr('5 consecutive → +5', '5 लगातार → +5', '5 ક્રમિક → +5')
          : boxStep === 2 && q3Step === 1
            ? tr('6 consecutive → +6', '6 लगातार → +6', '6 ક્રમિક → +6')
            : tr('5 consecutive → +5 | 6 consecutive → +6', '5 लगातार → +5 | 6 लगातार → +6', '5 ક્રમિક → +5 | 6 ક્રમિક → +6')
        : stage === 3
          ? '1+2+3 = 6 | 1+2+3+4 = 10 | 1+2+3+4+5 = 15'
          : `${curTask.nums[0]} + … + ${curTask.nums[curTask.nums.length - 1]} = ${curTask.ans}`;

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-5');
      nextTopic();
    }
  };

  const backSlide = () => {
    if (stage === 2 && boxStep === 2 && q3Step === 1) {
      setQ3Step(0);
      return;
    }
    if (stage === 4 && solveIdx > 0) {
      setSolveIdx((i) => i - 1);
      return;
    }
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const canCheckSolve = stage === 4 && curDigits.length > 0 && !isCurChecked;

  const handleDockAction = () => {
    if (stage === 1 && introStep < 1) {
      setIntroStep(1);
      return;
    }
    if (stage === 2 && boxStep < 2) {
      if (boxStep === 1) setQ3Step(0);
      setBoxStep((s) => s + 1);
      return;
    }
    if (stage === 2 && boxStep === 2) {
      if (canCheckQ3) {
        if (q3Step === 0) setQ3Checked5(true);
        else setQ3Checked6(true);
        return;
      }
      if (q3Step === 0) {
        setQ3Step(1);
        return;
      }
    }
    if (stage === 3) {
      if (arcStep < 2) {
        setArcStep((s) => s + 1);
        return;
      }
      if (arcGroup === '3') {
        setArcGroup('4');
        setArcStep(1);
        return;
      }
      if (arcGroup === '4') {
        setArcGroup('5');
        setArcStep(1);
        return;
      }
    }
    if (stage === 4) {
      if (canCheckSolve) {
        setCheckedMap((p) => ({ ...p, [curTask.id]: true }));
        return;
      }
      if (solveIdx < SOLVE_TASKS.length - 1) {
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
      setIntroStep(0);
      setBoxStep(0);
      setQ3Step(0);
      setQ3Ans5(null);
      setQ3Ans6(null);
      setQ3Checked5(false);
      setQ3Checked6(false);
      setArcGroup('3');
      setArcStep(1);
      setDigitsMap({});
      setCheckedMap({});
      setSolveIdx(0);
      setVisitedSlides([1]);
    } else if (stage === 1) {
      setIntroStep(0);
    } else if (stage === 2) {
      setBoxStep(0);
      setQ3Step(0);
      setQ3Ans5(null);
      setQ3Ans6(null);
      setQ3Checked5(false);
      setQ3Checked6(false);
    } else if (stage === 3) {
      setArcStep(1);
    } else if (stage === 4) {
      setCheckedMap((p) => ({ ...p, [curTask.id]: false }));
      setDigitsMap((p) => ({ ...p, [curTask.id]: [] }));
    }
  };

  const partLabel =
    stage === 0
      ? 'Intro'
      : stage === 1
        ? 'Meaning'
        : stage === 2
          ? boxStep === 2
            ? `Q3(${q3Step === 0 ? 'a' : 'b'})`
            : 'Q1–Q3'
          : stage === 3
            ? 'Pairing'
            : curTask.isExtra
              ? `Bonus ${curTask.tag}`
              : `Solve ${curTask.tag}`;

  const hasSubSteps =
    (stage === 1 && introStep < 1) ||
    (stage === 2 && boxStep < 2) ||
    (stage === 3 && (arcStep < 2 || arcGroup !== '5')) ||
    (stage === 4 && solveIdx < SOLVE_TASKS.length - 1);

  const actionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : canCheckQ3 || canCheckSolve
        ? tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')
        : stage === 2 && boxStep === 2 && q3Step === 0
          ? tr('Next Question', 'अगला प्रश्न', 'આગળનો પ્રશ્ન')
          : hasSubSteps
            ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
            : stage === TOTAL_SLIDES - 1
              ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
              : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const isSuccess =
    (stage === 1 && introStep === 1) ||
    (stage === 2 && boxStep === 2 && isCurQ3Right) ||
    (stage === 3 && arcGroup === '5' && arcStep === 2) ||
    (stage === 4 && isCurRight);

  const feedbackText =
    stage === 0
      ? tr('Tap Start Activity to discover patterns in consecutive numbers.', 'लगातार संख्याओं के पैटर्न देखने Start Activity दबाएँ।', 'ક્રમિક સંખ્યાઓની પેટર્ન જોવા Start Activity દબાવો.')
      : stage === 1
        ? introStep === 0
          ? tr('Numbers like 1, 2, 3, 4, 5 follow right in order. Click Next Step to see the +1 jumps.', '1, 2, 3, 4, 5 एक के बाद एक आते हैं। +1 छलाँग देखने Next Step दबाएँ।', '1, 2, 3, 4, 5 ક્રમમાં આવે છે. +1 કૂદકા જોવા Next Step દબાવો.')
          : tr('Every consecutive number is +1 more than the previous one.', 'हर लगातार संख्या पिछली से +1 बड़ी होती है।', 'દરેક ક્રમિક સંખ્યા અગાઉની કરતાં +1 વધુ હોય છે.')
        : stage === 2
          ? boxStep < 2
            ? tr('Look at the 3 green boxes and tap Next Step to explore Odd/Even sums and differences.', 'तीनों हरे बॉक्स देखें और पैटर्न खोजने Next Step दबाएँ।', 'ત્રણેય લીલા ખાના જુઓ અને પેટર્ન શોધવા Next Step દબાવો.')
            : isCurQ3Right
              ? q3Step === 0
                ? tr('Spot on! For 5 consecutive numbers the jump is +5. Click Next Question for 3(b).', 'बिल्कुल सही! 5 लगातार संख्याओं पर +5 का अंतर है। 3(b) के लिए Next Question दबाएँ।', 'બિલકુલ સાચું! 5 ક્રમિક માટે +5 નો તફાવત છે. 3(b) માટે Next Question દબાવો.')
                : tr('Spot on! For 6 consecutive numbers the jump is +6. Continue to the next slide.', 'बिल्कुल सही! 6 लगातार संख्याओं पर +6 का अंतर है। अगली स्लाइड पर जाएँ।', 'બિલકુલ સાચું! 6 ક્રમિક માટે +6 નો તફાવત છે. આગળની સ્લાઇડ પર જાઓ.')
              : isCurQ3Checked
                ? tr('Not quite — tap or drag another number into the box.', 'यह सही नहीं है — बॉक्स में कोई और संख्या डालें।', 'ખોટો જવાબ — ખાનામાં બીજી સંખ્યા મૂકો.')
                : curQ3Val !== null
                  ? tr('Click Check Answer below to verify your answer.', 'अपना उत्तर जाँचने नीचे Check Answer दबाएँ।', 'તમારો જવાબ ચકાસવા નીચે Check Answer દબાવો.')
                  : q3Step === 0
                    ? tr('Drag or tap the difference for 5 consecutive sums into the box.', '5 लगातार जोड़ों के अंतर की संख्या बॉक्स में रखें।', '5 ક્રમિક સરવાળાનો તફાવત ખાનામાં મૂકો.')
                    : tr('Drag or tap the difference for 6 consecutive sums into the box.', '6 लगातार जोड़ों के अंतर की संख्या बॉक्स में रखें।', '6 ક્રમિક સરવાળાનો તફાવત ખાનામાં મૂકો.')
          : stage === 3
            ? tr('Outer + outer buddy pairs always have equal sums!', 'बाहरी जोड़ियों का जोड़ हमेशा बराबर होता है!', 'બહારની જોડીઓનો સરવાળો હંમેશા સરખો થાય છે!')
            : isCurRight
              ? tr(`Well done! Sum = ${curTask.ans}.`, `बहुत बढ़िया! कुल = ${curTask.ans}।`, `શાબાશ! સરવાળો = ${curTask.ans}.`)
              : isCurChecked
                ? tr('Double-check with the Rainbow Hint or Calculator and try again.', 'रेनबो हिंट या कैलकुलेटर से जाँच कर दोबारा भरें।', 'રેઈનબો હિન્ટ કે કેલ્ક્યુલેટરથી ફરી તપાસો.')
                : tr('Use the pairing shortcut and Calculator, then place digits in the answer box.', 'जोड़ी नियम और कैलकुलेटर से गिनें, फिर अंक बॉक्स में रखें।', 'જોડીની રીત અને કેલ્ક્યુલેટર વાપરી અંક ખાનામાં મૂકો.');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={stage >= 4 ? 'Let Us Solve' : 'Sums of Consecutive Numbers'}
        partLabel={partLabel}
        subtitle={stage <= 2 ? 'Book p. 45' : 'Book p. 46'}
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
          headline={tr('Sums of Consecutive Numbers', 'लगातार संख्याओं के जोड़', 'ક્રમિક સંખ્યાઓના સરવાળા')}
          body={tr(
            'Consecutive numbers follow one another without skipping any number, like 29, 30, 31, 32. Let us uncover clever patterns and shortcuts for adding them without adding directly!',
            'लगातार संख्याएँ बिना कोई संख्या छोड़े क्रम से आती हैं, जैसे 29, 30, 31, 32। आइए इन्हें बिना सीधे जोड़े हल करने के आसान पैटर्न खोजें!',
            'ક્રમિક સંખ્યાઓ કોઈ સંખ્યા છોડ્યા વગર ક્રમમાં આવે છે, જેમ કે 29, 30, 31, 32. ચાલો તેનો સરવાળો કરવાની સરળ પેટર્ન શોધીએ!'
          )}
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tr(
              'Consecutive numbers are numbers that follow one another in order without skipping any number:',
              'लगातार संख्याएँ वे संख्याएँ हैं जो बिना किसी संख्या को छोड़े क्रम से एक के बाद एक आती हैं:',
              'ક્રમિક સંખ્યાઓ એટલે કોઈ પણ સંખ્યા છોડ્યા વગર ક્રમમાં એક પછી એક આવતી સંખ્યાઓ:'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 px-6">
            <StepDots total={2} current={introStep} onSelect={setIntroStep} />

            <div className="w-full max-w-4xl grid grid-cols-2 gap-4">
              {[
                { nums: [1, 2, 3, 4, 5], color: 'bg-sky-50 border-sky-300 text-sky-900' },
                { nums: [29, 30, 31, 32], color: 'bg-amber-50 border-amber-300 text-amber-950' },
                { nums: [512, 513], color: 'bg-emerald-50 border-emerald-300 text-emerald-900' },
                { nums: [2023, 2024, 2025], color: 'bg-violet-50 border-violet-300 text-violet-900' },
              ].map((ex, gIdx) => (
                <div
                  key={gIdx}
                  className={`p-5 rounded-2xl border-2 flex flex-wrap items-center justify-center gap-2.5 ${ex.color}`}
                >
                  {ex.nums.map((n, i) => (
                    <React.Fragment key={n}>
                      <span className="px-4 py-2 rounded-xl bg-white shadow-xs text-2xl font-bold tabular-nums">
                        {n}
                      </span>
                      {i < ex.nums.length - 1 && (
                        <span
                          className={`text-base font-semibold px-2.5 py-0.5 rounded-full transition-colors ${
                            introStep >= 1 ? 'bg-slate-900 text-white' : 'text-slate-400'
                          }`}
                        >
                          +1 →
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {boxStep === 0
              ? tr(
                  'Q1. Look at the sums of 2, 3, and 4 consecutive numbers below — notice which sums are Even, Odd, or both!',
                  'प्र.1 नीचे 2, 3 और 4 लगातार संख्याओं के जोड़ देखें — कौन-से जोड़ सम, विषम या दोनों हैं?',
                  'પ્ર.1 નીચે 2, 3 અને 4 ક્રમિક સંખ્યાઓના સરવાળા જુઓ — કયા સરવાળા બેકી, એકી કે બંને છે?'
                )
              : boxStep === 1
                ? tr(
                    'Q2. Find the difference between any two successive sums in each box: it equals the count of consecutive numbers!',
                    'प्र.2 हर डिब्बे में दो लगातार जोड़ों का अंतर निकालें: अंतर उतनी ही संख्याओं की गिनती के बराबर है!',
                    'પ્ર.2 દરેક ખાનામાં બે ક્રમિક સરવાળા વચ્ચેનો તફાવત જુઓ: તફાવત જેટલી સંખ્યા ઉમેરીએ તેટલો જ થાય છે!'
                  )
                : q3Step === 0
                  ? tr(
                      'Q3(a). Look at the sums of 5 consecutive numbers — what is the difference between successive sums?',
                      'प्र.3(a) 5 लगातार संख्याओं के जोड़ देखें — दो लगातार जोड़ों के बीच कितना अंतर है?',
                      'પ્ર.3(a) 5 ક્રમિક સંખ્યાઓના સરવાળા જુઓ — બે ક્રમિક સરવાળા વચ્ચે કેટલો તફાવત છે?'
                    )
                  : tr(
                      'Q3(b). Look at the sums of 6 consecutive numbers — what is the difference between successive sums?',
                      'प्र.3(b) 6 लगातार संख्याओं के जोड़ देखें — दो लगातार जोड़ों के बीच कितना अंतर है?',
                      'પ્ર.3(b) 6 ક્રમિક સંખ્યાઓના સરવાળા જુઓ — બે ક્રમિક સરવાળા વચ્ચે કેટલો તફાવત છે?'
                    )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 px-2">
            <StepDots
              total={3}
              current={boxStep}
              onSelect={(idx) => {
                setBoxStep(idx);
                if (idx === 2) setQ3Step(0);
              }}
            />

            {boxStep < 2 ? (
              <div className="grid grid-cols-3 gap-4 w-full max-w-5xl">
                {[
                  {
                    count: 2,
                    title: tr('Sum of 2 consecutive', '2 लगातार संख्याओं का जोड़', '2 ક્રમિક સંખ્યાઓનો સરવાળો'),
                    rows: ['1 + 2 = 3', '2 + 3 = 5', '3 + 4 = 7', '4 + 5 = 9'],
                    parity: tr('Q1: Always Odd (3, 5, 7, 9)', 'प्र.1: हमेशा विषम (3, 5, 7, 9)', 'પ્ર.1: હંમેશા એકી (3, 5, 7, 9)'),
                    jump: '+2',
                  },
                  {
                    count: 3,
                    title: tr('Sum of 3 consecutive', '3 लगातार संख्याओं का जोड़', '3 ક્રમિક સંખ્યાઓનો સરવાળો'),
                    rows: ['1 + 2 + 3 = 6', '2 + 3 + 4 = 9', '3 + 4 + 5 = 12', '4 + 5 + 6 = 15'],
                    parity: tr('Q1: Even, Odd, Even, Odd…', 'प्र.1: बारी-बारी सम, विषम', 'પ્ર.1: વારાફરતી બેકી, એકી'),
                    jump: '+3',
                  },
                  {
                    count: 4,
                    title: tr('Sum of 4 consecutive', '4 लगातार संख्याओं का जोड़', '4 ક્રમિક સંખ્યાઓનો સરવાળો'),
                    rows: ['1 + 2 + 3 + 4 = 10', '2 + 3 + 4 + 5 = 14', '3 + 4 + 5 + 6 = 18', '4 + 5 + 6 + 7 = 22'],
                    parity: tr('Q1: Always Even (10, 14, 18, 22)', 'प्र.1: हमेशा सम (10, 14, 18, 22)', 'પ્ર.1: હંમેશા બેકી (10, 14, 18, 22)'),
                    jump: '+4',
                  },
                ].map((box) => (
                  <div
                    key={box.count}
                    className="rounded-2xl bg-[#D8E8C8] border-2 border-emerald-700/40 p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg font-bold text-emerald-950">{box.title}</span>
                      {boxStep >= 1 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-300 text-amber-950 text-sm font-bold shrink-0 tabular-nums">
                          Q2: {box.jump}
                        </span>
                      )}
                    </div>
                    <div className="space-y-1 text-base font-bold text-slate-900 tabular-nums">
                      {box.rows.map((r, rIdx) => (
                        <div key={rIdx} className="px-3 py-1 rounded-xl bg-white/80 flex items-center justify-between">
                          <span>{r}</span>
                          {boxStep >= 1 && rIdx > 0 && (
                            <span className="text-sm font-bold text-rose-600">{box.jump}</span>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-emerald-900/10 text-emerald-950 text-center text-sm font-bold">
                      {box.parity}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              (() => {
                const card =
                  q3Step === 0
                    ? {
                        val: q3Ans5,
                        exp: 5,
                        checked: q3Checked5,
                        title: tr('3(a) Difference of 5 consecutive sums', '3(a) 5 लगातार संख्याओं के जोड़ों का अंतर', '3(a) 5 ક્રમિક સંખ્યાના સરવાળાનો તફાવત'),
                        examples: ['1 + 2 + 3 + 4 + 5 = 15', '2 + 3 + 4 + 5 + 6 = 20', '3 + 4 + 5 + 6 + 7 = 25'],
                      }
                    : {
                        val: q3Ans6,
                        exp: 6,
                        checked: q3Checked6,
                        title: tr('3(b) Difference of 6 consecutive sums', '3(b) 6 लगातार संख्याओं के जोड़ों का अंतर', '3(b) 6 ક્રમિક સંખ્યાના સરવાળાનો તફાવત'),
                        examples: ['1 + 2 + 3 + 4 + 5 + 6 = 21', '2 + 3 + 4 + 5 + 6 + 7 = 27', '3 + 4 + 5 + 6 + 7 + 8 = 33'],
                      };
                const isHover = Boolean(dragDigit?.hoverQ3);
                const ok = card.checked && card.val === card.exp;
                const bad = card.checked && card.val !== card.exp;
                return (
                  <motion.div
                    key={q3Step}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-xl mx-auto space-y-3"
                  >
                    <div className="p-5 rounded-2xl bg-[#D8E8C8]/90 border-2 border-emerald-700/35 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-lg font-bold text-emerald-950">{card.title}</span>
                        <span className="text-sm font-semibold text-emerald-900 tabular-nums">
                          {q3Step + 1} / 2
                        </span>
                      </div>
                      <div className="space-y-1.5 text-lg font-bold text-slate-900 tabular-nums">
                        {card.examples.map((ex, i) => (
                          <div key={i} className="px-3.5 py-1.5 rounded-xl bg-white/85 flex items-center justify-between">
                            <span>{ex}</span>
                            {i > 0 && (
                              <span className={`text-sm font-bold ${ok ? 'text-emerald-700' : 'text-slate-400'}`}>
                                +{card.val ?? '?'}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-base font-bold text-slate-800">
                          {tr('Gap between sums:', 'जोड़ों का अंतर:', 'સરવાળાનો તફાવત:')}
                        </span>
                        <button
                          ref={q3SlotRef}
                          type="button"
                          onPointerDown={(e) => {
                            if (card.val !== null) startDigitDrag(card.val, 'q3slot', e);
                          }}
                          style={{ touchAction: 'none' }}
                          className={`min-w-[84px] h-12 px-5 rounded-xl border-2 text-xl font-bold tabular-nums inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                            isHover
                              ? 'bg-blue-100 border-blue-600 ring-2 ring-blue-200'
                              : card.val === null
                                ? 'bg-blue-50 border-dashed border-blue-500 text-blue-500'
                                : ok
                                  ? 'bg-emerald-600 border-emerald-700 text-white cursor-grab'
                                  : bad
                                    ? 'bg-rose-500 border-rose-600 text-white cursor-grab'
                                    : 'bg-blue-600 border-blue-700 text-white cursor-grab'
                          }`}
                        >
                          <span>{card.val !== null ? `+${card.val}` : '?'}</span>
                          {card.checked && card.val !== null && (ok ? <Check size={16} /> : <X size={16} />)}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-3 px-4 py-2.5 rounded-2xl bg-white/85 border border-slate-200">
                      <span className="text-sm font-semibold text-slate-600">
                        {tr('Drag or tap a number:', 'संख्या खींचें या टैप करें:', 'સંખ્યા ખેંચો અથવા ટેપ કરો:')}
                      </span>
                      <div className="flex items-center gap-2">
                        {[3, 4, 5, 6, 7].map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onPointerDown={(e) => startDigitDrag(opt, 'q3tray', e)}
                            style={{ touchAction: 'none' }}
                            className={`w-11 h-10 rounded-xl border-2 text-lg font-bold cursor-grab active:cursor-grabbing tabular-nums transition-colors ${
                              card.val === opt
                                ? 'bg-blue-600 border-blue-700 text-white'
                                : 'bg-white border-blue-200 hover:border-blue-500 hover:bg-blue-50 text-blue-900'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                );
              })()
            )}
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {arcGroup === '3'
              ? tr('For 3 consecutive numbers: the last number gives 1 to the first number, making all 3 equal to the middle number!', '3 लगातार संख्याओं में: आखिरी संख्या पहले को 1 देती है — तीनों बीच की संख्या के बराबर बन जाती हैं!', '3 ક્રમિક સંખ્યામાં: છેલ્લી સંખ્યા પહેલીને 1 આપે છે — ત્રણેય વચ્ચેની સંખ્યા જેવી સરખી બને છે!')
              : arcGroup === '4'
                ? tr('For 4 consecutive numbers: pair First + Last and the two Middle numbers — both pairs give the exact same sum!', '4 लगातार संख्याओं में: पहला+आखिरी और बीच की दोनों संख्याएँ बराबर जोड़ देती हैं!', '4 ક્રમિક સંખ્યામાં: પહેલી+છેલ્લી અને વચ્ચેની બંને સંખ્યાનો સરવાળો બરાબર થાય છે!')
                : tr('For 5 consecutive numbers: make 2 equal outer & inner pairs, then add the middle number (Total = 5 × Middle)!', '5 लगातार संख्याओं में: 2 बराबर जोड़ियाँ और बीच की संख्या जोड़ें (कुल = 5 × बीच की संख्या)!', '5 ક્રમિક સંખ્યામાં: 2 સરખી જોડી અને વચ્ચેની સંખ્યા ઉમેરો (કુલ = 5 × વચ્ચેની સંખ્યા)!')}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-4">
            <div className="flex items-center gap-2">
              {(['3', '4', '5'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setArcGroup(g);
                    setArcStep(2);
                  }}
                  className={`px-5 py-2 rounded-full text-base font-semibold border cursor-pointer transition-colors ${
                    arcGroup === g
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {tr(`${g} Numbers`, `${g} संख्याएँ`, `${g} સંખ્યાઓ`)}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-6 w-full max-w-4xl items-start">
              {arcGroup === '3' && (
                <>
                  <div className="p-4 rounded-2xl bg-white/90 border border-slate-200 flex flex-col items-center gap-2">
                    <RainbowArcDiagram nums={[1, 2, 3]} sum={6} balanceTransfer showBottomOuter={arcStep >= 1} />
                    {arcStep >= 2 && (
                      <div className="w-full p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-center space-y-1 tabular-nums">
                        <div className="text-sm font-semibold text-emerald-800">
                          {tr('3 gives 1 to 1 → (1+1) + 2 + (3−1)', '3 ने 1 को 1 दिया → (1+1) + 2 + (3−1)', '3 એ 1 ને 1 આપ્યા → (1+1) + 2 + (3−1)')}
                        </div>
                        <div className="text-lg font-bold text-emerald-950">
                          2 + 2 + 2 = 3 × 2 = 6
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-4 rounded-2xl bg-white/90 border border-slate-200 flex flex-col items-center gap-2">
                    <RainbowArcDiagram nums={[2, 3, 4]} sum={9} balanceTransfer showBottomOuter={arcStep >= 1} />
                    {arcStep >= 2 && (
                      <div className="w-full p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-center space-y-1 tabular-nums">
                        <div className="text-sm font-semibold text-emerald-800">
                          {tr('4 gives 1 to 2 → (2+1) + 3 + (4−1)', '4 ने 2 को 1 दिया → (2+1) + 3 + (4−1)', '4 એ 2 ને 1 આપ્યા → (2+1) + 3 + (4−1)')}
                        </div>
                        <div className="text-lg font-bold text-emerald-950">
                          3 + 3 + 3 = 3 × 3 = 9
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
              {arcGroup === '4' && (
                <>
                  <div className="p-4 rounded-2xl bg-white/90 border border-slate-200 flex flex-col items-center gap-2">
                    <RainbowArcDiagram nums={[1, 2, 3, 4]} sum={10} showBottomOuter={arcStep >= 1} showTopInner={arcStep >= 1} />
                    {arcStep >= 2 && (
                      <div className="w-full p-3 rounded-xl bg-amber-50 border border-amber-300 text-center space-y-1 tabular-nums">
                        <div className="text-sm font-semibold text-amber-900">1 + 4 = 5 &amp; 2 + 3 = 5</div>
                        <div className="text-lg font-bold text-slate-900">5 + 5 = 2 × 5 = 10</div>
                      </div>
                    )}
                  </div>
                  <div className="p-4 rounded-2xl bg-white/90 border border-slate-200 flex flex-col items-center gap-2">
                    <RainbowArcDiagram nums={[2, 3, 4, 5]} sum={14} showBottomOuter={arcStep >= 1} showTopInner={arcStep >= 1} />
                    {arcStep >= 2 && (
                      <div className="w-full p-3 rounded-xl bg-amber-50 border border-amber-300 text-center space-y-1 tabular-nums">
                        <div className="text-sm font-semibold text-amber-900">2 + 5 = 7 &amp; 3 + 4 = 7</div>
                        <div className="text-lg font-bold text-slate-900">7 + 7 = 2 × 7 = 14</div>
                      </div>
                    )}
                  </div>
                </>
              )}
              {arcGroup === '5' && (
                <>
                  <div className="p-4 rounded-2xl bg-white/90 border border-slate-200 flex flex-col items-center gap-2">
                    <RainbowArcDiagram nums={[1, 2, 3, 4, 5]} sum={15} showBottomOuter={arcStep >= 1} showTopInner={arcStep >= 1} />
                    {arcStep >= 2 && (
                      <div className="w-full p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-center space-y-1 tabular-nums">
                        <div className="text-sm font-semibold text-emerald-900">1+5 = 6, 2+4 = 6, Middle = 3</div>
                        <div className="text-lg font-bold text-slate-900">6 + 6 + 3 = 5 × 3 = 15</div>
                      </div>
                    )}
                  </div>
                  <div className="p-4 rounded-2xl bg-white/90 border border-slate-200 flex flex-col items-center gap-2">
                    <RainbowArcDiagram nums={[2, 3, 4, 5, 6]} sum={20} showBottomOuter={arcStep >= 1} showTopInner={arcStep >= 1} />
                    {arcStep >= 2 && (
                      <div className="w-full p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-center space-y-1 tabular-nums">
                        <div className="text-sm font-semibold text-emerald-900">2+6 = 8, 3+5 = 8, Middle = 4</div>
                        <div className="text-lg font-bold text-slate-900">8 + 8 + 4 = 5 × 4 = 20</div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tr(
              `Find the following sums without adding the numbers directly: ${curTask.tag} ${curTask.nums.join(' + ')}`,
              `संख्याओं को सीधे जोड़े बिना योग ज्ञात करें: ${curTask.tag} ${curTask.nums.join(' + ')}`,
              `સંખ્યાઓને સીધી ઉમેર્યા વગર સરવાળો શોધો: ${curTask.tag} ${curTask.nums.join(' + ')}`
            )}
          </QuestionHeader>

          <div className="flex items-center justify-center gap-2 pt-0.5">
            <StepDots total={SOLVE_TASKS.length} current={solveIdx} onSelect={setSolveIdx} />
            <div className="flex items-center gap-1 ml-3">
              {SOLVE_TASKS.map((t, idx) => {
                const arr = digitsMap[t.id] ?? [];
                const solved = checkedMap[t.id] && arr.length > 0 && Number(arr.join('')) === t.ans;
                return (
                  <button
                    key={t.id}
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
                    {t.tag} {solved && <Check size={13} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-between gap-8 px-4">
            <div className="flex-1 flex flex-col gap-3">
              <div className="p-4 rounded-2xl bg-white/90 border border-slate-200 space-y-2.5">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <RainbowArcDiagram
                      nums={curTask.nums}
                      showBottomOuter={showHintArc}
                      showTopInner={showHintArc}
                      compact
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-3xl font-bold text-slate-700">=</span>
                    <div
                      ref={ansBoxRef}
                      style={{ touchAction: 'none' }}
                      className={`min-w-[140px] h-13 px-2.5 rounded-2xl border-2 flex items-center justify-center gap-1 transition-colors ${
                        dragDigit?.hover
                          ? 'bg-blue-100 border-blue-600 ring-3 ring-blue-200'
                          : curDigits.length === 0
                            ? 'bg-blue-50/70 border-dashed border-blue-400 text-blue-400'
                            : isCurChecked
                              ? isCurRight
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                                : 'bg-rose-50 border-rose-500 text-rose-700'
                              : 'bg-sky-50 border-sky-500 text-slate-900'
                      }`}
                    >
                      {curDigits.length === 0 ? (
                        <span className="text-xl font-bold">?</span>
                      ) : (
                        curDigits.map((d, dIdx) => (
                          <button
                            key={dIdx}
                            type="button"
                            onPointerDown={(e) => startDigitDrag(d, 'ans', e, dIdx)}
                            style={{ touchAction: 'none' }}
                            className="w-8 h-9 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 text-xl font-bold text-slate-900 flex items-center justify-center cursor-grab tabular-nums"
                          >
                            {d}
                          </button>
                        ))
                      )}
                      {isCurChecked && curDigits.length > 0 && (isCurRight ? <Check size={16} /> : <X size={16} />)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  {showHintArc ? (
                    <span className="px-3 py-1 rounded-xl bg-amber-100 text-amber-950 text-sm font-semibold tabular-nums">
                      {curTask.shortcutFormula}
                    </span>
                  ) : (
                    <span className="text-sm font-medium text-slate-500">
                      {tr('Arrows hidden', 'तीर छिपे हैं', 'તીર છુપાયેલા છે')}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowArcHintMap((p) => ({ ...p, [curTask.id]: !showHintArc }))}
                    className="px-3.5 py-1 rounded-full text-sm font-semibold border bg-slate-50 hover:bg-amber-50 border-slate-300 text-slate-700 cursor-pointer"
                  >
                    {showHintArc ? tr('Hide Arrows', 'तीर छिपाएँ', 'તીર છુપાવો') : tr('Show Arrows', 'तीर दिखाएँ', 'તીર બતાવો')}
                  </button>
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
        status={isSuccess ? 'success' : (stage === 4 && isCurChecked && !isCurRight) ? 'warning' : 'info'}
        feedbackText={feedbackText}
        onPrevious={stage > 0 ? backSlide : undefined}
        actionLabel={actionLabel}
        onAction={handleDockAction}
      />
    </LessonStage>
  );
};
