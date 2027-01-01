import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Anchor, Check, Delete, RotateCcw, Ship, X } from 'lucide-react';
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

const SeaPortsMap: React.FC<{ portStep: number }> = ({ portStep }) => {
  const { tr } = useI18n();

  return (
    <div className="relative w-[490px] h-[445px] p-3 rounded-3xl bg-gradient-to-br from-sky-100/90 via-cyan-50/80 to-blue-100/85 border-2 border-sky-200 shadow-xs select-none shrink-0 flex items-center justify-center">
      {/* Top-left route summary badge */}
      <div className="absolute top-3 left-3 z-10 px-3.5 py-1.5 rounded-full bg-white/95 border border-sky-200 shadow-xs flex items-center gap-2 text-xs font-semibold text-slate-700 tabular-nums">
        <span className={`w-2 h-2 rounded-full ${portStep >= 2 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
        <span>{tr('Total Sea Route:', 'कुल समुद्री मार्ग:', 'કુલ દરિયાઈ માર્ગ:')}</span>
        <span className="font-bold text-slate-900">2,700 km</span>
      </div>

      <svg viewBox="0 0 510 525" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="indiaSeaMapLand" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="55%" stopColor="#FEF3C7" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
          <filter id="seaMapDrop" x="-8%" y="-8%" width="116%" height="116%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.08" />
          </filter>
        </defs>

        {/* Compass Rose Top Right */}
        <g transform="translate(458, 48)" opacity="0.75">
          <circle cx="0" cy="0" r="19" fill="#FFFFFF" fillOpacity="0.88" stroke="#93C5FD" strokeWidth="1.5" />
          <path d="M 0,-13 L 4,-2 L 0,-5 L -4,-2 Z" fill="#2563EB" />
          <path d="M 0,13 L 4,2 L 0,5 L -4,2 Z" fill="#94A3B8" />
          <text x="0" y="-15" textAnchor="middle" fill="#1E3A8A" fontSize="9.5" fontWeight="700">N</text>
        </g>

        {/* Ocean Labels */}
        <text x="58" y="388" textAnchor="middle" fill="#0369A1" fillOpacity="0.5" fontSize="12" fontWeight="600" fontStyle="italic">
          {tr('Arabian Sea', 'अरब सागर', 'અરબી સમુદ્ર')}
        </text>
        <text x="382" y="338" textAnchor="middle" fill="#0369A1" fillOpacity="0.5" fontSize="12" fontWeight="600" fontStyle="italic">
          {tr('Bay of Bengal', 'बंगाल की खाड़ी', 'બંગાળની ખાડી')}
        </text>
        <text x="210" y="514" textAnchor="middle" fill="#0369A1" fillOpacity="0.5" fontSize="12" fontWeight="600" fontStyle="italic">
          {tr('Indian Ocean', 'हिन्द महासागर', 'હિંદ મહાસાગર')}
        </text>

        {/* Accurate India Landmass Silhouette */}
        <path
          d="M 190 24 L 218 20 L 236 36 L 246 52 L 260 72 L 288 98 L 328 122 L 364 134 L 376 118 L 388 132 L 408 130 L 448 108 L 480 124 L 470 146 L 456 162 L 446 198 L 430 206 L 420 178 L 396 176 L 390 162 L 372 166 L 380 196 L 368 222 L 348 244 L 334 272 L 296 304 L 276 336 L 260 368 L 246 408 L 244 434 L 216 466 L 202 474 L 188 454 L 174 422 L 156 380 L 140 344 L 126 300 L 120 274 L 112 242 L 98 260 L 72 250 L 64 228 L 82 220 L 62 206 L 78 188 L 106 186 L 86 162 L 106 134 L 134 108 L 136 86 L 156 62 L 162 40 Z"
          fill="url(#indiaSeaMapLand)"
          stroke="#D97706"
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter="url(#seaMapDrop)"
        />

        {/* Subtle Lakshadweep & Andaman Islands */}
        <g fill="#FDE68A" stroke="#D97706" strokeWidth="1.2" opacity="0.85">
          <circle cx="78" cy="458" r="2.2" />
          <circle cx="84" cy="470" r="2" />
          <circle cx="76" cy="480" r="2.2" />
          <ellipse cx="422" cy="396" rx="3" ry="9" />
          <ellipse cx="428" cy="418" rx="2.5" ry="7" />
          <ellipse cx="432" cy="438" rx="2.5" ry="6" />
        </g>

        {/* Planned offshore sea guide route: Mumbai -> Cochin -> around Kanyakumari -> Chennai */}
        <path
          d="M 121 288 C 102 340, 126 392, 170 424 C 164 504, 244 508, 264 436 Q 268 412, 250 394"
          fill="none"
          stroke="#60A5FA"
          strokeOpacity="0.45"
          strokeWidth="4"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />

        {/* Leg 1: Mumbai to Cochin (1,083 km) along Arabian Sea */}
        {portStep >= 1 && (
          <motion.path
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            d="M 121 288 C 102 340, 126 392, 170 424"
            fill="none"
            stroke="#E11D48"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        )}

        {/* Leg 2: Cochin around southern tip to Chennai (? km left) */}
        {portStep >= 2 && (
          <motion.path
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            d="M 170 424 C 164 504, 244 508, 264 436 Q 268 412, 250 394"
            fill="none"
            stroke="#059669"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        )}

        {/* Distance Callout 1: 1,083 km */}
        {portStep >= 1 && (
          <motion.g initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <line x1="86" y1="352" x2="117" y2="356" stroke="#FB7185" strokeWidth="1.6" strokeDasharray="3 2" />
            <rect x="6" y="339" width="84" height="26" rx="10" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2" />
            <text x="48" y="356.5" textAnchor="middle" fill="#BE123C" fontSize="13" fontWeight="700">
              1,083 km
            </text>
          </motion.g>
        )}

        {/* Distance Callout 2: ? km left */}
        {portStep >= 2 && (
          <motion.g initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <line x1="298" y1="464" x2="256" y2="452" stroke="#34D399" strokeWidth="1.6" strokeDasharray="3 2" />
            <rect x="296" y="451" width="90" height="26" rx="10" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
            <text x="341" y="468.5" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="700">
              ? km left
            </text>
          </motion.g>
        )}

        {/* Mumbai Port Pin & Label */}
        <g>
          <line x1="121" y1="288" x2="96" y2="288" stroke="#0F172A" strokeOpacity="0.4" strokeWidth="1.2" />
          <circle cx="121" cy="288" r="11" fill="#E11D48" fillOpacity="0.2" />
          <circle cx="121" cy="288" r="7.5" fill="#E11D48" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="18" y="275" width="78" height="26" rx="8" fill="#0F172A" />
          <text x="57" y="292.5" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
            {tr('Mumbai', 'मुंबई', 'મુંબઈ')}
          </text>
        </g>

        {/* Cochin Port Pin & Label */}
        <g>
          <line x1="170" y1="424" x2="146" y2="424" stroke="#0F172A" strokeOpacity="0.4" strokeWidth="1.2" />
          <circle cx="170" cy="424" r={portStep >= 1 ? 11 : 7} fill="#F59E0B" fillOpacity="0.22" />
          <circle cx="170" cy="424" r={portStep >= 1 ? 7.5 : 6} fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="68" y="411" width="78" height="26" rx="8" fill={portStep === 1 ? '#0F172A' : '#FFFFFF'} stroke={portStep === 1 ? '#0F172A' : '#CBD5E1'} strokeWidth="1.4" />
          <text x="107" y="428.5" textAnchor="middle" fill={portStep === 1 ? '#FFFFFF' : '#0F172A'} fontSize="13" fontWeight="700">
            {tr('Cochin', 'कोच्चि', 'કોચીન')}
          </text>
        </g>

        {/* Chennai Port Pin & Label */}
        <g>
          <line x1="250" y1="394" x2="278" y2="394" stroke="#0F172A" strokeOpacity="0.4" strokeWidth="1.2" />
          <circle cx="250" cy="394" r={portStep >= 2 ? 11 : 7} fill="#2563EB" fillOpacity="0.22" />
          <circle cx="250" cy="394" r={portStep >= 2 ? 7.5 : 6} fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="278" y="381" width="84" height="26" rx="8" fill={portStep === 2 ? '#0F172A' : '#FFFFFF'} stroke={portStep === 2 ? '#0F172A' : '#CBD5E1'} strokeWidth="1.4" />
          <text x="320" y="398.5" textAnchor="middle" fill={portStep === 2 ? '#FFFFFF' : '#0F172A'} fontSize="13" fontWeight="700">
            {tr('Chennai', 'चेन्नई', 'ચેન્નાઈ')}
          </text>
        </g>

      </svg>
    </div>
  );
};

const OliveWorkedSubBox: React.FC<{
  headers?: string[];
  rowA: number[];
  rowB: number[];
  borrows: (number | null)[];
  crossedA: boolean[];
  borrowTriggerStep: number[];
  ansDigits: number[];
  colRevealStep: number[];
  step: number;
}> = ({ headers, rowA, rowB, borrows, crossedA, borrowTriggerStep, ansDigits, colRevealStep, step }) => {
  const cols = rowA.length;
  const gridColsCls =
    cols === 3 ? 'grid-cols-3 w-[210px]' : cols === 4 ? 'grid-cols-4 w-[275px]' : 'grid-cols-5 w-[330px]';

  return (
    <div className="flex items-center select-none tabular-nums">
      <span className="text-3xl font-bold text-slate-800 mr-2.5 mt-12">−</span>
      <div className="bg-[#D8E2C8] border-2 border-slate-800 rounded-md overflow-hidden shadow-xs">
        <div className={`grid ${gridColsCls} text-center`}>
          {rowA.map((_, col) => {
            const showOvalVal = borrows[col] !== null && step >= borrowTriggerStep[col];
            return (
              <div
                key={`hd-${col}`}
                className={`${col < cols - 1 ? 'border-r-2' : ''} border-b-2 border-slate-800 py-1.5 flex flex-col items-center gap-1`}
              >
                {headers && <span className="text-base font-bold text-slate-900">{headers[col]}</span>}
                {borrows[col] !== null ? (
                  <div className="w-11 h-7 rounded-full border-2 border-fuchsia-600 bg-white/85 flex items-center justify-center">
                    {showOvalVal && (
                      <span className="text-base font-bold text-slate-900">{borrows[col]}</span>
                    )}
                  </div>
                ) : (
                  <div className="h-7" />
                )}
              </div>
            );
          })}

          {rowA.map((d, col) => {
            const isSlashed = crossedA[col] && step >= borrowTriggerStep[col];
            return (
              <div
                key={`ra-${col}`}
                className={`${col < cols - 1 ? 'border-r-2' : ''} border-slate-800 h-11 flex items-center justify-center text-2xl font-bold`}
              >
                <span className={`relative ${isSlashed ? 'text-slate-500' : 'text-slate-900'}`}>
                  {d}
                  {isSlashed && (
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="w-6 h-[2px] bg-rose-600 -rotate-45 block" />
                    </span>
                  )}
                </span>
              </div>
            );
          })}

          {rowB.map((d, col) => (
            <div
              key={`rb-${col}`}
              className={`${col < cols - 1 ? 'border-r-2' : ''} border-b-2 border-slate-800 h-11 flex items-center justify-center text-2xl font-bold text-slate-900`}
            >
              {d}
            </div>
          ))}

          {ansDigits.map((d, col) => (
            <div
              key={`ans-${col}`}
              className={`${col < cols - 1 ? 'border-r-2' : ''} border-b-4 border-double border-slate-800 h-12 flex items-center justify-center text-2xl font-bold`}
            >
              {step >= colRevealStep[col] ? (
                <span className="text-emerald-900">{d}</span>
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

const TOTAL_SLIDES = 5;

export const Page8: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [portStep, setPortStep] = useState(0);
  const [sub4Step, setSub4Step] = useState(0);
  const [sub5Step, setSub5Step] = useState(0);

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
  const slotRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    if (nextStage === 2) setSub4Step(0);
    if (nextStage === 4) setSolveIdx(0);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

  const curTask = SOLVE_Q1[solveIdx];
  const curSlots = slotMap[curTask.id] ?? {};
  const isCurChecked = Boolean(checkedMap[curTask.id]);
  const expAnsDigits = toPaddedDigits(curTask.ans, curTask.cols);

  const getExpectedBorrows = (task: SubTask): (number | null)[] => {
    const workA = toPaddedDigits(task.a, task.cols).map((d) => d ?? 0);
    const dB = toPaddedDigits(task.b, task.cols).map((d) => d ?? 0);
    const borrows: (number | null)[] = Array(task.cols).fill(null);
    for (let col = task.cols - 1; col >= 0; col--) {
      if (workA[col] < dB[col]) {
        let k = col - 1;
        while (k >= 0 && workA[k] === 0) k--;
        if (k >= 0) {
          workA[k] -= 1;
          borrows[k] = workA[k];
          for (let m = k + 1; m < col; m++) {
            workA[m] += 9;
            borrows[m] = workA[m];
          }
          workA[col] += 10;
          borrows[col] = workA[col];
        }
      }
    }
    return borrows;
  };

  const getSlotArr = (taskId: string, key: string): number[] => slotMap[taskId]?.[key] ?? [];
  const evalSlot = (arr: number[]): number | null => (arr.length > 0 ? Number(arr.join('')) : null);

  const isColMatch = (task: SubTask, col: number, expD: number | null): boolean => {
    const arr = getSlotArr(task.id, `ans-${col}`);
    if (expD === null) return arr.length === 0 || evalSlot(arr) === 0;
    return evalSlot(arr) === expD;
  };

  const checkBorrowValidity = (task: SubTask) => {
    const expBorrows = getExpectedBorrows(task);
    const anyBorrowInput = Array.from({ length: task.cols }, (_, col) =>
      getSlotArr(task.id, `borrow-${col}`).length > 0
    ).some(Boolean);
    const colOk = expBorrows.map((expB, col) => {
      const arr = getSlotArr(task.id, `borrow-${col}`);
      if (!anyBorrowInput) return true;
      if (expB === null) return arr.length === 0;
      return evalSlot(arr) === expB;
    });
    return { anyBorrowInput, colOk, allBorrowsOk: colOk.every(Boolean) };
  };

  const isTaskSolved = (task: SubTask): boolean => {
    if (!checkedMap[task.id]) return false;
    const exp = toPaddedDigits(task.ans, task.cols);
    const ansOk = exp.every((d, col) => isColMatch(task, col, d));
    const { allBorrowsOk } = checkBorrowValidity(task);
    return ansOk && allBorrowsOk;
  };

  const curBorrowEval = checkBorrowValidity(curTask);

  const curSolvedClean = isTaskSolved(curTask);
  const hasAnyEntry = Object.values(curSlots).some((a) => a.length > 0) || isCurChecked;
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
      ? tr('Total sea route from Mumbai to Chennai is 2,700 km, and Mumbai to Cochin is 1,083 km.', 'मुंबई से चेन्नई की कुल दूरी 2,700 किमी है, और मुंबई से कोच्चि 1,083 किमी है।', 'મુંબઈથી ચેન્નાઈ કુલ 2,700 કિમી છે, અને મુંબઈથી કોચીન 1,083 કિમી છે.')
      : stage === 2
        ? tr('Regroup 700 → 6 Hundreds, 9 Tens, 10 Ones. Then 10−3=7, 9−8=1, 6−0=6, 2−1=1.', '700 को 6 सैकड़ा + 9 दहाई + 10 इकाई में बदलें, फिर आसानी से घटाएँ!', '700 ને 6 સો + 9 દશક + 10 એકમમાં ફેરવી બાદબાકી કરો!')
        : stage === 3
          ? tr('15,150 − 10,228: 0 borrows from 5 (4, 10), then 1 borrows from 5 (4, 11) → 4,922 km!', '15,150 − 10,228: क्रम से उधार लेकर दाएँ से बाएँ घटाएँ → 4,922 किमी!', '15,150 − 10,228: જમણેથી ડાબે દસકો લઈ બાદ કરો → 4,922 કિમી!')
          : tr(`Line up ${curTask.a.toLocaleString()} and ${curTask.b.toLocaleString()} at the Right Wall and subtract right to left.`, `दाईं दीवार से सटाकर घटाएँ: उत्तर + ${curTask.b.toLocaleString()} = ${curTask.a.toLocaleString()}?`, `જમણી દિવાલ પર ગોઠવી બાદ કરો!`);

  const answerText =
    stage === 1 || stage === 2
      ? '2,700 − 1,083 = 1,617 km'
      : stage === 3
        ? '15,150 − 10,228 = 4,922 km  |  613 − 154 = 459'
        : `${curTask.a.toLocaleString()} − ${curTask.b.toLocaleString()} = ${curTask.ans.toLocaleString()}`;

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-8');
      nextTopic();
    }
  };

  const backSlide = () => {
    if (stage === 1 && portStep > 0) {
      setPortStep((s) => s - 1);
      return;
    }
    if (stage === 2 && sub4Step > 0) {
      setSub4Step((s) => s - 1);
      return;
    }
    if (stage === 4 && solveIdx > 0) {
      setSolveIdx((i) => i - 1);
      return;
    }
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const canCheckSolve = stage === 4 && anyAnsFilled && !isCurChecked;

  const handleDockAction = () => {
    if (stage === 1 && portStep < 2) {
      setPortStep((s) => s + 1);
      return;
    }
    if (stage === 2 && sub4Step < 5) {
      setSub4Step((s) => s + 1);
      return;
    }
    if (stage === 3 && sub5Step < 4) {
      setSub5Step((s) => s + 1);
      return;
    }
    if (stage === 4) {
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
      setPortStep(0);
      setSub4Step(0);
      setSub5Step(0);
      setSolveIdx(0);
      setSlotMap({});
      setCheckedMap({});
      setVisitedSlides([1]);
    } else if (stage === 1) {
      setPortStep(0);
    } else if (stage === 2) {
      setSub4Step(0);
    } else if (stage === 3) {
      setSub5Step(0);
    } else {
      resetCurrentTask(curTask.id);
    }
  };

  const sectionLabel = stage === 4
    ? tr('Let Us Solve', 'आओ हल करें', 'ચાલો ઉકેલીએ')
    : tr('Subtracting Large Numbers', 'बड़ी संख्याओं का घटाव', 'મોટી સંખ્યાની બાદબાકી');

  const partLabel =
    stage === 0
      ? tr('Sea Ports', 'बंदरगाह', 'બંદરો')
      : stage === 1
        ? tr('Mumbai–Chennai', 'मुंबई–चेन्नई', 'મુંબઈ–ચેન્નાઈ')
        : stage === 2
          ? '2,700 − 1,083'
          : stage === 3
            ? '15,150 − 10,228'
            : `Q1 ${curTask.tag}`;

  const dockActionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : canCheckSolve
        ? tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')
        : stage === 1 && portStep < 2
          ? tr('Next Leg', 'अगला पड़ाव', 'આગળનો તબક્કો')
          : stage === 2 && sub4Step < 5
            ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
            : stage === 3 && sub5Step < 4
              ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
              : stage === 4 && solveIdx < SOLVE_Q1.length - 1
                ? tr('Next Part', 'अगला भाग', 'આગળનો ભાગ')
                : stage === TOTAL_SLIDES - 1
                  ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
                  : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const dockStatus: 'ready' | 'success' | 'info' | 'warning' =
    (stage === 2 && sub4Step === 5) || (stage === 3 && sub5Step === 4) || (stage === 4 && curSolvedClean)
      ? 'success'
      : stage === 4 && isCurChecked && !curSolvedClean
        ? 'warning'
        : 'info';

  const dockFeedback =
    stage === 0
      ? tr('Explore India’s coastal sea ports and learn 4- and 5-digit subtraction.', 'भारत के बंदरगाहों के साथ 4 और 5 अंकों का घटाव सीखें।', 'ભારતના બંદરો સાથે 4 અને 5 અંકની બાદબાકી શીખો.')
      : stage === 1
        ? tr('Total route is 2,700 km; Mumbai to Cochin is 1,083 km.', 'कुल मार्ग 2,700 किमी; मुंबई से कोच्चि 1,083 किमी है।', 'કુલ માર્ગ 2,700 કિમી; મુંબઈથી કોચીન 1,083 કિમી છે.')
        : stage === 2
          ? sub4Step === 5
            ? tr('Remaining distance = 1,617 km (1,083 + 1,617 = 2,700).', 'बाकी दूरी = 1,617 किमी (1,083 + 1,617 = 2,700)।', 'બાકી અંતર = 1,617 કિમી (1,083 + 1,617 = 2,700).')
            : tr('7 Hundreds regroups into 6 Hundreds, 9 Tens, and 10 Ones.', '7 सैकड़ा को 6 सैकड़ा, 9 दहाई और 10 इकाई में बदलें।', '7 સોને 6 સો, 9 દશક અને 10 એકમમાં ફેરવો.')
          : stage === 3
            ? sub5Step === 4
              ? tr('Difference = 4,922 km! Notice 613 − 154 works the same without labels.', 'अंतर = 4,922 किमी! बिना शीर्षक 613 − 154 भी ऐसे ही हल होता है।', 'તફાવત = 4,922 કિમી!')
              : tr('Subtract column by column from Ones to Ten Thousands.', 'इकाई से दस हज़ार तक क्रम से घटाएँ।', 'એકમથી દસ હજાર સુધી ક્રમમાં બાદ કરો.')
            : curSolvedClean
              ? tr(`Correct! ${curTask.a.toLocaleString()} − ${curTask.b.toLocaleString()} = ${curTask.ans.toLocaleString()}.`, `सही उत्तर = ${curTask.ans.toLocaleString()}!`, `સાચો જવાબ = ${curTask.ans.toLocaleString()}!`)
              : isCurChecked
                ? tr('Check any red box or use borrow ovals above.', 'लाल बॉक्स जाँचें या ऊपर उधार गोलों का उपयोग करें।', 'લાલ ખાનું તપાસો અથવા ઉપર ગોળમાં વદી મૂકો.')
                : tr('Align at the Right Wall, tap or drag digits, then press Check Answer.', 'दाईं दीवार से मिलाएँ, अंक चुनें और उत्तर जाँचें।', 'જમણી દિવાલ પર ગોઠવી જવાબ ચકાસો.');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={sectionLabel}
        partLabel={partLabel}
        subtitle={tr('Book pp. 49–50', 'पृष्ठ 49–50', 'પાનું 49–50')}
        totalSlides={TOTAL_SLIDES}
        currentSlide={stage + 1}
        visitedSlides={visitedSlides}
        onSelectSlide={(n) => goToStage(n - 1)}
        showClue={showClue}
        onToggleClue={() => setShowClue((s) => !s)}
        showAnswer={showAnswer}
        onToggleAnswer={() => setShowAnswer((s) => !s)}
        onReset={handleReset}
        clueText={clueText}
        answerText={answerText}
      />

      {stage === 0 && (
        <OpenIntroCanvas
          mood="wave"
          headline={tr('Subtracting Large Numbers — By Sea & Land!', 'बड़ी संख्याओं का घटाव — समुद्र और सड़क मार्ग!', 'મોટી સંખ્યાની બાદબાકી — દરિયાઈ અને જમીન માર્ગ!')}
          body={tr(
            'Buses stop at bus stands, trains at stations — and ships board at a port! Let’s sail from Mumbai to Cochin and Chennai, then subtract 4- and 5-digit numbers.',
            'बस बस-स्टैंड पर, रेल स्टेशन पर — और जहाज़ बंदरगाह (Port) पर रुकते हैं! आओ मुंबई से कोच्चि और चेन्नई की समुद्री दूरी घटाकर निकालें।',
            'બસ બસ-સ્ટેન્ડે, ટ્રેન સ્ટેશને — અને વહાણ બંદરે (Port) થોભે છે! ચાલો મુંબઈથી કોચીન અને ચેન્નાઈની સફર કરી બાદબાકી શીખીએ.'
          )}
          visual={
            <img
              src={`${import.meta.env.BASE_URL}images/ship-ports.jpg`}
              alt="Coastal harbor and passenger ship"
              className="w-76 h-52 object-cover rounded-2xl border border-white/80 shadow-md"
            />
          }
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              'A ship takes goods from Mumbai Port to Chennai Port (2,700 km) via Cochin Port (1,083 km). How much distance is left to reach Chennai?',
              'एक जहाज़ मुंबई बंदरगाह से कोच्चि (1,083 किमी) होते हुए चेन्नई बंदरगाह (कुल 2,700 किमी) जाता है। चेन्नई पहुँचने में कितनी दूरी बाकी है?',
              'એક વહાણ મુંબઈ બંદરથી કોચીન (1,083 કિમી) થઈને ચેન્નાઈ બંદર (કુલ 2,700 કિમી) જાય છે. ચેન્નાઈ પહોંચવા કેટલું અંતર બાકી છે?'
            )}
          </QuestionHeader>

          <StepDots total={3} current={portStep} onSelect={setPortStep} />

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10 px-4">
            <SeaPortsMap portStep={portStep} />

            <div className="w-full max-w-md space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-100 text-sky-900 text-base font-semibold">
                <Ship size={16} /> {tr('Sea Voyage Story', 'समुद्री यात्रा', 'દરિયાઈ મુસાફરી')}
              </div>

              <div className="text-xl font-bold text-slate-900 leading-snug">
                {portStep === 0
                  ? tr('Total sea route from Mumbai Port to Chennai Port is 2,700 km.', 'मुंबई से चेन्नई बंदरगाह का कुल समुद्री मार्ग 2,700 किमी है।', 'મુંબઈથી ચેન્નાઈ બંદરનો કુલ દરિયાઈ માર્ગ 2,700 કિમી છે.')
                  : portStep === 1
                    ? tr('First, the ship sails 1,083 km from Mumbai to reach Cochin Port.', 'पहले जहाज़ मुंबई से 1,083 किमी चलकर कोच्चि बंदरगाह पहुँचता है।', 'પહેલાં વહાણ મુંબઈથી 1,083 કિમી ચાલી કોચીન બંદરે પહોંચે છે.')
                    : tr('Remaining distance = Total − Covered = 2,700 − 1,083 km!', 'बाकी दूरी = कुल − तय दूरी = 2,700 − 1,083 किमी!', 'બાકી અંતર = કુલ − કાપેલું = 2,700 − 1,083 કિમી!')}
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
                  <div className="text-sm font-semibold text-sky-700">{tr('Total Route', 'कुल दूरी', 'કુલ અંતર')}</div>
                  <div className="text-2xl font-bold text-sky-950 tabular-nums">2,700 km</div>
                </div>
                <div className={`p-3.5 rounded-2xl border transition-opacity ${portStep >= 1 ? 'bg-rose-50 border-rose-200 opacity-100' : 'bg-slate-50 border-slate-200 opacity-45'}`}>
                  <div className="text-sm font-semibold text-rose-700">{tr('Reached Cochin', 'कोच्चि तक', 'કોચીન સુધી')}</div>
                  <div className="text-2xl font-bold text-rose-900 tabular-nums">1,083 km</div>
                </div>
              </div>

              {portStep >= 2 && (
                <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex items-center justify-between">
                  <span className="text-sm font-semibold text-emerald-800">
                    {tr('Left to Chennai:', 'चेन्नई तक बाकी:', 'ચેન્નાઈ સુધી બાકી:')}
                  </span>
                  <span className="text-xl font-bold text-emerald-950 tabular-nums">
                    2,700 − 1,083 = ? km
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              'Subtract 1,083 from 2,700 to find the remaining distance from Cochin to Chennai:',
              'कोच्चि से चेन्नई की बाकी दूरी निकालने के लिए 2,700 में से 1,083 घटाएँ:',
              'કોચીનથી ચેન્નાઈનું બાકી અંતર શોધવા 2,700 માંથી 1,083 બાદ કરો:'
            )}
          </QuestionHeader>

          <StepDots total={6} current={sub4Step} onSelect={setSub4Step} />

          <div className="flex-1 min-h-0 flex items-center justify-center gap-12">
            <div className="max-w-md space-y-2 text-[17px] font-medium">
              <div className="text-2xl font-bold text-slate-900 tabular-nums">
                2,700 km − 1,083 km = ?
              </div>

              {sub4Step >= 1 && (
                <div className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-950">
                  {tr(
                    'Regroup 7 Hundreds → 6 H, 9 T, 10 O so you can subtract without getting stuck on zeros!',
                    '7 सैकड़ा को 6 सैकड़ा + 9 दहाई + 10 इकाई में बदलें ताकि शून्य में आसानी से घट सके!',
                    '7 સોને 6 સો + 9 દશક + 10 એકમમાં ફેરવો!'
                  )}
                </div>
              )}
              {sub4Step >= 2 && (
                <div className="px-4 py-2 rounded-xl border border-sky-200 bg-sky-50 text-sky-950 tabular-nums">
                  O: 10 − 3 = 7
                </div>
              )}
              {sub4Step >= 3 && (
                <div className="px-4 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-950 tabular-nums">
                  T: 9 − 8 = 1
                </div>
              )}
              {sub4Step >= 4 && (
                <div className="px-4 py-2 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-950 tabular-nums">
                  H: 6 − 0 = 6
                </div>
              )}
              {sub4Step >= 5 && (
                <div className="px-4 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-950 font-semibold tabular-nums">
                  Th: 2 − 1 = 1 → 1,617 km! (Check: 1,083 + 1,617 = 2,700)
                </div>
              )}
            </div>

            <OliveWorkedSubBox
              headers={['Th', 'H', 'T', 'O']}
              rowA={[2, 7, 0, 0]}
              rowB={[1, 0, 8, 3]}
              borrows={[null, 6, 9, 10]}
              crossedA={[false, true, true, true]}
              borrowTriggerStep={[99, 1, 1, 1]}
              ansDigits={[1, 6, 1, 7]}
              colRevealStep={[5, 4, 3, 2]}
              step={sub4Step}
            />
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              'Find the difference between Talon–Sagres Road (15,150 km) and Cairo–Cape Town Highway (10,228 km), and subtract 613 − 154 without labels:',
              'टैलन–साग्रेस (15,150 किमी) और काहिरा–केप टाउन (10,228 किमी) के बीच अंतर निकालें, और बिना शीर्षक 613 − 154 देखें:',
              'ટેલન–સાગ્રેસ (15,150 કિમી) અને કૈરો–કેપ ટાઉન (10,228 કિમી) નો તફાવત અને 613 − 154 જુઓ:'
            )}
          </QuestionHeader>

          <StepDots total={5} current={sub5Step} onSelect={setSub5Step} />

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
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
              <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/75 border border-slate-200">
                <span className="text-base font-bold text-rose-700">
                  {tr('Example — Total / Difference (613 − 154 = 459):', 'उदाहरण — कुल / अंतर (613 − 154 = 459):', 'ઉદાહરણ — કુલ / તફાવત (613 − 154 = 459):')}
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
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {tr(
                `Let Us Solve Q1 ${curTask.tag}: Subtract ${curTask.a.toLocaleString()} − ${curTask.b.toLocaleString()}`,
                `आओ हल करें प्र.1 ${curTask.tag}: ${curTask.a.toLocaleString()} − ${curTask.b.toLocaleString()} घटाएँ`,
                `ચાલો ઉકેલીએ પ્ર.1 ${curTask.tag}: ${curTask.a.toLocaleString()} − ${curTask.b.toLocaleString()} બાદ કરો`
              )}
            </QuestionHeader>
            <div className="flex items-center gap-1.5 shrink-0">
              {SOLVE_Q1.map((q, idx) => {
                const solved = isTaskSolved(q);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setSolveIdx(idx)}
                    className={`px-3 py-1 rounded-full text-sm font-semibold border cursor-pointer inline-flex items-center gap-1 transition-colors ${
                      idx === solveIdx
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : solved
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    1{q.tag} {solved && <Check size={13} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center">
                <span className="text-3xl font-bold text-slate-800 mr-2.5 mt-10">−</span>
                <div className="relative bg-[#D8E2C8] border-2 border-slate-800 rounded-md overflow-hidden shadow-sm">
                  <div className="absolute right-0 top-0 bottom-0 w-1 bg-amber-500 z-10 pointer-events-none" />

                  <div
                    style={{
                      gridTemplateColumns: `repeat(${curTask.cols}, minmax(52px, 64px))`,
                    }}
                    className="grid text-center tabular-nums"
                  >
                    {Array.from({ length: curTask.cols }, (_, col) => {
                      const sKey = `borrow-${col}`;
                      const arr = getSlotArr(curTask.id, sKey);
                      const isHover = dragDigit?.hover === sKey;
                      const isAct = activeSlot === sKey && arr.length === 0;
                      const borrowOk = curBorrowEval.colOk[col];
                      const showBorrowState = isCurChecked && curBorrowEval.anyBorrowInput;
                      return (
                        <div
                          key={sKey}
                          className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-b-2 border-slate-700 py-1.5 px-1 flex items-center justify-center`}
                        >
                          <div
                            ref={(el) => {
                              slotRefs.current[sKey] = el;
                            }}
                            onPointerDown={() => setActiveSlot(sKey)}
                            style={{ touchAction: 'none' }}
                            className={`w-12 h-7 rounded-full border-2 flex items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                              isHover
                                ? 'border-blue-600 bg-blue-100 ring-2 ring-blue-300'
                                : showBorrowState
                                  ? borrowOk
                                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                                    : 'border-rose-500 bg-rose-50 text-rose-700'
                                  : isAct
                                    ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200'
                                    : 'border-fuchsia-600 bg-white/85'
                            }`}
                          >
                            {arr.map((digit, dIdx) => (
                              <button
                                key={dIdx}
                                type="button"
                                onPointerDown={(e) => startDigitDrag(digit, sKey, e, dIdx)}
                                style={{ touchAction: 'none' }}
                                className="min-w-[18px] h-5 px-0.5 rounded-full bg-fuchsia-100 hover:bg-rose-100 text-xs font-bold text-slate-900 flex items-center justify-center cursor-grab"
                              >
                                {digit}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}

                    {toPaddedDigits(curTask.a, curTask.cols).map((d, col) => {
                      const hasBorrowSlash = getSlotArr(curTask.id, `borrow-${col}`).length > 0 && d !== null;
                      return (
                        <div
                          key={`na-${col}`}
                          className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-slate-500/40 h-10 flex items-center justify-center text-2xl font-bold`}
                        >
                          <span className={`relative ${hasBorrowSlash ? 'text-slate-500' : 'text-slate-900'}`}>
                            {d ?? ''}
                            {hasBorrowSlash && (
                              <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <span className="w-6 h-[2.5px] bg-rose-600 -rotate-45 block" />
                              </span>
                            )}
                          </span>
                        </div>
                      );
                    })}

                    {toPaddedDigits(curTask.b, curTask.cols).map((d, col) => (
                      <div
                        key={`nb-${col}`}
                        className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-slate-500/40 border-b-2 border-slate-800 h-10 flex items-center justify-center text-2xl font-bold text-slate-900`}
                      >
                        {d ?? ''}
                      </div>
                    ))}

                    {expAnsDigits.map((expD, col) => {
                      const sKey = `ans-${col}`;
                      const arr = getSlotArr(curTask.id, sKey);
                      const isColOk = isColMatch(curTask, col, expD);
                      const isHover = dragDigit?.hover === sKey;
                      const cls = isHover
                        ? 'bg-blue-100 border-blue-600 ring-2 ring-blue-200'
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
                          className={`${col < curTask.cols - 1 ? 'border-r' : ''} border-slate-500/40 border-b-4 border-double border-slate-800 h-13 flex items-center justify-center p-1`}
                        >
                          <div
                            ref={(el) => {
                              slotRefs.current[sKey] = el;
                            }}
                            onPointerDown={() => setActiveSlot(sKey)}
                            style={{ touchAction: 'none' }}
                            className={`w-full h-9 rounded border-2 px-0.5 flex items-center justify-center gap-0.5 cursor-pointer transition-colors ${cls}`}
                          >
                            {arr.map((digit, dIdx) => (
                              <button
                                key={dIdx}
                                type="button"
                                onPointerDown={(e) => startDigitDrag(digit, sKey, e, dIdx)}
                                style={{ touchAction: 'none' }}
                                className={`rounded font-bold flex items-center justify-center cursor-grab active:cursor-grabbing ${
                                  arr.length === 2 ? 'w-5 h-6 text-xs bg-white border border-slate-300' : 'w-7 h-7 text-lg bg-white/90'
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

              <div className="flex flex-wrap justify-center gap-1.5 p-2.5 rounded-2xl bg-white/75 border border-slate-200">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                    style={{ touchAction: 'none' }}
                    className="w-10 h-10 rounded-xl bg-white border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50 text-lg font-bold text-blue-900 cursor-grab active:cursor-grabbing transition-colors tabular-nums"
                  >
                    {d}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5">
                {hasAnyEntry && (
                  <button
                    type="button"
                    onClick={() => resetCurrentTask(curTask.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-rose-50 border border-slate-300 text-slate-700 text-base font-semibold cursor-pointer transition-colors"
                  >
                    <RotateCcw size={15} /> {tr('Clear Grid', 'साफ़ करें', 'સાફ કરો')}
                  </button>
                )}
                {isCurChecked && !curSolvedClean && (
                  <span className="inline-flex items-center gap-1 text-base font-semibold text-rose-700">
                    <X size={16} /> {tr('Check red columns', 'लाल बॉक्स सुधारें', 'લાલ ખાના સુધારો')}
                  </span>
                )}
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
        mascotMood={dockStatus === 'success' ? 'dance' : dockStatus === 'warning' ? 'thinking' : 'happy'}
        status={dockStatus}
        feedbackText={dockFeedback}
        onPrevious={stage > 0 ? backSlide : undefined}
        actionLabel={dockActionLabel}
        onAction={handleDockAction}
      />
    </LessonStage>
  );
};
