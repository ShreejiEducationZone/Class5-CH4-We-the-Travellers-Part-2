import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Banknote, Check, Coins, Delete, RotateCcw, X } from 'lucide-react';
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

const NINE_FRIENDS = [
  { a: 0, b: 9, bg: 'bg-sky-100 text-sky-900' },
  { a: 1, b: 8, bg: 'bg-emerald-100 text-emerald-900' },
  { a: 2, b: 7, bg: 'bg-amber-100 text-amber-950' },
  { a: 3, b: 6, bg: 'bg-rose-100 text-rose-900' },
  { a: 4, b: 5, bg: 'bg-violet-100 text-violet-900' },
];

interface MakeTargetTask {
  id: string;
  tag: string;
  a: number;
  target: number;
  ans: number;
  ninesCompl: string;
  endsZero?: boolean;
}

const PIKU_TASKS: MakeTargetTask[] = [
  { id: 'p1', tag: '100 (a)', a: 59, target: 100, ans: 41, ninesCompl: '40' },
  { id: 'p2', tag: '1,000 (a)', a: 877, target: 1000, ans: 123, ninesCompl: '122' },
  { id: 'p3', tag: '1,000 (b)', a: 666, target: 1000, ans: 334, ninesCompl: '333' },
  { id: 'p4', tag: '10,000 (a)', a: 4103, target: 10000, ans: 5897, ninesCompl: '5896' },
  { id: 'p5', tag: '10,000 (b)', a: 5555, target: 10000, ans: 4445, ninesCompl: '4444' },
  { id: 'z1', tag: '0-end (a)', a: 180, target: 1000, ans: 820, ninesCompl: '819', endsZero: true },
  { id: 'z2', tag: '0-end (b)', a: 760, target: 1000, ans: 240, ninesCompl: '239', endsZero: true },
  { id: 'z3', tag: '0-end (c)', a: 400, target: 1000, ans: 600, ninesCompl: '599', endsZero: true },
];

interface SubNineTask {
  id: string;
  tag: string;
  isReverse?: boolean;
  startVal: number;
  subNote: number;
  noteStepVal: number;
  exprLeft: string;
  exprRight: string;
  ans: number;
}

