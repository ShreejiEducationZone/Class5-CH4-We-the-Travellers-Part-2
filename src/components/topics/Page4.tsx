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

const MinibusFuelVisual: React.FC<{ step: number; refilled: boolean }> = ({ step, refilled }) => {
  const { tr } = useI18n();
  const addedLabel = refilled
    ? tr('+ 47 l added', '+ 47 l भरा गया', '+ 47 l ભરાયું')
    : tr('+ ? l added', '+ कितना l जुड़ा?', '+ કેટલા l ઉમેરાયા?');

  return (
    <div className="w-full max-w-[460px] flex flex-col items-center gap-4 select-none">
      <svg viewBox="0 0 380 185" className="w-full h-[180px] overflow-visible drop-shadow-sm">
        <ellipse cx="190" cy="162" rx="155" ry="11" fill="#E2E8F0" />
        <path
          d="M 38 134 L 38 62 Q 38 42 62 42 L 280 42 Q 310 42 326 68 L 344 100 Q 348 110 348 134 Q 348 144 336 144 L 50 144 Q 38 144 38 134 Z"
          fill="#F59E0B"
          stroke="#B45309"
          strokeWidth="3.5"
        />
        <rect x="62" y="58" width="44" height="34" rx="6" fill="#E0F2FE" />
        <rect x="116" y="58" width="44" height="34" rx="6" fill="#E0F2FE" />
        <rect x="170" y="58" width="44" height="34" rx="6" fill="#E0F2FE" />
        <path d="M 226 58 L 298 58 L 322 94 L 226 94 Z" fill="#DBEAFE" />
        <rect x="40" y="106" width="306" height="10" fill="#D97706" />

        <defs>
          <clipPath id="busTankClipP4">
            <rect x="150" y="118" width="84" height="22" rx="6" />
          </clipPath>
        </defs>
        <rect x="150" y="118" width="84" height="22" rx="6" fill="#FFFFFF" stroke="#78350F" strokeWidth="2.5" />
        <g clipPath="url(#busTankClipP4)">
          <rect x="150" y="118" width="24" height="22" fill="#EF4444" />
          <motion.rect
            x="174"
            y="118"
            height="22"
            animate={{ width: refilled ? 60 : step >= 1 ? 60 : 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            fill={refilled ? '#10B981' : '#60A5FA'}
          />
        </g>

        <circle cx="102" cy="144" r="24" fill="#1E293B" />
        <circle cx="102" cy="144" r="11" fill="#CBD5E1" />
        <circle cx="284" cy="144" r="24" fill="#1E293B" />
        <circle cx="284" cy="144" r="11" fill="#CBD5E1" />
      </svg>

      {step === 0 ? (
        <div className="bg-white/95 border border-rose-200 rounded-2xl px-6 py-3 shadow-xs flex items-center gap-3 tabular-nums">
          <span className="text-sm font-semibold text-slate-600">
            {tr('Fuel in tank before:', 'पहले टैंक में ईंधन:', 'પહેલાં ટાંકીમાં ઈંધણ:')}
          </span>
          <span className="px-3.5 py-1 rounded-xl bg-rose-100 border border-rose-300 text-rose-900 text-xl font-bold">
            18 l
          </span>
        </div>
      ) : (
        <div className="w-full bg-white/95 border border-slate-200 rounded-2xl px-4 py-3 shadow-xs flex flex-col items-center gap-2.5 tabular-nums">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <div className="flex flex-col items-center">
              <span className="text-[11px] font-semibold text-rose-700">
                {tr('Before', 'पहले', 'પહેલાં')}
              </span>
              <span className="px-3 py-1 rounded-xl bg-rose-100 border border-rose-300 text-rose-900 text-lg font-bold">
                18 l
              </span>
            </div>

            <span className="text-xl font-bold text-slate-500 mt-4">+</span>

            <div className="flex flex-col items-center">
              <span className="text-[11px] font-semibold text-blue-700">
                {tr('Added fuel', 'और भरा (+)', 'ઉમેરેલ ઈંધણ (+)')}
              </span>
              <span
                className={`px-3.5 py-1 rounded-xl border text-lg font-bold ${
                  refilled
                    ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                    : 'bg-blue-50 border-blue-400 text-blue-800'
                }`}
              >
                {addedLabel}
              </span>
            </div>

            <span className="text-xl font-bold text-slate-500 mt-4">=</span>

            <div className="flex flex-col items-center">
              <span className="text-[11px] font-semibold text-emerald-700">
                {tr('Meter now', 'कुल मीटर', 'કુલ મીટર')}
              </span>
              <span className="px-3 py-1 rounded-xl bg-emerald-100 border border-emerald-400 text-emerald-900 text-lg font-bold">
                65 l
              </span>
            </div>
          </div>

          <div className="w-full h-7 rounded-xl border border-slate-300 bg-slate-100 overflow-hidden flex text-xs font-bold">
            <div className="w-[28%] bg-rose-500 text-white flex items-center justify-center">
              18 l
            </div>
            <div className="flex-1 bg-blue-500 text-white flex items-center justify-center">
              {refilled
                ? '+ 47 l'
                : tr('? l added (65 − 18)', '? l जुड़ा (65 − 18)', '? l ઉમેરાયું (65 − 18)')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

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
        <span className="text-4xl font-bold text-slate-800 mr-3 mt-16">−</span>
        <div className="bg-[#CFE2EA] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden">
          <div className="grid grid-cols-2 text-center w-[236px] tabular-nums">
            <div className="border-r-2 border-b-2 border-slate-800 py-2.5 flex flex-col items-center gap-1.5">
              <span className="text-xl font-bold text-slate-900">T</span>
              <div className="w-16 h-9 rounded-full border-2 border-fuchsia-600 bg-white/80 flex items-center justify-center">
                {step >= 1 && (
                  <motion.span initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-2xl font-bold text-slate-900">
                    {newT}
                  </motion.span>
                )}
              </div>
            </div>

            <div className="border-b-2 border-slate-800 py-2.5 flex flex-col items-center gap-1.5">
              <span className="text-xl font-bold text-slate-900">O</span>
              <div className="w-16 h-9 rounded-full border-2 border-fuchsia-600 bg-white/80 flex items-center justify-center">
                {step >= 1 && (
                  <motion.span initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-2xl font-bold text-slate-900">
                    {newO}
                  </motion.span>
                )}
              </div>
            </div>

            <div className="border-r-2 border-slate-800 h-13 flex items-center justify-center">
              <span className={`relative text-3xl font-bold ${step >= 1 ? 'text-slate-500' : 'text-slate-900'}`}>
                {t1}
                {step >= 1 && (
                  <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="w-8 h-[2.5px] bg-rose-600 -rotate-45 block" />
                  </span>
                )}
              </span>
            </div>
            <div className="h-13 flex items-center justify-center">
              <span className={`relative text-3xl font-bold ${step >= 1 ? 'text-slate-500' : 'text-slate-900'}`}>
                {o1}
                {step >= 1 && (
                  <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="w-8 h-[2.5px] bg-rose-600 -rotate-45 block" />
                  </span>
                )}
              </span>
            </div>

            <div className="border-r-2 border-b-[2.5px] border-slate-800 h-13 flex items-center justify-center text-3xl font-bold text-slate-900">
              {t2}
            </div>
            <div className="border-b-[2.5px] border-slate-800 h-13 flex items-center justify-center text-3xl font-bold text-slate-900">
              {o2}
            </div>

            <div className="border-r-2 border-b-[5px] border-double border-slate-800 h-15 flex items-center justify-center p-1.5">
              {step >= 3 ? (
                <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-3xl font-bold text-emerald-800">
                  {ansT}
                </motion.span>
              ) : (
                <div className="w-full h-10 rounded border border-slate-500/70 bg-white/80" />
              )}
            </div>
            <div className="border-b-[5px] border-double border-slate-800 h-15 flex items-center justify-center p-1.5">
              {step >= 2 ? (
                <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-3xl font-bold text-slate-900">
                  {ansO}
                </motion.span>
              ) : (
                <div className="w-full h-10 rounded border border-slate-500/70 bg-white/80" />
              )}
            </div>
          </div>
        </div>
      </div>

      {step >= 1 && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-2.5 text-base font-semibold text-rose-700">
          {tr('Regroup: 1 Ten = 10 Ones ↑', 'पुनर्समूहन: 1 दहाई = 10 इकाई ↑', 'પુનઃસમૂહ: 1 દશક = 10 એકમ ↑')}
        </motion.div>
      )}
    </div>
  );
};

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
          <button type="button" onClick={() => setDisplay((d) => (d.length > 1 ? d.slice(0, -1) : '0'))} className="h-9 rounded-xl bg-orange-200 hover:bg-orange-300 border-2 border-orange-400 border-b-4 text-orange-950 flex items-center justify-center cursor-pointer" aria-label="Backspace">
            <Delete size={14} />
          </button>
          <button type="button" onClick={() => pressDigit('0')} className="col-span-2 h-9 rounded-xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer">0</button>
          <button type="button" onClick={pressEq} className="col-span-2 h-9 rounded-xl bg-emerald-400 hover:bg-emerald-500 border-2 border-emerald-600 border-b-4 text-emerald-950 text-lg font-bold cursor-pointer">=</button>
        </div>
      </div>
    </div>
  );
};

const TOTAL_SLIDES = 5;

export const Page4: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [busStoryStep, setBusStoryStep] = useState(0);
  const [workedStep, setWorkedStep] = useState(0);

  type BoxCol = 'bt' | 'bo' | 't' | 'o';
  type BoxState = { bt: number[]; bo: number[]; t: number[]; o: number[] };
  const EMPTY_BOX: BoxState = { bt: [], bo: [], t: [], o: [] };

  const [solveIdx, setSolveIdx] = useState(0);
  const [digitMap, setDigitMap] = useState<Record<string, BoxState>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [activeCol, setActiveCol] = useState<BoxCol>('o');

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

  const btBoxRef = useRef<HTMLDivElement | null>(null);
  const boBoxRef = useRef<HTMLDivElement | null>(null);
  const tBoxRef = useRef<HTMLDivElement | null>(null);
  const oBoxRef = useRef<HTMLDivElement | null>(null);

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    if (nextStage === 4) setSolveIdx(0);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

  const curInteractive: SubTask | null =
    stage === 3 ? { id: 'q1', qNum: 1, a: 82, b: 37, ans: 45 } : stage === 4 ? SOLVE_Q2_TO_Q9[solveIdx] : null;

  const curId = curInteractive?.id ?? '';
  const curDigits = digitMap[curId] ?? EMPTY_BOX;
  const isChecked = Boolean(checkedMap[curId]);

  const needsBorrow = curInteractive ? curInteractive.a % 10 < curInteractive.b % 10 : false;
  const expectedT = curInteractive ? Math.floor(curInteractive.ans / 10) : 0;
  const expectedO = curInteractive ? curInteractive.ans % 10 : 0;

  const evalBox = (digits: number[]): number | null => (digits.length > 0 ? Number(digits.join('')) : null);

  const checkBorrowState = (task: SubTask, box: BoxState) => {
    const taskNeedsBorrow = task.a % 10 < task.b % 10;
    const hasAnyBorrowInput = box.bt.length > 0 || box.bo.length > 0;
    if (!taskNeedsBorrow) {
      return {
        btOk: box.bt.length === 0,
        boOk: box.bo.length === 0,
        borrowOk: !hasAnyBorrowInput,
      };
    }
    const expBt = Math.floor(task.a / 10) - 1;
    const expBo = 10 + (task.a % 10);
    const btOk = evalBox(box.bt) === expBt;
    const boOk = evalBox(box.bo) === expBo;
    return { btOk, boOk, borrowOk: btOk && boOk };
  };

  const isTaskSolvedClean = (task: SubTask): boolean => {
    if (!checkedMap[task.id]) return false;
    const box = digitMap[task.id] ?? EMPTY_BOX;
    const expT = Math.floor(task.ans / 10);
    const expO = task.ans % 10;
    const tVal = evalBox(box.t);
    const oVal = evalBox(box.o);
    const tRight = expT === 0 ? box.t.length === 0 || tVal === 0 : tVal === expT;
    const oRight = oVal === expO;
    const { borrowOk } = checkBorrowState(task, box);
    return tRight && oRight && borrowOk;
  };

  const tVal = evalBox(curDigits.t);
  const oVal = evalBox(curDigits.o);
  const tOk = expectedT === 0 ? curDigits.t.length === 0 || tVal === 0 : tVal === expectedT;
  const oOk = oVal === expectedO;
  const curBorrowState = curInteractive
    ? checkBorrowState(curInteractive, curDigits)
    : { btOk: true, boOk: true, borrowOk: true };
  const curSolvedClean = Boolean(curInteractive && isChecked && tOk && oOk && curBorrowState.borrowOk);
  const allStage4Solved = SOLVE_Q2_TO_Q9.every(isTaskSolvedClean);

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    setActiveCol(needsBorrow ? 'bt' : 'o');
    dragRef.current = null;
    setDragDigit(null);
  }, [stage, solveIdx, needsBorrow]);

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
      if (col === 'bt' && updated.bo.length === 0) setActiveCol('bo');
      else if (col === 'bo' && nextArr.length >= 2 && updated.o.length === 0) setActiveCol('o');
      else if (col === 'o' && updated.t.length === 0) setActiveCol('t');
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

  const handlerRef = useRef({ curId, activeCol, appendDigitToBox, removeDigitFromBox, moveDigitBetweenBoxes });
  handlerRef.current = { curId, activeCol, appendDigitToBox, removeDigitFromBox, moveDigitBetweenBoxes };

  const startDigitDrag = (val: number, origin: 'tray' | BoxCol, e: React.PointerEvent, originIdx?: number) => {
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
        if (d.origin === 'tray') addDigit(taskNow, colNow, d.val);
        else if (d.originIdx !== undefined) rmDigit(taskNow, d.origin, d.originIdx);
      } else {
        if (hit) {
          if (d.origin === 'tray') addDigit(taskNow, hit, d.val);
          else if (d.origin !== hit && d.originIdx !== undefined) mvDigit(taskNow, d.origin, d.originIdx, hit, d.val);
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
    stage === 1
      ? tr('Find the difference between 65 l and 18 l to see how much fuel was added.', '65 l और 18 l का अंतर निकालने के लिए घटाव करें।', 'કેટલું ઈંધણ ભરાયું તે જાણવા 65 l માંથી 18 l બાદ કરો.')
      : stage === 2
        ? tr('Regroup 6 Tens + 5 Ones → 5 Tens + 15 Ones. Then 15 − 8 = 7 and 5 − 1 = 4.', '6 दहाई + 5 इकाई → 5 दहाई + 15 इकाई। फिर 15 − 8 = 7, 5 − 1 = 4।', '6 દશક + 5 એકમ → 5 દશક + 15 એકમ. પછી 15 − 8 = 7, 5 − 1 = 4.')
        : curInteractive
          ? needsBorrow
            ? tr(`Regroup 1 Ten so ${curInteractive.a % 10} becomes ${(curInteractive.a % 10) + 10}, then subtract ${curInteractive.b}!`, `1 दहाई उधार लेकर ${curInteractive.a % 10} को ${(curInteractive.a % 10) + 10} बनाएँ, फिर ${curInteractive.b} घटाएँ!`, `1 દશક લઈ ${curInteractive.a % 10} ને ${(curInteractive.a % 10) + 10} બનાવો, પછી ${curInteractive.b} બાદ કરો!`)
            : tr(`No regrouping needed! Subtract Ones (${curInteractive.a % 10} − ${curInteractive.b % 10}) and Tens directly!`, 'उधार की ज़रूरत नहीं! सीधे इकाई और दहाई घटाएँ!', 'દસકાની જરૂર નથી! સીધા એકમ અને દશક બાદ કરો!')
          : '';

  const answerText =
    stage === 1
      ? '65 l − 18 l = 47 l'
      : stage === 2
        ? '65 l − 18 l = 47 l (18 + 47 = 65)'
        : curInteractive
          ? `${curInteractive.a} − ${curInteractive.b} = ${curInteractive.ans}`
          : '';

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-4');
      nextTopic();
    }
  };

  const backSlide = () => {
    if (stage === 4 && solveIdx > 0) {
      setSolveIdx((i) => i - 1);
      return;
    }
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const canCheckCur = Boolean(
    curInteractive &&
      (curDigits.t.length > 0 || curDigits.o.length > 0) &&
      !isChecked
  );

  const handleDockAction = () => {
    if (stage === 1 && busStoryStep < 1) {
      setBusStoryStep(1);
      return;
    }
    if (stage === 2 && workedStep < 3) {
      setWorkedStep((s) => s + 1);
      return;
    }
    if (canCheckCur && curInteractive) {
      setCheckedMap((p) => ({ ...p, [curInteractive.id]: true }));
      return;
    }
    if (stage === 4 && solveIdx < SOLVE_Q2_TO_Q9.length - 1) {
      setSolveIdx((i) => i + 1);
      return;
    }
    nextSlide();
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 0) {
      setBusStoryStep(0);
      setWorkedStep(0);
      setDigitMap({});
      setCheckedMap({});
      setSolveIdx(0);
      setVisitedSlides([1]);
    } else if (stage === 1) {
      setBusStoryStep(0);
    } else if (stage === 2) {
      setWorkedStep(0);
    } else if (curInteractive) {
      setCheckedMap((p) => ({ ...p, [curInteractive.id]: false }));
      setDigitMap((p) => ({ ...p, [curInteractive.id]: EMPTY_BOX }));
      setActiveCol(needsBorrow ? 'bt' : 'o');
    }
  };

  const partLabel =
    stage === 0
      ? 'Intro'
      : stage === 1
        ? 'Story'
        : stage === 2
          ? '65 − 18'
          : stage === 3
            ? 'Q1'
            : `Q${SOLVE_Q2_TO_Q9[solveIdx].qNum}`;

  const hasSubSteps =
    (stage === 1 && busStoryStep < 1) ||
    (stage === 2 && workedStep < 3) ||
    (stage === 4 && solveIdx < SOLVE_Q2_TO_Q9.length - 1);

  const actionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : canCheckCur
        ? tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')
        : hasSubSteps
          ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
          : stage === TOTAL_SLIDES - 1
            ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
            : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const isSuccess =
    (stage === 1 && busStoryStep === 1) ||
    (stage === 2 && workedStep === 3) ||
    Boolean(curSolvedClean);

  const feedbackText =
    stage === 0
      ? tr('Tap Start Activity to help the minibus find how much fuel was filled.', 'मिनीबस में भरे गए ईंधन को निकालने के लिए Start Activity दबाएँ।', 'મિનીબસમાં ભરાયેલું ઈંધણ શોધવા Start Activity દબાવો.')
      : stage === 1
        ? busStoryStep === 0
          ? tr('The tank started at 18 l. Click Next Step to see the meter after refuelling.', 'टैंक में पहले 18 लीटर ईंधन था। भरवाने के बाद का स्तर देखने Next Step दबाएँ।', 'ટાંકીમાં પહેલાં 18 લિટર હતું. પછીનું મીટર જોવા Next Step દબાવો.')
          : tr('We subtract 65 l − 18 l to find the missing jump!', '18 से 65 तक का अंतर निकालने के लिए 65 l − 18 l घटाते हैं!', 'તફાવત શોધવા 65 l − 18 l બાદ કરીએ છીએ!')
        : stage === 2
          ? workedStep === 3
            ? tr('65 − 18 = 47 l! Check: 18 + 47 = 65.', '65 − 18 = 47 लीटर! जाँच: 18 + 47 = 65।', '65 − 18 = 47 લિટર! ચકાસણી: 18 + 47 = 65.')
            : tr('Tap Next Step to regroup 1 Ten = 10 Ones and subtract column by column.', '1 दहाई = 10 इकाई लेकर घटाव देखने Next Step दबाएँ।', '1 દશક = 10 એકમ લઈ બાદબાકી જોવા Next Step દબાવો.')
          : curSolvedClean
            ? tr(`Correct! ${curInteractive!.a} − ${curInteractive!.b} = ${curInteractive!.ans} (${curInteractive!.b} + ${curInteractive!.ans} = ${curInteractive!.a})`, `सही! ${curInteractive!.a} − ${curInteractive!.b} = ${curInteractive!.ans}`, `સાચું! ${curInteractive!.a} − ${curInteractive!.b} = ${curInteractive!.ans}`)
            : isChecked
              ? !curBorrowState.borrowOk
                ? tr('Fill the correct borrow digits in the top pink ovals first!', 'पहले ऊपर गुलाबी उधार गोलों में सही संख्या भरें!', 'પહેલાં ઉપર ગુલાબી વદી ખાનામાં સાચી સંખ્યા ભરો!')
                : tr('Check any red box — drag the wrong digit out and try again.', 'लाल बॉक्स को बाहर खींचकर दोबारा भरें।', 'લાલ ખાનામાંથી અંક બહાર ખેંચી ફરી ભરો.')
              : needsBorrow
                ? tr('Fill the top borrow ovals first, then enter Ones & Tens and click Check Answer.', 'पहले ऊपर के उधार गोलों में संख्या भरें, फिर उत्तर लिखकर Check Answer दबाएँ।', 'પહેલાં ઉપર વદી ભરો, પછી જવાબ લખી Check Answer દબાવો.')
                : tr('Drag or tap digits into the blue box, then click Check Answer.', 'नीले बॉक्स में अंक रखें, फिर Check Answer दबाएँ।', 'વાદળી ખાનામાં અંક મૂકો, પછી Check Answer દબાવો.');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={stage >= 3 ? 'Let Us Solve' : 'More Fuel Arithmetic'}
        partLabel={partLabel}
        subtitle={stage <= 2 ? 'Book p. 44' : 'Book p. 45'}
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
          headline={tr('More Fuel Arithmetic', 'और ईंधन गणित (घटाव)', 'વધુ ઈંધણ ગણિત (બાદબાકી)')}
          body={tr(
            'When we know the starting fuel and the final meter reading, subtraction tells us how much fuel was added! Let us practice regrouping Tens into Ones.',
            'जब हमें शुरुआती ईंधन और भरवाने के बाद का माप पता हो, तो घटाव से पता चलता है कि कितना ईंधन भरा गया!',
            'જ્યારે આપણને શરૂઆતનું ઈંધણ અને પછીનું માપ ખબર હોય, ત્યારે બાદબાકીથી કેટલું ઈંધણ ભરાયું તે મળે!'
          )}
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tr(
              'A minibus has 18 l of fuel left in its tank. After refuelling at a petrol bunk, the fuel meter shows 65 l. How much fuel has been filled?',
              'एक मिनीबस के टैंक में 18 l ईंधन बचा है। पेट्रोल पंप पर भरवाने के बाद मीटर 65 l दिखाता है। कितना ईंधन भरा गया?',
              'એક મિનીબસની ટાંકીમાં 18 l ઈંધણ બાકી છે. પેટ્રોલ પંપ પર ભરાવ્યા પછી મીટર 65 l બતાવે છે. કેટલું ઈંધણ ભરાયું?'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-14 px-6">
            <MinibusFuelVisual step={busStoryStep} refilled={false} />
            <div className="max-w-md space-y-4">
              <StepDots total={2} current={busStoryStep} onSelect={setBusStoryStep} />
              <div className="rounded-2xl bg-white/85 border border-slate-200 p-5 space-y-2">
                <div className="text-xl font-bold text-slate-900">
                  {busStoryStep === 0
                    ? tr('Before refuelling: 18 l in the tank', 'ईंधन भरवाने से पहले: 18 l', 'ઈંધણ ભરાવતા પહેલાં: 18 l')
                    : tr('After refuelling: meter reaches 65 l', 'ईंधन भरवाने के बाद: मीटर 65 l पर', 'ઈંધણ ભરાવ્યા પછી: મીટર 65 l પર')}
                </div>
                <p className="text-[17px] text-slate-600 font-medium leading-relaxed">
                  {busStoryStep === 0
                    ? tr('The tank is partly full with 18 litres of diesel.', 'टैंक में पहले से 18 लीटर ईंधन मौजूद है।', 'ટાંકીમાં પહેલેથી 18 લિટર ઈંધણ છે.')
                    : tr('To find the missing amount filled (18 + ? = 65), we subtract: 65 − 18.', 'भरे गए ईंधन (18 + ? = 65) को जानने के लिए घटाएँ: 65 − 18।', 'ભરાયેલું ઈંધણ (18 + ? = 65) જાણવા બાદબાકી કરીએ: 65 − 18.')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tr(
              'Find how much fuel has been filled: 65 l − 18 l. Check if 18 + 47 = 65.',
              'भरे गए ईंधन की मात्रा निकालें: 65 l − 18 l। जाँचें कि क्या 18 + 47 = 65 है।',
              'ભરાયેલા ઈંધણનું માપ શોધો: 65 l − 18 l. ચકાસો કે 18 + 47 = 65 થાય છે.'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 grid grid-cols-12 gap-8 items-center px-6">
            <div className="col-span-6 space-y-3">
              <div className="flex justify-start pb-1">
                <StepDots total={4} current={workedStep} onSelect={setWorkedStep} />
              </div>
              {workedStep === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white/85 px-5 py-4 text-[17px] text-slate-700 leading-relaxed">
                  {tr(
                    'Look at the Ones column: 5 is smaller than 8! Click Next Step to regroup 1 Ten into 10 Ones.',
                    'इकाई स्तंभ देखें: 5, 8 से छोटा है! 1 दहाई को 10 इकाई में बदलने Next Step दबाएँ।',
                    'એકમનું ખાનું જુઓ: 5 એ 8 કરતાં નાનો છે! 1 દશકને 10 એકમમાં ફેરવવા Next Step દબાવો.'
                  )}
                </div>
              )}
              {workedStep >= 1 && (
                <div className={`px-4 py-3.5 rounded-2xl border ${workedStep === 1 ? 'bg-rose-50/90 border-rose-300 text-rose-950' : 'bg-white/80 border-slate-200 text-slate-700'}`}>
                  <div className="text-lg font-bold tabular-nums">5 &lt; 8 → 6 Tens + 5 Ones = 5 Tens + 15 Ones</div>
                  <div className="text-base font-medium mt-0.5">
                    {tr('Cross out 6 → 5 Tens, and cross out 5 → 15 Ones.', '6 को काटकर 5 दहाई और 5 को काटकर 15 इकाई लिखें।', '6 છેકી 5 દશક અને 5 છેકી 15 એકમ લખો.')}
                  </div>
                </div>
              )}
              {workedStep >= 2 && (
                <div className={`px-4 py-3.5 rounded-2xl border ${workedStep === 2 ? 'bg-blue-50/90 border-blue-300 text-blue-950' : 'bg-white/80 border-slate-200 text-slate-700'}`}>
                  <div className="text-xl font-bold tabular-nums">15 − 8 = 7</div>
                  <div className="text-base font-medium mt-0.5">
                    {tr('Subtract Ones and place 7 in the Ones (O) box.', 'इकाई घटाकर 7 को O बॉक्स में रखें।', 'એકમ બાદ કરી 7 ને O ખાનામાં મૂકો.')}
                  </div>
                </div>
              )}
              {workedStep >= 3 && (
                <div className="px-5 py-3.5 rounded-2xl bg-emerald-50 border border-emerald-400 text-emerald-900">
                  <div className="text-2xl font-bold tabular-nums">5 − 1 = 4 → 65 − 18 = 47 l</div>
                  <div className="text-base font-semibold text-emerald-700 mt-0.5 tabular-nums">
                    {tr('Check: Is 18 + 47 = 65? Yes ✓', 'जाँच: क्या 18 + 47 = 65 है? हाँ ✓', 'ચકાસણી: શું 18 + 47 = 65 થાય? હા ✓')}
                  </div>
                </div>
              )}
            </div>

            <div className="col-span-6 flex justify-center">
              <ToWorkedSubBox a={65} b={18} step={workedStep} />
            </div>
          </div>
        </div>
      )}

      {curInteractive && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {stage === 3
              ? tr(
                  '1. What is the difference between 82 and 37? Use the calculator to check your answer. Is 37 + ____ = 82?',
                  '1. 82 और 37 का अंतर क्या है? कैलकुलेटर से जाँच करें: क्या 37 + ____ = 82 है?',
                  '1. 82 અને 37 નો તફાવત શું છે? કેલ્ક્યુલેટરથી ચકાસો: શું 37 + ____ = 82 થાય છે?'
                )
              : tr(
                  `Let Us Solve: Find the difference ${curInteractive.a} − ${curInteractive.b} (Q${curInteractive.qNum}). Check with addition.`,
                  `आओ हल करें: अंतर ज्ञात करें ${curInteractive.a} − ${curInteractive.b} (प्र.${curInteractive.qNum})।`,
                  `ચાલો ઉકેલીએ: તફાવત શોધો ${curInteractive.a} − ${curInteractive.b} (પ્ર.${curInteractive.qNum}).`
                )}
          </QuestionHeader>

          {stage === 4 && (
            <div className="flex items-center justify-center gap-2 pt-0.5">
              <StepDots total={SOLVE_Q2_TO_Q9.length} current={solveIdx} onSelect={setSolveIdx} />
              <div className="flex items-center gap-1 ml-3">
                {SOLVE_Q2_TO_Q9.map((q, idx) => {
                  const solved = isTaskSolvedClean(q);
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
                      Q{q.qNum} {solved && <Check size={13} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex-1 min-h-0 flex items-center justify-between gap-8 px-4">
            <div className="flex-1 flex flex-col gap-3.5">
              <div className="flex items-center gap-6">
                <div className="flex items-center">
                  <span className="text-4xl font-bold text-slate-800 mr-2.5 mt-14">−</span>
                  <div className="bg-[#CFE2EA] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden">
                    <div className="grid grid-cols-2 text-center w-[224px] tabular-nums">
                      {(['bt', 'bo'] as const).map((col) => {
                        const arr = curDigits[col];
                        const isHover = dragDigit?.hover === col;
                        const isAct = activeCol === col && arr.length === 0;
                        const isBorrowColOk = col === 'bt' ? curBorrowState.btOk : curBorrowState.boOk;
                        const showBorrowStatus = isChecked && (needsBorrow || arr.length > 0);
                        return (
                          <div
                            key={col}
                            className={`${col === 'bt' ? 'border-r-2' : ''} border-b-2 border-slate-800 py-1.5 flex flex-col items-center gap-1`}
                          >
                            <span className="text-lg font-bold text-slate-900">{col === 'bt' ? 'T' : 'O'}</span>
                            <div
                              ref={col === 'bt' ? btBoxRef : boBoxRef}
                              onPointerDown={() => setActiveCol(col)}
                              style={{ touchAction: 'none' }}
                              className={`w-[68px] h-8 rounded-full border-2 flex items-center justify-center gap-0.5 px-1 cursor-pointer transition-colors ${
                                isHover
                                  ? 'border-blue-600 bg-blue-100 ring-2 ring-blue-300'
                                  : showBorrowStatus
                                    ? isBorrowColOk
                                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                                      : 'border-rose-500 bg-rose-50 text-rose-700'
                                    : isAct
                                      ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200'
                                      : 'border-fuchsia-600 bg-white/80'
                              }`}
                            >
                              {arr.map((digit, dIdx) => (
                                <button
                                  key={`${col}-${dIdx}`}
                                  type="button"
                                  onPointerDown={(e) => startDigitDrag(digit, col, e, dIdx)}
                                  style={{ touchAction: 'none' }}
                                  className="min-w-[22px] h-6 px-1 rounded-full bg-fuchsia-100 hover:bg-rose-100 text-sm font-bold text-slate-900 flex items-center justify-center cursor-grab"
                                >
                                  {digit}
                                </button>
                              ))}
                              {showBorrowStatus && (isBorrowColOk ? <Check size={12} className="text-emerald-600 shrink-0" /> : <X size={12} className="text-rose-600 shrink-0" />)}
                            </div>
                          </div>
                        );
                      })}

                      <div className="border-r-2 border-slate-800 h-11 flex items-center justify-center">
                        <span className={`relative text-3xl font-bold ${curDigits.bt.length > 0 ? 'text-slate-500' : 'text-slate-900'}`}>
                          {Math.floor(curInteractive.a / 10)}
                          {curDigits.bt.length > 0 && (
                            <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <span className="w-8 h-[2.5px] bg-rose-600 -rotate-45 block" />
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="h-11 flex items-center justify-center">
                        <span className={`relative text-3xl font-bold ${curDigits.bo.length > 0 ? 'text-slate-500' : 'text-slate-900'}`}>
                          {curInteractive.a % 10}
                          {curDigits.bo.length > 0 && (
                            <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <span className="w-8 h-[2.5px] bg-rose-600 -rotate-45 block" />
                            </span>
                          )}
                        </span>
                      </div>

                      <div className="border-r-2 border-b-[2.5px] border-slate-800 h-11 flex items-center justify-center text-3xl font-bold text-slate-900">
                        {Math.floor(curInteractive.b / 10)}
                      </div>
                      <div className="border-b-[2.5px] border-slate-800 h-11 flex items-center justify-center text-3xl font-bold text-slate-900">
                        {curInteractive.b % 10}
                      </div>

                      {(['t', 'o'] as const).map((col) => {
                        const arr = curDigits[col];
                        const isColOk = col === 't' ? tOk : oOk;
                        const isHover = dragDigit?.hover === col;
                        const cls = isHover
                          ? 'bg-blue-100 border-blue-600 text-blue-800 ring-2 ring-blue-200'
                          : arr.length === 0
                            ? activeCol === col
                              ? 'bg-blue-50 border-blue-600 text-blue-500 ring-2 ring-blue-200'
                              : 'bg-white/90 border-slate-400 text-slate-400'
                            : isChecked
                              ? isColOk
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                                : 'bg-rose-50 border-rose-500 text-rose-700'
                              : activeCol === col
                                ? 'bg-sky-50 border-blue-500 ring-2 ring-blue-100'
                                : 'bg-sky-50 border-sky-500';

                        return (
                          <div
                            key={col}
                            className={`${col === 't' ? 'border-r-2' : ''} border-b-[5px] border-double border-slate-800 h-14 flex items-center justify-center p-1`}
                          >
                            <div
                              ref={col === 't' ? tBoxRef : oBoxRef}
                              onPointerDown={() => setActiveCol(col)}
                              style={{ touchAction: 'none' }}
                              className={`w-full h-10 rounded border-2 px-1 flex items-center justify-center gap-1 cursor-pointer transition-colors ${cls}`}
                            >
                              {arr.map((digit, dIdx) => (
                                <button
                                  key={`${col}-${dIdx}`}
                                  type="button"
                                  onPointerDown={(e) => startDigitDrag(digit, col, e, dIdx)}
                                  style={{ touchAction: 'none' }}
                                  className={`rounded-md font-bold flex items-center justify-center cursor-grab active:cursor-grabbing leading-none ${
                                    arr.length === 2 ? 'w-6 h-7 text-base bg-white border border-slate-300' : 'w-8 h-8 text-2xl bg-white/85'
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

                <div className="flex flex-col items-start gap-3">
                  {stage === 3 && (
                    <div
                      className={`px-5 py-3 rounded-2xl border-2 text-2xl font-bold tabular-nums transition-colors ${
                        curSolvedClean
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                          : 'bg-white/90 border-slate-200 text-slate-800'
                      }`}
                    >
                      37 +{' '}
                      <span className={curSolvedClean ? 'text-emerald-700' : 'text-blue-700'}>
                        {tVal !== null || oVal !== null ? `${tVal ?? ''}${oVal ?? ''}` : '___'}
                      </span>{' '}
                      = 82 {curSolvedClean && '✓'}
                    </div>
                  )}

                  {(curDigits.bt.length > 0 || curDigits.bo.length > 0 || curDigits.t.length > 0 || curDigits.o.length > 0 || isChecked) && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-4 py-2 rounded-full bg-white hover:bg-rose-50 border border-slate-300 text-slate-700 text-sm font-semibold cursor-pointer transition-colors"
                    >
                      {tr('Clear', 'साफ़ करें', 'સાફ કરો')}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 p-2.5 rounded-2xl bg-white/80 border border-slate-200 max-w-lg">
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
        mascotMood={isSuccess ? 'dance' : isChecked ? 'thinking' : 'curious'}
        status={isSuccess ? 'success' : isChecked ? 'warning' : 'info'}
        feedbackText={feedbackText}
        onPrevious={stage > 0 ? backSlide : undefined}
        actionLabel={actionLabel}
        onAction={handleDockAction}
      />
    </LessonStage>
  );
};