const NAMITA_TASKS: SubNineTask[] = [
  { id: 'n1', tag: '(a)', startVal: 67, subNote: 10, noteStepVal: 57, exprLeft: '67 − 9 =', exprRight: '', ans: 58 },
  { id: 'n2', tag: '(b)', startVal: 83, subNote: 10, noteStepVal: 73, exprLeft: '83 − 9 =', exprRight: '', ans: 74 },
  { id: 'n3', tag: '(c)', startVal: 144, subNote: 10, noteStepVal: 134, exprLeft: '144 − 9 =', exprRight: '', ans: 135 },
  { id: 'n4', tag: '(d)', startVal: 187, subNote: 100, noteStepVal: 87, exprLeft: '187 − 99 =', exprRight: '', ans: 88 },
  { id: 'n5', tag: '(e)', startVal: 247, subNote: 100, noteStepVal: 147, exprLeft: '247 − 99 =', exprRight: '', ans: 148 },
  { id: 'n6', tag: '(f)', startVal: 763, subNote: 100, noteStepVal: 663, exprLeft: '763 − 99 =', exprRight: '', ans: 664 },
  { id: 'r1', tag: 'Rev (a)', isReverse: true, startVal: 32, subNote: 10, noteStepVal: 22, exprLeft: '32 −', exprRight: '= 9', ans: 23 },
  { id: 'r2', tag: 'Rev (b)', isReverse: true, startVal: 56, subNote: 10, noteStepVal: 46, exprLeft: '56 −', exprRight: '= 9', ans: 47 },
  { id: 'r3', tag: 'Rev (c)', isReverse: true, startVal: 877, subNote: 100, noteStepVal: 777, exprLeft: '877 −', exprRight: '= 99', ans: 778 },
  { id: 'r4', tag: 'Rev (d)', isReverse: true, startVal: 666, subNote: 100, noteStepVal: 566, exprLeft: '666 −', exprRight: '= 99', ans: 567 },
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

const TOTAL_SLIDES = 6;

export const Page10: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [friendStep, setFriendStep] = useState(0);
  const [warmPick3, setWarmPick3] = useState<number | null>(null);
  const [pikuMicro, setPikuMicro] = useState(0);
  const [namitaMicro, setNamitaMicro] = useState(0);

  const [pikuIdx, setPikuIdx] = useState(0);
  const [namitaIdx, setNamitaIdx] = useState(0);
  const [digitsMap, setDigitsMap] = useState<Record<string, number[]>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [showHintMap, setShowHintMap] = useState<Record<string, boolean>>({});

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
  const ansBoxRef = useRef<HTMLDivElement | null>(null);

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    if (nextStage === 1) setFriendStep(0);
    if (nextStage === 2) setPikuMicro(0);
    if (nextStage === 3) setPikuIdx(0);
    if (nextStage === 4) setNamitaMicro(0);
    if (nextStage === 5) setNamitaIdx(0);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

  const curId = stage === 3 ? PIKU_TASKS[pikuIdx].id : stage === 5 ? NAMITA_TASKS[namitaIdx].id : '';
  const curExpected = stage === 3 ? PIKU_TASKS[pikuIdx].ans : stage === 5 ? NAMITA_TASKS[namitaIdx].ans : 0;
  const curDigits = digitsMap[curId] ?? [];
  const isCurChecked = Boolean(checkedMap[curId]);
  const typedNum = curDigits.length > 0 ? Number(curDigits.join('')) : null;
  const isCurRight = isCurChecked && typedNum === curExpected;
  const showHint = showHintMap[curId] ?? true;

  const allNamitaCoreSolved = NAMITA_TASKS.slice(0, 6).every((t) => {
    const arr = digitsMap[t.id] ?? [];
    return checkedMap[t.id] && arr.length > 0 && Number(arr.join('')) === t.ans;
  });

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    dragRef.current = null;
    setDragDigit(null);
  }, [stage, pikuIdx, namitaIdx]);

  useEffect(() => {
    if (stage === 5 && (isCurRight || allNamitaCoreSolved)) {
      markCompleted('page-10');
    }
  }, [stage, isCurRight, allNamitaCoreSolved, markCompleted]);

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
    setDigitsMap((prev) => ({
      ...prev,
      [taskId]: (prev[taskId] ?? []).filter((_, i) => i !== idx),
    }));
  };

  const resetCurrentTask = (taskId: string) => {
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setDigitsMap((p) => ({ ...p, [taskId]: [] }));
  };

  const handlerRef = useRef({ curId, appendDigit, removeDigitAt });
  handlerRef.current = { curId, appendDigit, removeDigitAt };

  const startDigitDrag = (val: number, origin: 'tray' | 'ans', e: React.PointerEvent, originIdx?: number) => {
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
    };
    dragRef.current = p;
    setDragDigit(p);
  };

  const isDragging = Boolean(dragDigit);

  useEffect(() => {
    if (!isDragging) return;

    const isHitAns = (cx: number, cy: number) => {
      const r = ansBoxRef.current?.getBoundingClientRect();
      if (!r) return false;
      const pad = 10;
      return cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad;
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const nextP: DigitDrag = {
        ...dragRef.current,
        x: e.clientX,
        y: e.clientY,
        hover: isHitAns(e.clientX, e.clientY),
      };
      dragRef.current = nextP;
      setDragDigit(nextP);
    };

    const onUp = (e: PointerEvent) => {
      const d = dragRef.current;
      dragRef.current = null;
      setDragDigit(null);
      if (!d) return;

      const { curId: taskNow, appendDigit: addD, removeDigitAt: rmD } = handlerRef.current;
      if (!taskNow) return;
      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      const hit = isHitAns(e.clientX, e.clientY);

      if (dist < 7) {
        if (d.origin === 'tray') addD(taskNow, d.val);
        else if (d.originIdx !== undefined) rmD(taskNow, d.originIdx);
      } else {
        if (hit && d.origin === 'tray') addD(taskNow, d.val);
        else if (!hit && d.origin === 'ans' && d.originIdx !== undefined) rmD(taskNow, d.originIdx);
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
      ? tr('3 + 6 = 9! Remember the five pairs: (0,9), (1,8), (2,7), (3,6), (4,5).', '3 + 6 = 9! ये 5 जोड़ियाँ याद रखें: (0,9), (1,8), (2,7), (3,6), (4,5)।', '3 + 6 = 9! આ 5 જોડી યાદ રાખો.')
      : stage === 3
        ? PIKU_TASKS[pikuIdx].endsZero
          ? tr('Zero at end? Hide 0, find friend to 100, put 0 back!', '0 को छुपाकर बाक़ी से 100 बनाओ, फिर 0 जोड़ो!', '0 સંતાડી 100 બનાવો, પછી 0 પાછો મૂકો!')
          : tr(`9-Friends make ${PIKU_TASKS[pikuIdx].ninesCompl}, then +1!`, `9 वाले दोस्त ${PIKU_TASKS[pikuIdx].ninesCompl}, फिर +1!`, `9 ના મિત્રો ${PIKU_TASKS[pikuIdx].ninesCompl}, પછી +1!`)
        : stage === 4
          ? namitaMicro < 4
            ? tr('Pay a ₹10 (or ₹100) note first, then take ₹1 back!', 'पहले ₹10 (या ₹100) का नोट दें, फिर ₹1 वापस लें!', 'પહેલાં ₹10 (કે ₹100) ની નોટ આપો, પછી ₹1 પાછો લો!')
            : namitaMicro <= 6
              ? tr('Flip 32 − ? = 9 to 32 − 9. Subtract 10, then add 1 back!', '32 − ? = 9 को 32 − 9 में बदलें। 10 घटाएँ, फिर 1 वापस जोड़ें!', '32 − ? = 9 ને 32 − 9 કરો. 10 બાદ કરી 1 ઉમેરો!')
              : tr('Flip 877 − ? = 99 to 877 − 99. Subtract 100, then add 1 back!', '877 − ? = 99 को 877 − 99 में बदलें। 100 घटाएँ, फिर 1 वापस जोड़ें!', '877 − ? = 99 ને 877 − 99 કરો. 100 બાદ કરી 1 ઉમેરો!')
          : stage === 5
            ? tr(`Give ₹${NAMITA_TASKS[namitaIdx].subNote} note: ${NAMITA_TASKS[namitaIdx].startVal} − ${NAMITA_TASKS[namitaIdx].subNote} = ${NAMITA_TASKS[namitaIdx].noteStepVal}, +₹1 back!`, `₹${NAMITA_TASKS[namitaIdx].subNote} का नोट दो: ${NAMITA_TASKS[namitaIdx].noteStepVal}, +1 वापस!`, `₹${NAMITA_TASKS[namitaIdx].subNote} ની નોટ આપો: ${NAMITA_TASKS[namitaIdx].noteStepVal}, +1 પાછા!`)
            : '3+6=9, 2+7=9 → 67 + 1 = 68 | 67 − 10 + 1 = 58';

  const answerText =
    stage === 1
      ? '3 + 6 = 9'
      : stage === 3
        ? `${PIKU_TASKS[pikuIdx].a.toLocaleString()} + ${PIKU_TASKS[pikuIdx].ans.toLocaleString()} = ${PIKU_TASKS[pikuIdx].target.toLocaleString()}`
        : stage === 4
          ? namitaMicro < 4
            ? '67 − 9 = 58 | 187 − 99 = 88'
            : namitaMicro <= 6
              ? '32 − 23 = 9 (23)'
              : '877 − 778 = 99 (778)'
          : stage === 5
            ? `${NAMITA_TASKS[namitaIdx].ans.toLocaleString()}`
            : '32 + 68 = 100 | 67 − 9 = 58';

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-10');
      nextTopic();
    }
  };

  const backSlide = () => {
    if (stage === 1 && friendStep > 0) {
      setFriendStep((s) => s - 1);
      return;
    }
    if (stage === 2 && pikuMicro > 0) {
      setPikuMicro((s) => s - 1);
      return;
    }
    if (stage === 3 && pikuIdx > 0) {
      setPikuIdx((i) => i - 1);
      return;
    }
    if (stage === 4 && namitaMicro > 0) {
      setNamitaMicro((s) => s - 1);
      return;
    }
    if (stage === 5 && namitaIdx > 0) {
      setNamitaIdx((i) => i - 1);
      return;
    }
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const canCheckCur = (stage === 3 || stage === 5) && curDigits.length > 0 && !isCurChecked;

  const handleDockAction = () => {
    if (stage === 1 && friendStep < 1) {
      setFriendStep(1);
      return;
    }
    if (stage === 2 && pikuMicro < 3) {
      setPikuMicro((s) => s + 1);
      return;
    }
    if (stage === 3) {
      if (canCheckCur) {
        setCheckedMap((p) => ({ ...p, [curId]: true }));
        return;
      }
      if (pikuIdx < PIKU_TASKS.length - 1) {
        setPikuIdx((i) => i + 1);
        return;
      }
    }
    if (stage === 4 && namitaMicro < 9) {
      setNamitaMicro((s) => s + 1);
      return;
    }
    if (stage === 5) {
      if (canCheckCur) {
        setCheckedMap((p) => ({ ...p, [curId]: true }));
        return;
      }
      if (namitaIdx < NAMITA_TASKS.length - 1) {
        setNamitaIdx((i) => i + 1);
        return;
      }
    }
    nextSlide();
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 0) {
      setFriendStep(0);
      setWarmPick3(null);
      setPikuMicro(0);
      setNamitaMicro(0);
      setPikuIdx(0);
      setNamitaIdx(0);
      setDigitsMap({});
      setCheckedMap({});
      setVisitedSlides([1]);
    } else if (stage === 1) {
      setFriendStep(0);
      setWarmPick3(null);
    } else if (stage === 2) {
      setPikuMicro(0);
    } else if (stage === 3 || stage === 5) {
      resetCurrentTask(curId);
    } else if (stage === 4) {
      setNamitaMicro(0);
    }
  };

  const partLabel =
    stage === 0
      ? tr('Introduction', 'परिचय', 'પરિચય')
      : stage === 1
        ? tr('9-Friends', '9-दोस्त', '9-મિત્રો')
        : stage === 2
          ? tr('Piku’s Trick', 'पीकू की ट्रिक', 'પીકુની ટ્રિક')
          : stage === 3
            ? `Piku ${PIKU_TASKS[pikuIdx].tag}`
            : stage === 4
              ? tr('Namita’s Trick', 'नमिता की ट्रिक', 'નમિતાની ટ્રિક')
              : `Namita ${NAMITA_TASKS[namitaIdx].tag}`;

  const dockActionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : canCheckCur
        ? tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')
        : (stage === 1 && friendStep < 1) || (stage === 2 && pikuMicro < 3) || (stage === 4 && namitaMicro < 9)
          ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
          : (stage === 3 && pikuIdx < PIKU_TASKS.length - 1) ||
              (stage === 5 && namitaIdx < NAMITA_TASKS.length - 1)
            ? tr('Next Task', 'अगला प्रश्न', 'આગળનો પ્રશ્ન')
            : stage === TOTAL_SLIDES - 1
              ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
              : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const dockStatus: 'ready' | 'success' | 'info' | 'warning' =
    (stage === 1 && warmPick3 === 6) ||
    (stage === 2 && pikuMicro === 3) ||
    (stage === 4 && (namitaMicro === 6 || namitaMicro === 9)) ||
    ((stage === 3 || stage === 5) && isCurRight)
      ? 'success'
      : (stage === 1 && warmPick3 !== null && warmPick3 !== 6) ||
          ((stage === 3 || stage === 5) && isCurChecked && !isCurRight)
        ? 'warning'
        : 'info';

  const dockFeedback =
    stage === 0
      ? tr('Learn mental math tricks with 9-Friends and ₹10 / ₹100 notes.', '9-दोस्त और ₹10 / ₹100 के नोट की मानसिक गणित ट्रिक सीखें।', '9-મિત્રો અને ₹10 / ₹100 ની નોટની ઝડપી ગણિત ટ્રિક શીખો.')
      : stage === 1
        ? warmPick3 === 6
          ? tr('Yes! 3 + 6 = 9!', 'सही! 3 + 6 = 9!', 'સાચું! 3 + 6 = 9!')
          : tr('Learn the 5 pairs that make 9!', '9 बनाने वाली 5 जोड़ियाँ याद करें!', '9 બનાવતી 5 જોડીઓ યાદ કરો!')
        : stage === 2
          ? tr('Make 99 first using 9-Friends, then add 1 more!', 'पहले 9-दोस्त से 99 बनाएँ, फिर +1 जोड़ें!', 'પહેલાં 9-મિત્રોથી 99 બનાવો, પછી +1 ઉમેરો!')
          : stage === 3
            ? isCurRight
              ? tr(`Correct! ${PIKU_TASKS[pikuIdx].a.toLocaleString()} + ${curExpected.toLocaleString()} = ${PIKU_TASKS[pikuIdx].target.toLocaleString()}`, `सही उत्तर = ${curExpected.toLocaleString()}!`, `સાચો જવાબ = ${curExpected.toLocaleString()}!`)
              : tr('Use Step 1 (make 9s) and Step 2 (+1) or the zero-hide trick.', 'कदम 1 (9 बनाएँ) और कदम 2 (+1) का उपयोग करें।', 'પગલું 1 (9 બનાવો) અને પગલું 2 (+1) વાપરો.')
            : stage === 4
              ? namitaMicro < 3
                ? tr('Pay ₹10 note and take ₹1 change back!', '₹10 का नोट दें और ₹1 वापस लें!', '₹10 ની નોટ આપો અને ₹1 પાછો લો!')
                : namitaMicro === 3
                  ? tr('Same trick for 99: subtract 100, then add 1 back!', '99 के लिए भी वही ट्रिक: 100 घटाएँ, फिर 1 वापस जोड़ें!', '99 માટે પણ એ જ ટ્રિક: 100 બાદ કરી 1 ઉમેરો!')
                  : namitaMicro === 4
                    ? tr('Example 1 — Step 1: Flip 32 − ? = 9 to 32 − 9!', 'उदाहरण 1 — कदम 1: 32 − ? = 9 को 32 − 9 में बदलें!', 'ઉદાહરણ 1 — પગલું 1: 32 − ? = 9 ને 32 − 9 કરો!')
                    : namitaMicro === 5
                      ? tr('Example 1 — Step 2: Subtract 10 first → 32 − 10 = 22.', 'उदाहरण 1 — कदम 2: पहले 10 घटाएँ → 32 − 10 = 22।', 'ઉદાહરણ 1 — પગલું 2: પહેલાં 10 બાદ કરો → 32 − 10 = 22.')
                      : namitaMicro === 6
                        ? tr('Example 1 — Step 3: Add 1 back → 22 + 1 = 23! So 32 − 23 = 9 ✓', 'उदाहरण 1 — कदम 3: 1 वापस जोड़ें → 22 + 1 = 23! तो 32 − 23 = 9 ✓', 'ઉદાહરણ 1 — પગલું 3: 1 ઉમેરો → 22 + 1 = 23! એટલે 32 − 23 = 9 ✓')
                        : namitaMicro === 7
                          ? tr('Example 2 — Step 1: Flip 877 − ? = 99 to 877 − 99!', 'उदाहरण 2 — कदम 1: 877 − ? = 99 को 877 − 99 में बदलें!', 'ઉદાહરણ 2 — પગલું 1: 877 − ? = 99 ને 877 − 99 કરો!')
                          : namitaMicro === 8
                            ? tr('Example 2 — Step 2: Subtract 100 first → 877 − 100 = 777.', 'उदाहरण 2 — कदम 2: पहले 100 घटाएँ → 877 − 100 = 777।', 'ઉદાહરણ 2 — પગલું 2: પહેલાં 100 બાદ કરો → 877 − 100 = 777.')
                            : tr('Example 2 — Step 3: Add 1 back → 777 + 1 = 778! So 877 − 778 = 99 ✓', 'उदाहरण 2 — कदम 3: 1 वापस जोड़ें → 777 + 1 = 778! तो 877 − 778 = 99 ✓', 'ઉદાહરણ 2 — પગલું 3: 1 ઉમેરો → 777 + 1 = 778! એટલે 877 − 778 = 99 ✓')
              : isCurRight
                ? tr(`Correct! Answer = ${curExpected.toLocaleString()}.`, `सही उत्तर = ${curExpected.toLocaleString()}!`, `સાચો જવાબ = ${curExpected.toLocaleString()}!`)
                : NAMITA_TASKS[namitaIdx].isReverse
                  ? tr(`Flip the missing number: calculate ${NAMITA_TASKS[namitaIdx].startVal} − ${NAMITA_TASKS[namitaIdx].subNote === 10 ? 9 : 99}!`, `खाली संख्या निकालने ${NAMITA_TASKS[namitaIdx].startVal} − ${NAMITA_TASKS[namitaIdx].subNote === 10 ? 9 : 99} हल करें!`, `ખૂટતી સંખ્યા માટે ${NAMITA_TASKS[namitaIdx].startVal} − ${NAMITA_TASKS[namitaIdx].subNote === 10 ? 9 : 99} ગણો!`)
                  : tr('Subtract 10 (or 100), then add 1 back.', '10 (या 100) घटाएँ, फिर 1 वापस जोड़ें।', '10 (કે 100) બાદ કરો, પછી 1 ઉમેરો.');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={tr('Quick Sums and Differences', 'झटपट जोड़ और घटाव', 'ઝડપી સરવાળા અને બાદબાકી')}
        partLabel={partLabel}
        subtitle={tr('Book pp. 51–52', 'पृष्ठ 51–52', 'પાનું 51–52')}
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
          headline={tr('Quick Sums & Differences', 'झटपट जोड़ और घटाव की आसान ट्रिक!', 'ઝડપી સરવાળા અને બાદબાકીની સરળ ટ્રિક!')}
          body={tr(
            'Discover Sukanta & Piku’s 9-Friends trick to jump straight to 100, 1,000, or 10,000, and Namita’s ₹10 note trick to subtract 9 and 99 in your head!',
            'पीकू की 9-दोस्त ट्रिक से बिना हासिल के 100, 1,000 और 10,000 बनाना सीखें, और नमिता की ₹10 नोट ट्रिक से 9 व 99 मन में घटाएँ!',
            'પીકુની 9-મિત્ર ટ્રિકથી વદી વગર 100, 1,000 અને 10,000 બનાવો, અને નમિતાની ₹10 નોટ ટ્રિકથી 9 અને 99 મનમાં બાદ કરો!'
          )}
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr('Which two single digits add together to make 9?', 'कौन-से दो छोटे अंक मिलकर 9 बनते हैं?', 'કયા બે નાના અંક મળીને 9 બને છે?')}
          </QuestionHeader>

          <StepDots total={2} current={friendStep} onSelect={setFriendStep} />

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6">
            <div className="flex flex-wrap justify-center gap-4">
              {NINE_FRIENDS.map((f) => (
                <div key={f.a} className={`px-6 py-4 rounded-2xl flex flex-col items-center gap-1 border border-white/80 ${f.bg}`}>
                  <div className="text-3xl font-bold tabular-nums">{f.a} + {f.b}</div>
                  <span className="text-base font-semibold opacity-80">= 9</span>
                </div>
              ))}
            </div>

            {friendStep >= 1 && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="text-xl font-bold text-slate-800">
                  {tr('Quick Check: 3 + ? = 9', 'छोटा टेस्ट: 3 + ? = 9', 'નાની કસોટી: 3 + ? = 9')}
                </span>
                {[4, 5, 6, 7].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setWarmPick3(opt)}
                    className={`w-11 h-11 rounded-xl border-2 text-xl font-bold cursor-pointer transition-colors tabular-nums ${
                      warmPick3 === opt
                        ? opt === 6
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-rose-500 border-rose-500 text-white'
                        : 'bg-white border-slate-300 text-slate-800 hover:border-blue-400'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
                {warmPick3 === 6 && (
                  <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-semibold text-base tabular-nums">
                    3 + 6 = 9 ✓
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SLIDE 3: PIKU'S TRICK — EXACT BOOK DIAGRAM (Book pp. 51–52) */}
      {stage === 2 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {pikuMicro < 3
              ? tr(
                  'Book Q (p. 51–52): Solve 32 + ___ = 100. Piku shows a trick: first make 99 using 9-Friends, then add 1!',
                  'पुस्तक प्र. (पृ. 51–52): 32 + ___ = 100 हल करें। पीकू की ट्रिक: पहले 9-दोस्त से 99 बनाएँ, फिर +1 जोड़ें!',
                  'પુસ્તક પ્ર. (પા. 51–52): 32 + ___ = 100 ઉકેલો. પીકુની ટ્રિક: પહેલાં 9-મિત્રોથી 99 બનાવો, પછી +1 ઉમેરો!'
                )
              : tr(
                  'Book Q (p. 52): Will this method work if the units digit is 0? (180 + ___ = 1,000) What other method can you use?',
                  'पुस्तक प्र. (पृ. 52): यदि इकाई का अंक 0 हो (180 + ___ = 1,000), तो क्या यह तरीका काम करेगा?',
                  'પુસ્તક પ્ર. (પા. 52): જો એકમનો અંક 0 હોય (180 + ___ = 1,000), તો શું આ રીત કામ કરશે?'
                )}
          </QuestionHeader>

          <StepDots total={4} current={pikuMicro} onSelect={setPikuMicro} />

          <div className="flex-1 min-h-0 flex items-center justify-center px-4">
            {pikuMicro < 3 ? (
              <div className="w-full max-w-4xl grid grid-cols-[1.3fr_1fr] gap-6 items-center">
                {/* Exact NCERT Book p. 52 Vertical Two-Step Diagram */}
                <div className="bg-white/95 border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col items-center gap-4 tabular-nums">
                  <div className="text-sm font-bold text-slate-600">
                    {tr('Piku’s 2-Step Picture (from Book p. 52)', 'पीकू का 2-कदम चित्र (पुस्तक पृ. 52)', 'પીકુની 2-પગલાંની રીત (પુસ્તક પા. 52)')}
                  </div>

                  <div className="flex items-center justify-center gap-5">
                    {/* Left Column: Make 99 */}
                    <div className="bg-sky-50/70 border border-sky-200 rounded-2xl px-6 py-4 flex flex-col items-end">
                      <div className="text-xs font-semibold text-sky-800 self-center mb-2">
                        {tr('Step 1: Make 99', 'कदम 1: 99 बनाएँ', 'પગલું 1: 99 બનાવો')}
                      </div>
                      <div className="flex items-center gap-2 text-3xl font-bold text-slate-900 tracking-wider">
                        <span className="w-9 text-center text-sky-800">3</span>
                        <span className="w-9 text-center text-violet-800">2</span>
                      </div>
                      <div className="flex items-center gap-2 text-3xl font-bold mt-1.5">
                        <span className="text-slate-500 text-2xl mr-0.5">+</span>
                        <span
                          className={`w-9 h-11 rounded-xl border-2 flex items-center justify-center transition-colors ${
                            pikuMicro >= 1
                              ? 'bg-sky-100 border-sky-400 text-sky-900'
                              : 'bg-white border-dashed border-slate-300 text-slate-300'
                          }`}
                        >
                          {pikuMicro >= 1 ? '6' : '?'}
                        </span>
                        <span
                          className={`w-9 h-11 rounded-xl border-2 flex items-center justify-center transition-colors ${
                            pikuMicro >= 1
                              ? 'bg-violet-100 border-violet-400 text-violet-900'
                              : 'bg-white border-dashed border-slate-300 text-slate-300'
                          }`}
                        >
                          {pikuMicro >= 1 ? '7' : '?'}
                        </span>
                      </div>
                      <div className="w-full h-0.5 bg-slate-800 my-2" />
                      <div className="flex items-center gap-2 text-3xl font-bold text-emerald-700">
                        <span className="w-9 text-center">9</span>
                        <span className="w-9 text-center">9</span>
                      </div>
                    </div>

                    {/* +1 Bridge Arrow */}
                    <div className="flex flex-col items-center gap-1">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-bold border transition-colors ${
                          pikuMicro >= 2
                            ? 'bg-amber-100 border-amber-400 text-amber-950'
                            : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        + 1
                      </span>
                      <ArrowRight
                        size={26}
                        className={pikuMicro >= 2 ? 'text-amber-600' : 'text-slate-300'}
                      />
                    </div>

                    {/* Right Column: Make 100 */}
                    <div
                      className={`rounded-2xl px-6 py-4 flex flex-col items-end border transition-colors ${
                        pikuMicro >= 2
                          ? 'bg-emerald-50/80 border-emerald-300'
                          : 'bg-slate-50 border-slate-200 opacity-55'
                      }`}
                    >
                      <div className="text-xs font-semibold text-emerald-800 self-center mb-2">
                        {tr('Step 2: Add +1', 'कदम 2: +1 जोड़ें', 'પગલું 2: +1 ઉમેરો')}
                      </div>
                      <div className="flex items-center gap-2 text-3xl font-bold text-slate-900">
                        <span className="w-9 text-center">3</span>
                        <span className="w-9 text-center">2</span>
                      </div>
                      <div className="flex items-center gap-2 text-3xl font-bold mt-1.5">
                        <span className="text-slate-500 text-2xl mr-0.5">+</span>
                        <span
                          className={`w-20 h-11 rounded-xl border-2 flex items-center justify-center ${
                            pikuMicro >= 2
                              ? 'bg-emerald-600 border-emerald-700 text-white'
                              : 'bg-white border-dashed border-slate-300 text-slate-300'
                          }`}
                        >
                          {pikuMicro >= 2 ? '6 8' : '? ?'}
                        </span>
                      </div>
                      <div className="w-full h-0.5 bg-slate-800 my-2" />
                      <div className="text-3xl font-bold text-blue-700 tracking-wider pr-1">
                        1 0 0
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Card: Clear Explanation per Step */}
                <div className="flex flex-col gap-3.5 tabular-nums">
                  <div className="bg-white/95 border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3">
                    <div className="text-base font-bold text-slate-900">
                      {tr('Why does this work?', 'यह ट्रिक कैसे काम करती है?', 'આ ટ્રિક કેવી રીતે કામ કરે છે?')}
                    </div>

                    <div
                      className={`p-3 rounded-2xl border text-base font-semibold transition-colors ${
                        pikuMicro >= 1
                          ? 'bg-sky-50 border-sky-200 text-sky-950'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    >
                      <div>1. {tr('Use 9-Friends for each digit:', 'हर अंक का 9-दोस्त खोजें:', 'દરેક અંકનો 9-મિત્ર શોધો:')}</div>
                      <div className="text-lg font-bold mt-1">
                        3 + <span className="text-sky-700">6</span> = 9 &nbsp;|&nbsp; 2 +{' '}
                        <span className="text-violet-700">7</span> = 9 → <span className="underline">67</span>
                      </div>
                    </div>

                    <div
                      className={`p-3 rounded-2xl border text-base font-semibold transition-colors ${
                        pikuMicro >= 2
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    >
                      <div>2. {tr('99 + 1 = 100, so add +1 to 67:', '99 से 100 जाने के लिए 67 में +1 जोड़ें:', '99 થી 100 માટે 67 માં +1 ઉમેરો:')}</div>
                      <div className="text-xl font-bold text-emerald-800 mt-1">
                        67 + 1 = 68 → 32 + 68 = 100 ✓
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Step 3: Exact Book p. 52 "Units Digit 0" Comparison */
              <div className="w-full max-w-4xl grid grid-cols-2 gap-6 items-stretch tabular-nums">
                <div className="bg-white/95 border border-emerald-200 rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4">
                  <div className="text-lg font-bold text-emerald-900">
                    {tr('Yes! Piku’s 9-Friends method STILL works:', 'हाँ! पीकू का तरीका यहाँ भी काम करता है:', 'હા! પીકુની રીત અહીં પણ કામ કરે છે:')}
                  </div>
                  <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-4 space-y-2 text-2xl font-bold text-slate-900">
                    <div>180 + <span className="text-emerald-700">819</span> = 999</div>
                    <div className="text-base font-semibold text-slate-600">
                      (1+8=9, 8+1=9, 0+9=9)
                    </div>
                    <div className="pt-1 text-emerald-800">
                      819 + 1 = <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white">820</span>
                    </div>
                  </div>
                  <div className="text-base font-semibold text-slate-700">
                    180 + 820 = 1,000 ✓
                  </div>
                </div>

                <div className="bg-white/95 border border-sky-200 rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4">
                  <div className="text-lg font-bold text-sky-900">
                    {tr('Even Faster Shortcut (Hide the 0!):', 'और तेज़ तरीका (0 को छुपाएँ!):', 'વધુ ઝડપી રીત (0 સંતાડો!):')}
                  </div>
                  <div className="bg-sky-50/70 border border-sky-100 rounded-2xl p-4 space-y-2 text-xl font-bold text-slate-900">
                    <div>
                      18<span className="text-slate-400">[0]</span> → {tr('Make 100 from 18:', '18 से 100 बनाएँ:', '18 થી 100 બનાવો:')}
                    </div>
                    <div className="text-2xl text-blue-700">18 + 82 = 100</div>
                    <div>
                      {tr('Put 0 back:', 'अब 0 वापस लगाएँ:', 'હવે 0 પાછો મૂકો:')} →{' '}
                      <span className="px-2.5 py-0.5 rounded-lg bg-blue-600 text-white text-2xl">820</span>
                    </div>
                  </div>
                  <div className="text-base font-semibold text-slate-700">
                    {tr('Both ways give the exact same answer: 820!', 'दोनों तरीकों से वही उत्तर मिलता है: 820!', 'બંને રીતે સરખો જવાબ મળે છે: 820!')}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {PIKU_TASKS[pikuIdx].id === 'p1'
                ? tr('Book Q (p. 52): Try Piku’s method for 59 + ___ = 100:', 'पुस्तक प्र. (पृ. 52): 59 + ___ = 100 के लिए पीकू का तरीका आज़माएँ:', 'પુસ્તક પ્ર. (પા. 52): 59 + ___ = 100 માટે પીકુની રીત અજમાવો:')
                : PIKU_TASKS[pikuIdx].endsZero
                  ? tr('Book Q (p. 52): Units digit is 0 — find the missing number to make 1,000:', 'पुस्तक प्र. (पृ. 52): इकाई का अंक 0 है — 1,000 बनाने खाली संख्या भरें:', 'પુસ્તક પ્ર. (પા. 52): એકમનો અંક 0 છે — 1,000 બનાવવા ખૂટતી સંખ્યા શોધો:')
                  : tr('Book Q (p. 52): Now use Piku’s method to fill in the blanks:', 'पुस्तक प्र. (पृ. 52): अब पीकू के तरीके से खाली स्थान भरें:', 'પુસ્તક પ્ર. (પા. 52): હવે પીકુની રીતથી ખાલી જગ્યા પૂરો:')}
            </QuestionHeader>
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {PIKU_TASKS.map((t, idx) => {
                const arr = digitsMap[t.id] ?? [];
                const solved = checkedMap[t.id] && arr.length > 0 && Number(arr.join('')) === t.ans;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPikuIdx(idx)}
                    className={`px-3 py-1 rounded-full text-sm font-semibold border cursor-pointer inline-flex items-center gap-1 transition-colors ${
                      idx === pikuIdx
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : solved
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {t.tag} {solved && <Check size={13} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <div className="flex-1 max-w-xl flex flex-col items-start gap-3.5">
              <div className="flex items-center gap-3 text-4xl font-bold tabular-nums">
                <span className="text-slate-900">{PIKU_TASKS[pikuIdx].a.toLocaleString()}</span>
                <span className="text-slate-500">+</span>

                <div
                  ref={ansBoxRef}
                  style={{ touchAction: 'none' }}
                  className={`min-w-[144px] h-14 px-3 rounded-2xl border-2 flex items-center justify-center gap-1 transition-colors ${
                    dragDigit?.hover
                      ? 'bg-blue-100 border-blue-600 ring-2 ring-blue-200'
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
                        className="w-8 h-9 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 text-xl font-bold text-slate-900 flex items-center justify-center cursor-grab active:cursor-grabbing"
                      >
                        {d}
                      </button>
                    ))
                  )}
                  {isCurChecked && curDigits.length > 0 && (isCurRight ? <Check size={17} className="ml-1 shrink-0" /> : <X size={17} className="ml-1 shrink-0" />)}
                </div>

                <span className="text-slate-500">=</span>
                <span className="text-blue-700">{PIKU_TASKS[pikuIdx].target.toLocaleString()}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {showHint && (
                  <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-950 text-sm font-semibold tabular-nums">
                    {PIKU_TASKS[pikuIdx].endsZero
                      ? tr(`Hide 0 → Make 100 with ${PIKU_TASKS[pikuIdx].a / 10} → Put 0 back`, `0 छुपाकर ${PIKU_TASKS[pikuIdx].a / 10} से 100 बनाएँ → 0 लगाएँ`, `0 સંતાડી ${PIKU_TASKS[pikuIdx].a / 10} થી 100 બનાવો`)
                      : tr(`Step 1 (9-Friends): ${PIKU_TASKS[pikuIdx].ninesCompl} → Step 2: +1`, `कदम 1: ${PIKU_TASKS[pikuIdx].ninesCompl} → कदम 2: +1`, `પગલું 1: ${PIKU_TASKS[pikuIdx].ninesCompl} → પગલું 2: +1`)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setShowHintMap((p) => ({ ...p, [curId]: !showHint }))}
                  className="px-3.5 py-1 rounded-full text-sm font-semibold border bg-white hover:bg-slate-50 border-slate-300 text-slate-700 cursor-pointer"
                >
                  {showHint ? tr('Hide Hint', 'मदद छिपाएँ', 'મદદ છુપાવો') : tr('Show Steps', 'कदम दिखाएँ', 'પગલાં બતાવો')}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
                <span>{tr('9-Friends:', '9-दोस्त:', '9-મિત્રો:')}</span>
                {NINE_FRIENDS.map((f) => (
                  <span key={f.a} className={`px-2.5 py-0.5 rounded-full ${f.bg}`}>{f.a}↔{f.b}</span>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                    style={{ touchAction: 'none' }}
                    className="w-10 h-10 rounded-xl bg-white border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50 text-lg font-bold text-blue-900 cursor-grab active:cursor-grabbing tabular-nums"
                  >
                    {d}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5">
                {(curDigits.length > 0 || isCurChecked) && (
                  <button
                    type="button"
                    onClick={() => resetCurrentTask(curId)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-rose-50 border border-slate-300 text-slate-700 text-base font-semibold cursor-pointer"
                  >
                    <RotateCcw size={15} /> {tr('Clear', 'साफ़ करें', 'સાફ કરો')}
                  </button>
                )}
              </div>
            </div>

            <CartoonCalculator />
          </div>
        </div>
      )}

      {/* SLIDE 5: NAMITA'S TRICK — NUMBER LINE + MONEY NOTE VISUAL (Book p. 52) */}
      {stage === 4 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {namitaMicro < 3
              ? tr(
                  'Book Q (p. 52): Namita wants to subtract 9 quickly (67 − 9 = ___). Pay a ₹10 note and get ₹1 back!',
                  'पुस्तक प्र. (पृ. 52): नमिता झटपट 9 घटाना चाहती है (67 − 9 = ___)। ₹10 का नोट दें और ₹1 वापस लें!',
                  'પુસ્તક પ્ર. (પા. 52): નમિતા ઝડપથી 9 બાદ કરવા માંગે છે (67 − 9 = ___). ₹10 ની નોટ આપી ₹1 પાછો લો!'
                )
              : namitaMicro === 3
                ? tr(
                    'Book Q (p. 52): How does Namita subtract 99 quickly? Subtract 100 first, then add 1 back! (187 − 99 = ___)',
                    'पुस्तक प्र. (पृ. 52): नमिता 99 झटपट कैसे घटाती है? पहले 100 घटाएँ, फिर 1 वापस जोड़ें! (187 − 99 = ___)',
                    'પુસ્તક પ્ર. (પા. 52): નમિતા 99 ઝડપથી કેવી રીતે બાદ કરે છે? પહેલાં 100 બાદ કરી 1 ઉમેરો! (187 − 99 = ___)'
                  )
                : namitaMicro <= 6
                  ? tr(
                      'Example 1 (Book p. 52): How do we find the missing number in 32 − ___ = 9? Let’s solve it step by step!',
                      'उदाहरण 1 (पृ. 52): 32 − ___ = 9 में खाली संख्या कैसे निकालें? आइए कदम-दर-कदम समझें!',
                      'ઉદાહરણ 1 (પા. 52): 32 − ___ = 9 માં ખૂટતી સંખ્યા કેવી રીતે શોધવી? ચાલો પગલે-પગલે સમજીએ!'
                    )
                  : tr(
                      'Example 2 (Book p. 52): Now let’s find the missing number in 877 − ___ = 99 step by step!',
                      'उदाहरण 2 (पृ. 52): अब आइए 877 − ___ = 99 में खाली संख्या कदम-दर-कदम निकालें!',
                      'ઉદાહરણ 2 (પા. 52): હવે ચાલો 877 − ___ = 99 માં ખૂટતી સંખ્યા પગલે-પગલે શોધીએ!'
                    )}
          </QuestionHeader>

          <StepDots total={10} current={namitaMicro} onSelect={setNamitaMicro} />

          <div className="flex-1 min-h-0 flex items-center justify-center px-4">
            {namitaMicro < 3 ? (
              <div className="w-full max-w-4xl grid grid-cols-[1.35fr_1fr] gap-6 items-center">
                {/* Visual Number Line Jump Diagram */}
                <div className="bg-white/95 border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col items-center gap-3 tabular-nums">
                  <div className="text-base font-bold text-slate-800">
                    {tr('67 − 9 is the same as jumping −10, then +1!', '67 − 9 का मतलब: पहले −10 कूदें, फिर +1 आगे आएँ!', '67 − 9 એટલે: પહેલાં −10 કૂદો, પછી +1 આગળ આવો!')}
                  </div>

                  <svg viewBox="0 0 520 155" className="w-full h-[155px]">
                    {/* Main number line */}
                    <line x1="24" y1="108" x2="496" y2="108" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
                    {[55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67].map((num, i) => {
                      const x = 42 + i * 36.5;
                      const isStart = num === 67;
                      const isMid = num === 57 && namitaMicro >= 1;
                      const isEnd = num === 58 && namitaMicro >= 2;
                      return (
                        <g key={num}>
                          <line x1={x} y1="101" x2={x} y2="115" stroke="#64748B" strokeWidth="2" />
                          <circle
                            cx={x}
                            cy="108"
                            r={isStart || isMid || isEnd ? 7 : 3.5}
                            fill={isEnd ? '#059669' : isMid ? '#0284C7' : isStart ? '#1E293B' : '#CBD5E1'}
                          />
                          <text
                            x={x}
                            y="136"
                            textAnchor="middle"
                            fontSize={isStart || isMid || isEnd ? '15' : '12'}
                            fontWeight={isStart || isMid || isEnd ? '700' : '600'}
                            fill={isEnd ? '#047857' : isMid ? '#0369A1' : isStart ? '#0F172A' : '#64748B'}
                          >
                            {num}
                          </text>
                        </g>
                      );
                    })}

                    {/* Big -10 arc from 67 (x=480) to 57 (x=115) */}
                    {namitaMicro >= 1 && (
                      <g>
                        <path
                          d="M 480,98 Q 297,14 115,96"
                          fill="none"
                          stroke="#E11D48"
                          strokeWidth="3"
                          strokeDasharray="6 4"
                        />
                        <polygon points="115,96 125,88 127,98" fill="#E11D48" />
                        <rect x="255" y="24" width="84" height="24" rx="12" fill="#FFE4E6" stroke="#FB7185" />
                        <text x="297" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9F1239">
                          − 10
                        </text>
                      </g>
                    )}

                    {/* +1 hop from 57 (x=115) to 58 (x=151.5) */}
                    {namitaMicro >= 2 && (
                      <g>
                        <path d="M 115,98 Q 133,66 151,98" fill="none" stroke="#D97706" strokeWidth="3" />
                        <polygon points="151,98 143,89 152,87" fill="#D97706" />
                        <rect x="111" y="54" width="44" height="22" rx="11" fill="#FEF3C7" stroke="#F59E0B" />
                        <text x="133" y="69" textAnchor="middle" fontSize="12" fontWeight="700" fill="#92400E">
                          + 1
                        </text>
                      </g>
                    )}
                  </svg>

                  <div className="text-xl font-bold text-slate-900">
                    {namitaMicro === 0
                      ? '67 − 9 = ?'
                      : namitaMicro === 1
                        ? '67 − 10 = 57'
                        : '67 − 9 = 57 + 1 = 58 ✓'}
                  </div>
                </div>

                {/* Right Cash Note Story Card */}
                <div className="bg-white/95 border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col gap-3 tabular-nums">
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-100 text-slate-900 font-bold text-lg">
                    <span>{tr('You have:', 'आपके पास:', 'તમારી પાસે:')}</span>
                    <span className="text-2xl">₹67</span>
                  </div>

                  <div
                    className={`flex items-center justify-between p-3 rounded-2xl border font-semibold transition-colors ${
                      namitaMicro >= 1
                        ? 'bg-rose-50 border-rose-200 text-rose-950'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-base">
                      <Banknote size={18} /> {tr('Step 1: Pay ₹10 note', 'कदम 1: ₹10 नोट दें', 'પગલું 1: ₹10 નોટ આપો')}
                    </span>
                    <span className="text-xl font-bold">
                      {namitaMicro >= 1 ? '→ ₹57' : '—'}
                    </span>
                  </div>

                  <div
                    className={`flex items-center justify-between p-3 rounded-2xl border font-semibold transition-colors ${
                      namitaMicro >= 2
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-base">
                      <Coins size={18} /> {tr('Step 2: Get +₹1 back', 'कदम 2: ₹1 वापस लें', 'પગલું 2: ₹1 પાછો લો')}
                    </span>
                    <span className="text-2xl font-bold text-emerald-700">
                      {namitaMicro >= 2 ? '→ ₹58 ✓' : '—'}
                    </span>
                  </div>
                </div>
              </div>
            ) : namitaMicro === 3 ? (
              /* Step 3: Subtracting 99 = -100 + 1 */
              <div className="w-full max-w-4xl grid grid-cols-2 gap-6 items-stretch tabular-nums">
                <div className="bg-white/95 border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4">
                  <div className="text-lg font-bold text-slate-900">
                    {tr('Subtract 9 (Use 10):', '9 घटाना (10 का उपयोग):', '9 બાદ કરવા (10 વાપરો):')}
                  </div>
                  <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex items-center justify-between text-2xl font-bold">
                    <span>67</span>
                    <span className="text-sm px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">−10</span>
                    <span className="text-sky-800">57</span>
                    <span className="text-sm px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">+1</span>
                    <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white">58</span>
                  </div>
                  <div className="text-base font-semibold text-slate-600">
                    67 − 9 = 58
                  </div>
                </div>

                <div className="bg-white/95 border border-blue-200 rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4">
                  <div className="text-lg font-bold text-blue-950">
                    {tr('Subtract 99 (Use 100!):', '99 घटाना (100 का उपयोग!):', '99 બાદ કરવા (100 વાપરો!):')}
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center justify-between text-2xl font-bold">
                    <span>187</span>
                    <span className="text-sm px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">−100</span>
                    <span className="text-blue-800">87</span>
                    <span className="text-sm px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">+1</span>
                    <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white">88</span>
                  </div>
                  <div className="text-base font-semibold text-blue-900">
                    187 − 99 = 88
                  </div>
                </div>
              </div>
            ) : (
              /* Steps 4..9: One-by-one step-by-step reverse subtraction (32 - ? = 9 then 877 - ? = 99) */
              (() => {
                const isFirst = namitaMicro <= 6;
                const localStep = isFirst ? namitaMicro - 4 : namitaMicro - 7; // 0 = flip, 1 = -10/-100, 2 = +1 & verify
                const ex = isFirst
                  ? {
                      badge: tr('Example 1', 'उदाहरण 1', 'ઉદાહરણ 1'),
                      total: 32,
                      remain: 9,
                      note: 10,
                      stepVal: 22,
                      ans: 23,
                      accentText: 'text-sky-700',
                    }
                  : {
                      badge: tr('Example 2', 'उदाहरण 2', 'ઉદાહરણ 2'),
                      total: 877,
                      remain: 99,
                      note: 100,
                      stepVal: 777,
                      ans: 778,
                      accentText: 'text-violet-700',
                    };

                return (
                  <motion.div
                    key={isFirst ? 'rev-ex-1' : 'rev-ex-2'}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-5xl grid grid-cols-[1fr_1.35fr] gap-8 items-center tabular-nums"
                  >
                    {/* Left: Clean Large Equation (No Boxes) */}
                    <div className="flex flex-col items-center justify-center gap-5 px-2">
                      <span className={`text-xl font-bold ${ex.accentText}`}>
                        {ex.badge}
                      </span>

                      <div className="flex items-center justify-center gap-3 text-5xl lg:text-6xl font-bold text-slate-900">
                        <span>{ex.total}</span>
                        <span className="text-slate-500">−</span>
                        <span
                          className={`min-w-[96px] h-16 px-4 rounded-2xl border-2 flex items-center justify-center transition-colors ${
                            localStep >= 2
                              ? 'bg-emerald-600 border-emerald-700 text-white'
                              : 'bg-blue-50 border-dashed border-blue-400 text-blue-600'
                          }`}
                        >
                          {localStep >= 2 ? ex.ans : '?'}
                        </span>
                        <span className="text-slate-500">=</span>
                        <span className="text-amber-700">{ex.remain}</span>
                      </div>

                      {localStep >= 2 && (
                        <div className="text-2xl font-bold text-emerald-700">
                          {ex.total} − {ex.ans} = {ex.remain} ✓
                        </div>
                      )}
                    </div>

                    {/* Right: Clean Step-by-Step Rows (Single Panel, Divider Lines Only) */}
                    <div className="bg-white/95 border border-slate-200 rounded-3xl px-7 py-3 shadow-xs divide-y divide-slate-200">
                      {/* Step 1: Flip */}
                      <div className="flex items-center justify-between py-5 gap-4">
                        <span className="text-xl font-semibold text-sky-900">
                          {tr('Step 1: Flip', 'कदम 1: पलटें', 'પગલું 1: ઉલટાવો')}
                        </span>
                        <span className="text-3xl font-bold text-sky-700 shrink-0">
                          {ex.total} − {ex.remain}
                        </span>
                      </div>

                      {/* Step 2: Subtract 10 or 100 */}
                      <div
                        className={`flex items-center justify-between py-5 gap-4 transition-colors ${
                          localStep >= 1 ? 'text-rose-900' : 'text-slate-300'
                        }`}
                      >
                        <span className="text-xl font-semibold">
                          {tr(`Step 2: Subtract ${ex.note}`, `कदम 2: ${ex.note} घटाएँ`, `પગલું 2: ${ex.note} બાદ કરો`)}
                        </span>
                        <span className="text-3xl font-bold shrink-0">
                          {localStep >= 1 ? `${ex.total} − ${ex.note} = ${ex.stepVal}` : '—'}
                        </span>
                      </div>

                      {/* Step 3: Add +1 back */}
                      <div
                        className={`flex items-center justify-between py-5 gap-4 transition-colors ${
                          localStep >= 2 ? 'text-emerald-900' : 'text-slate-300'
                        }`}
                      >
                        <span className="text-xl font-semibold">
                          {tr('Step 3: Add 1 back', 'कदम 3: 1 वापस जोड़ें', 'પગલું 3: 1 પાછો ઉમેરો')}
                        </span>
                        <span className={`text-3xl font-bold shrink-0 ${localStep >= 2 ? 'text-emerald-700' : ''}`}>
                          {localStep >= 2 ? `${ex.stepVal} + 1 = ${ex.ans}` : '—'}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })()
            )}
          </div>
        </div>
      )}

      {stage === 5 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {NAMITA_TASKS[namitaIdx].isReverse
                ? tr(
                    `Book Q (p. 52): Find a way to get 9 or 99 as the answer: ${NAMITA_TASKS[namitaIdx].exprLeft} ? ${NAMITA_TASKS[namitaIdx].exprRight}`,
                    `पुस्तक प्र. (पृ. 52): उत्तर 9 या 99 लाएँ: ${NAMITA_TASKS[namitaIdx].exprLeft} ? ${NAMITA_TASKS[namitaIdx].exprRight}`,
                    `પુસ્તક પ્ર. (પા. 52): જવાબ 9 કે 99 લાવો: ${NAMITA_TASKS[namitaIdx].exprLeft} ? ${NAMITA_TASKS[namitaIdx].exprRight}`
                  )
                : tr(
                    `Book Q (p. 52): Quickly subtract 9 or 99: ${NAMITA_TASKS[namitaIdx].exprLeft} ?`,
                    `पुस्तक प्र. (पृ. 52): झटपट 9 या 99 घटाएँ: ${NAMITA_TASKS[namitaIdx].exprLeft} ?`,
                    `પુસ્તક પ્ર. (પા. 52): ઝડપથી 9 કે 99 બાદ કરો: ${NAMITA_TASKS[namitaIdx].exprLeft} ?`
                  )}
            </QuestionHeader>
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {NAMITA_TASKS.map((t, idx) => {
                const arr = digitsMap[t.id] ?? [];
                const solved = checkedMap[t.id] && arr.length > 0 && Number(arr.join('')) === t.ans;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setNamitaIdx(idx)}
                    className={`px-3 py-1 rounded-full text-sm font-semibold border cursor-pointer inline-flex items-center gap-1 transition-colors ${
                      idx === namitaIdx
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : solved
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {t.tag} {solved && <Check size={13} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <div className="flex-1 max-w-xl flex flex-col items-start gap-4">
              <div className="flex items-center gap-3 text-4xl font-bold tabular-nums">
                <span className="text-slate-900">{NAMITA_TASKS[namitaIdx].exprLeft}</span>

                <div
                  ref={ansBoxRef}
                  style={{ touchAction: 'none' }}
                  className={`min-w-[144px] h-14 px-3 rounded-2xl border-2 flex items-center justify-center gap-1 transition-colors ${
                    dragDigit?.hover
                      ? 'bg-blue-100 border-blue-600 ring-2 ring-blue-200'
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
                        className="w-8 h-9 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 text-xl font-bold text-slate-900 flex items-center justify-center cursor-grab active:cursor-grabbing"
                      >
                        {d}
                      </button>
                    ))
                  )}
                  {isCurChecked && curDigits.length > 0 && (isCurRight ? <Check size={17} className="ml-1 shrink-0" /> : <X size={17} className="ml-1 shrink-0" />)}
                </div>

                {NAMITA_TASKS[namitaIdx].exprRight && (
                  <span className="text-blue-700">{NAMITA_TASKS[namitaIdx].exprRight}</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {showHint && (
                  <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-950 text-sm font-semibold tabular-nums">
                    {NAMITA_TASKS[namitaIdx].isReverse
                      ? tr(
                          `Flip! ${NAMITA_TASKS[namitaIdx].startVal} − ${NAMITA_TASKS[namitaIdx].subNote === 10 ? 9 : 99} → −₹${NAMITA_TASKS[namitaIdx].subNote} (${NAMITA_TASKS[namitaIdx].noteStepVal}), +₹1 back`,
                          `पलटो! −₹${NAMITA_TASKS[namitaIdx].subNote} (${NAMITA_TASKS[namitaIdx].noteStepVal}), +₹1 वापस`,
                          `ઉલટાવો! −₹${NAMITA_TASKS[namitaIdx].subNote} (${NAMITA_TASKS[namitaIdx].noteStepVal}), +₹1 પાછો`
                        )
                      : tr(
                          `Step 1: −₹${NAMITA_TASKS[namitaIdx].subNote} → ${NAMITA_TASKS[namitaIdx].noteStepVal} | Step 2: +₹1 back`,
                          `कदम 1: −₹${NAMITA_TASKS[namitaIdx].subNote} → ${NAMITA_TASKS[namitaIdx].noteStepVal} | कदम 2: +₹1 वापस`,
                          `પગલું 1: −₹${NAMITA_TASKS[namitaIdx].subNote} → ${NAMITA_TASKS[namitaIdx].noteStepVal} | પગલું 2: +₹1`
                        )}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setShowHintMap((p) => ({ ...p, [curId]: !showHint }))}
                  className="px-3.5 py-1 rounded-full text-sm font-semibold border bg-white hover:bg-slate-50 border-slate-300 text-slate-700 cursor-pointer"
                >
                  {showHint ? tr('Hide Steps', 'कदम छिपाएँ', 'પગલાં છુપાવો') : tr('Show Steps', 'कदम दिखाएँ', 'પગલાં બતાવો')}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                    style={{ touchAction: 'none' }}
                    className="w-10 h-10 rounded-xl bg-white border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50 text-lg font-bold text-blue-900 cursor-grab active:cursor-grabbing tabular-nums"
                  >
                    {d}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5">
                {(curDigits.length > 0 || isCurChecked) && (
                  <button
                    type="button"
                    onClick={() => resetCurrentTask(curId)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-rose-50 border border-slate-300 text-slate-700 text-base font-semibold cursor-pointer"
                  >
                    <RotateCcw size={15} /> {tr('Clear', 'साफ़ करें', 'સાફ કરો')}
                  </button>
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
