import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Banknote, Check, Coins, Delete, RotateCcw, Sparkles, X } from 'lucide-react';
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
  subNote: number; // 10 or 100
  noteStepVal: number; // startVal - subNote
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

// Stages (Baby Micro-Steps Built for Weak / Low-IQ Class 5 Students!):
// 0: Zezy Hook ("Let's Learn: Quick Sums & Differences!")
// 1: Micro-Step 1: Meet the "9-Friends"! (0+9, 1+8, 2+7, 3+6, 4+5) — Zero stress warmup
// 2: Micro-Step 2: Piku's 99 -> +1 & Zero-Hide Magic (1 step per tap: 32 -> 67 -> 68 & 180 -> 820)
// 3: Piku Practice (with 9-Friends Cheat Strip + Baby Step Guide + Reset + Check + Cartoon Calculator)
// 4: Micro-Step 3: ₹10 Note & ₹1 Coin Shopkeeper Story! (Why −9 = −10 then +1 change back!)
// 5: Namita Practice (with Shopkeeper 2-Step Helper + Reverse Flip Helper + Reset + Check + Cartoon Calculator)
const TOTAL_STEPS = 6;

export const Page10: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 1 warmup step (0 = reveal friends, 1 = test 3+?=9 & 2+?=9)
  const [friendStep, setFriendStep] = useState(0);
  const [warmPick3, setWarmPick3] = useState<number | null>(null);

  // Stage 2 Piku micro-steps (0..3)
  const [pikuMicro, setPikuMicro] = useState(0);

  // Stage 4 Namita ₹10 note micro-steps (0..3)
  const [namitaMicro, setNamitaMicro] = useState(0);

  // Interactive Practice State (Stage 3 = PIKU_TASKS, Stage 5 = NAMITA_TASKS)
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
  const suppressTapUntilRef = useRef<number>(0);
  const ansBoxRef = useRef<HTMLDivElement | null>(null);

  const curId =
    stage === 3 ? PIKU_TASKS[pikuIdx].id : stage === 5 ? NAMITA_TASKS[namitaIdx].id : '';
  const curExpected =
    stage === 3 ? PIKU_TASKS[pikuIdx].ans : stage === 5 ? NAMITA_TASKS[namitaIdx].ans : 0;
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
    stopTimer();
    if (stage === 0) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 1) {
      setMascot(
        warmPick3 === 6 ? 'dance' : 'happy',
        tr('Memorize the 5 best friends that make 9! Look: 3 and 6 make 9!', 'इन 5 जोड़ियों को दोस्ती समझ लो जो मिलकर 9 बनाती हैं! देखो: 3 और 6 मिलकर 9!', 'આ 5 ખાસ મિત્રોને યાદ રાખો જે મળીને 9 બનાવે છે! 3 અને 6 = 9!')
      );
    } else if (stage === 2) {
      setMascot(
        pikuMicro >= 2 ? 'dance' : 'curious',
        pikuMicro === 0
          ? tr('Wait! Reaching 100 is hard because of carrying — let’s reach 99 first!', 'सीधे 100 बनाना कठिन लगे तो पहले 99 बनाओ — बिल्कुल आसान!', 'સીધા 100 બનાવવા કરતાં પહેલાં 99 બનાવવું બહુ સરળ છે!')
          : pikuMicro === 1
            ? tr('Pick the 9-Friend of 3 (6) and 2 (7) → 32 + 67 = 99!', '3 का 9-दोस्त 6 और 2 का 7 → 32 + 67 = 99 बन गया!', '3 નો 9-મિત્ર 6 અને 2 નો 7 → 32 + 67 = 99 થઈ ગયું!')
            : pikuMicro === 2
              ? tr('We reached 99! Just give +1 to 67 → 68 makes 100!', '99 तो बन गया, 100 के लिए बस +1 जोड़ दो → 67 + 1 = 68!', '99 થઈ ગયા! 100 માટે બસ +1 ઉમેરો → 67 + 1 = 68!')
              : tr('Zero at the end? Hide the 0, finish the sum, then put 0 back!', 'अंत में 0 हो तो 0 छुपाकर जोड़ो और फिर 0 वापस लगा दो!', 'છેડે 0 હોય તો 0 સંતાડીને ગણો અને પછી 0 પાછો મૂકો!')
      );
    } else if (stage === 4) {
      setMascot(
        namitaMicro >= 2 ? 'dance' : 'happy',
        namitaMicro === 0
          ? tr('Imagine buying a ₹9 candy! Tap to pay with a ₹10 note!', 'सोचो तुम ₹9 की चॉकलेट खरीद रहे हो! ₹10 का नोट देने के लिए टैप करें!', 'વિચારો તમે ₹9 ની ચોકલેટ લો છો! ₹10 ની નોટ આપવા ટેપ કરો!')
          : namitaMicro === 1
            ? tr('You gave a ₹10 note → ₹67 becomes ₹57!', 'तुमने ₹10 का नोट दिया → ₹67 घटकर ₹57 बचा!', 'તમે ₹10 ની નોટ આપી → ₹67 માંથી ₹57 રહ્યા!')
            : tr('Shopkeeper gives ₹1 coin back (+1) → 57 + 1 = ₹58!', 'दुकानदार ₹1 का सिक्का वापस देता है (+1) → 57 + 1 = ₹58!', 'દુકાનદાર ₹1 નો સિક્કો પાછો આપે (+1) → 57 + 1 = ₹58!')
      );
    } else {
      if (isCurChecked) {
        setMascot(
          isCurRight ? 'dance' : 'thinking',
          isCurRight
            ? tr(`Awesome! You solved it fast: ${curExpected.toLocaleString()}!`, `शानदार! तुमने चुटकी में हल कर लिया = ${curExpected.toLocaleString()}!`, `અદ્ભુત! ચપટીમાં ઉકેલી નાખ્યું = ${curExpected.toLocaleString()}!`)
            : tr('Look at the step-by-step Helper pill or press Reset!', 'ऊपर दी आसान मदद देखें या Reset दबाकर फिर कोशिश करें!', 'ઉપરની સરળ મદદ જુઓ અથવા Reset દબાવો!')
        );
      } else {
        setMascot(
          'curious',
          stage === 3
            ? tr('Use the 9-Friends strip + Step 1 & Step 2 to find the number!', 'नीचे 9-दोस्त देखकर पहले 99 बनाएँ, फिर +1 जोड़ें!', 'નીચે 9-મિત્ર જોઈ પહેલાં 99 બનાવો, પછી +1 ઉમેરો!')
            : tr('Use the ₹10 / ₹100 Note trick step by step!', '₹10 / ₹100 के नोट वाली आसान ट्रिक से हल करें!', '₹10 / ₹100 ની નોટવાળી સરળ ટ્રિક વાપરો!')
        );
      }
    }
  }, [stage, warmPick3, pikuMicro, namitaMicro, isCurChecked, isCurRight, curExpected, tr, setMascot, setMascotVisible, stopTimer]);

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
    suppressTapUntilRef.current = Date.now() + 300;
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setDigitsMap((p) => ({ ...p, [taskId]: [] }));
  };

  const handlerRef = useRef({ curId, appendDigit, removeDigitAt });
  handlerRef.current = { curId, appendDigit, removeDigitAt };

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

    const isHitAns = (cx: number, cy: number) => {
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
        hover: isHitAns(e.clientX, e.clientY),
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
    stage === 3
      ? PIKU_TASKS[pikuIdx].endsZero
        ? tr('Zero at end? Hide 0, find friend to 100, put 0 back!', '0 को छुपाकर बाक़ी से 100 बनाओ, फिर 0 जोड़ो!', '0 સંતાડી 100 બનાવો, પછી 0 પાછો મૂકો!')
        : tr(`9-Friends make ${PIKU_TASKS[pikuIdx].ninesCompl}, then +1!`, `9 वाले दोस्त ${PIKU_TASKS[pikuIdx].ninesCompl}, फिर +1!`, `9 ના મિત્રો ${PIKU_TASKS[pikuIdx].ninesCompl}, પછી +1!`)
      : stage === 5
        ? tr(`Give ₹${NAMITA_TASKS[namitaIdx].subNote} note: ${NAMITA_TASKS[namitaIdx].startVal} − ${NAMITA_TASKS[namitaIdx].subNote} = ${NAMITA_TASKS[namitaIdx].noteStepVal}, +₹1 back!`, `₹${NAMITA_TASKS[namitaIdx].subNote} का नोट दो: ${NAMITA_TASKS[namitaIdx].noteStepVal}, +1 वापस!`, `₹${NAMITA_TASKS[namitaIdx].subNote} ની નોટ આપો: ${NAMITA_TASKS[namitaIdx].noteStepVal}, +1 પાછા!`)
        : '3+6=9, 2+7=9 → 67 + 1 = 68';

  const answerText =
    stage === 3
      ? `${PIKU_TASKS[pikuIdx].a.toLocaleString()} + ${PIKU_TASKS[pikuIdx].ans.toLocaleString()} = ${PIKU_TASKS[pikuIdx].target.toLocaleString()}`
      : stage === 5
        ? `${NAMITA_TASKS[namitaIdx].ans.toLocaleString()}`
        : '32 + 68 = 100 | 67 − 9 = 58';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-10');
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
      if (friendStep < 1) setFriendStep(1);
      else next();
      return;
    }
    if (stage === 2) {
      if (pikuMicro < 3) setPikuMicro((s) => s + 1);
      else next();
      return;
    }
    if (stage === 3) {
      if (pikuIdx < PIKU_TASKS.length - 1) setPikuIdx((i) => i + 1);
      else next();
      return;
    }
    if (stage === 4) {
      if (namitaMicro < 3) setNamitaMicro((s) => s + 1);
      else next();
      return;
    }
    if (stage === 5) {
      if (namitaIdx < NAMITA_TASKS.length - 1) setNamitaIdx((i) => i + 1);
      else next();
      return;
    }
    next();
  };

  const handleDoubleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 1 && friendStep > 0) {
      setFriendStep(0);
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
          key={`p10-s${stage}`}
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
            hideHelpers={stage === 0 || stage === 1}
          />

          {/* STAGE 0: Clean Zezy Mascot Hook */}
          {stage === 0 && (
            <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 pb-10">
              <div className="shrink-0">
                <Mascot3D mood="wave" width={285} height={300} />
              </div>
              <div className="max-w-2xl text-center md:text-left space-y-4">
                <span className="inline-block px-4 py-1.5 rounded-full bg-violet-100 text-violet-800 text-sm font-extrabold">
                  {tr('Let’s Learn', 'आओ सीखें', 'ચાલો શીખીએ')}
                </span>
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {tr('Quick Sums & Differences', 'झटपट जोड़ और घटाव की आसान ट्रिक!', 'ઝડપી સરવાળા અને બાદબાકીની સરળ ટ્રિક!')}
                </h1>
              </div>
            </div>
          )}

          {/* STAGE 1: Micro-Step 1 — Meet the 5 "9-Friends" Pairs (0+9, 1+8, 2+7, 3+6, 4+5)! */}
          {stage === 1 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-7 pb-8 text-center">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-block px-4 py-1 rounded-full bg-fuchsia-100 text-fuchsia-900 text-sm font-extrabold">
                  {tr('Step 1 · Meet the 9-Friends!', 'कदम 1 · 9 बनाने वाले दोस्त!', 'પગલું 1 · 9 બનાવતા ખાસ મિત્રો!')}
                </span>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
                  {tr('Which two single digits add together to make 9?', 'कौन-से दो छोटे अंक मिलकर 9 बनते हैं?', 'કયા બે નાના અંક મળીને 9 બને છે?')}
                </h2>
              </div>

              <div className="flex flex-wrap justify-center gap-3 sm:gap-5">
                {NINE_FRIENDS.map((f) => (
                  <div
                    key={f.a}
                    className={`px-6 py-4 rounded-3xl flex flex-col items-center gap-1 shadow-xs ${f.bg}`}
                  >
                    <div className="text-3xl sm:text-4xl font-black tabular-nums">
                      {f.a} + {f.b}
                    </div>
                    <span className="text-sm font-black opacity-75">= 9</span>
                  </div>
                ))}
              </div>

              {friendStep >= 1 && (
                <motion.div
                  data-no-tap="true"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-wrap items-center justify-center gap-3 pt-2"
                >
                  <span className="text-xl sm:text-2xl font-black text-slate-800">
                    {tr('Quick Check: Who is 3’s 9-Friend?  3 + ? = 9', 'छोटा टेस्ट: 3 का 9-दोस्त कौन?  3 + ? = 9', 'નાની કસોટી: 3 નો 9-મિત્ર કોણ?  3 + ? = 9')}
                  </span>
                  {[4, 5, 6, 7].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setWarmPick3(opt)}
                      className={`w-12 h-12 rounded-2xl border-2 text-2xl font-black cursor-pointer transition ${
                        warmPick3 === opt
                          ? opt === 6
                            ? 'bg-emerald-600 border-emerald-600 text-white scale-110'
                            : 'bg-rose-500 border-rose-500 text-white'
                          : 'bg-white border-slate-300 text-slate-800 hover:border-indigo-400'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                  {warmPick3 === 6 && (
                    <span className="px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 font-black text-base">
                      3 + 6 = 9 ✓
                    </span>
                  )}
                </motion.div>
              )}
            </div>
          )}

          {/* STAGE 2: Micro-Step 2 — Piku's 99 -> +1 Step-by-Step + Zero-Hide Trick */}
          {stage === 2 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-7 pb-8 text-center">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-block px-4 py-1 rounded-full bg-indigo-100 text-indigo-800 text-sm font-extrabold">
                  {pikuMicro < 3
                    ? tr('Step 2 · Easy Way to Make 100!', 'कदम 2 · 100 बनाने का सबसे आसान तरीका!', 'પગલું 2 · 100 બનાવવાની સૌથી સરળ રીત!')
                    : tr('Special Trick · Number Ending in 0!', 'खास ट्रिक · अंत में 0 हो तो!', 'ખાસ ટ્રિક · છેડે 0 હોય ત્યારે!')}
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
                  {pikuMicro === 0
                    ? tr('Goal: 32 + ? = 100 (No borrowing needed!)', 'लक्ष्य: 32 + ? = 100 (बिना उधार के!)', 'લક્ષ્ય: 32 + ? = 100 (દસકા વગર!)')
                    : pikuMicro === 1
                      ? tr('First make 99! Pick the 9-Friend of 3 and 2!', 'पहले 99 बनाओ! 3 का 9-दोस्त 6 और 2 का 7!', 'પહેલાં 99 બનાવો! 3 નો મિત્ર 6 અને 2 નો 7!')
                      : pikuMicro === 2
                        ? tr('We reached 99! Give +1 more → 67 + 1 = 68!', '99 बन गया! अब बस +1 जोड़ दो → 67 + 1 = 68!', '99 થઈ ગયા! હવે બસ +1 ઉમેરો → 67 + 1 = 68!')
                        : tr('For 180 + ? = 1,000 → Hide 0, solve 18 + 82 = 100, put 0 back → 820!', '180 + ? = 1,000 में 0 छुपाओ → 18 + 82 = 100 → 0 वापस लगाओ = 820!', '180 + ? = 1,000 માં 0 સંતાડો → 18 + 82 = 100 → 0 મૂકો = 820!')}
                </h2>
              </div>

              {pikuMicro < 3 ? (
                <div className="flex flex-col items-center gap-5">
                  {/* Giant Digit-by-Digit Matching Chips */}
                  <div className="flex items-center justify-center gap-6 sm:gap-10 text-4xl sm:text-5xl font-black tabular-nums">
                    <div className="flex flex-col items-center gap-2">
                      <span className="px-5 py-2 rounded-2xl bg-sky-100 text-sky-900">3</span>
                      {pikuMicro >= 1 && (
                        <>
                          <span className="text-lg text-slate-400">+</span>
                          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="px-5 py-2 rounded-2xl bg-rose-100 text-rose-800">
                            6
                          </motion.span>
                          <span className="text-xl text-emerald-700 font-black">= 9</span>
                        </>
                      )}
                    </div>

                    <div className="flex flex-col items-center gap-2">
                      <span className="px-5 py-2 rounded-2xl bg-sky-100 text-sky-900">2</span>
                      {pikuMicro >= 1 && (
                        <>
                          <span className="text-lg text-slate-400">+</span>
                          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="px-5 py-2 rounded-2xl bg-rose-100 text-rose-800">
                            7
                          </motion.span>
                          <span className="text-xl text-emerald-700 font-black">= 9</span>
                        </>
                      )}
                    </div>

                    {pikuMicro >= 2 && (
                      <motion.div
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex flex-col items-center gap-2 pl-4"
                      >
                        <span className="px-5 py-2 rounded-full bg-fuchsia-100 text-fuchsia-800 text-2xl font-black">
                          67 + 1 = 68!
                        </span>
                        <span className="px-6 py-2 rounded-2xl bg-emerald-600 text-white text-3xl font-black shadow-md">
                          32 + 68 = 100 ✓
                        </span>
                      </motion.div>
                    )}
                  </div>
                </div>
              ) : (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-wrap items-center justify-center gap-4 text-3xl sm:text-4xl font-black tabular-nums"
                >
                  <span className="px-5 py-3 rounded-2xl bg-sky-100 text-sky-900">
                    18<span className="text-slate-400">[0]</span>
                  </span>
                  <span>+</span>
                  <span className="px-5 py-3 rounded-2xl bg-amber-100 text-amber-950">18 + 82 = 100</span>
                  <span>→</span>
                  <span className="px-6 py-3 rounded-2xl bg-emerald-600 text-white shadow-md">820!</span>
                </motion.div>
              )}
            </div>
          )}

          {/* STAGE 3: Piku Micro-Guided Practice (59, 877, 666, 4103, 5555, 180, 760, 400) */}
          {stage === 3 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4 w-full">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1 rounded-full bg-fuchsia-100 text-fuchsia-900 text-sm font-extrabold">
                    {tr('Make 100 / 1,000 / 10,000', '100 / 1,000 / 10,000 बनाओ', '100 / 1,000 / 10,000 બનાવો')}
                  </span>

                  <div className="flex flex-wrap gap-1.5">
                    {PIKU_TASKS.map((t, idx) => {
                      const arr = digitsMap[t.id] ?? [];
                      const solved = checkedMap[t.id] && arr.length > 0 && Number(arr.join('')) === t.ans;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setPikuIdx(idx)}
                          className={`px-3 py-1 rounded-full text-xs font-extrabold border cursor-pointer inline-flex items-center gap-1 transition ${
                            idx === pikuIdx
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

                {/* Big Clean Equation + Drop Box */}
                <div className="flex flex-wrap items-center gap-3 text-3xl sm:text-5xl font-black tabular-nums py-1">
                  <span className="text-slate-900">{PIKU_TASKS[pikuIdx].a.toLocaleString()}</span>
                  <span className="text-slate-500">+</span>

                  <div
                    ref={ansBoxRef}
                    style={{ touchAction: 'none' }}
                    className={`min-w-[144px] h-15 px-3 rounded-2xl border-2 flex items-center justify-center gap-1 transition ${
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
                      <span className="text-2xl font-black">?</span>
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

                  <span className="text-slate-500">=</span>
                  <span className="text-indigo-700">{PIKU_TASKS[pikuIdx].target.toLocaleString()}</span>
                </div>

                {/* Micro-Step Baby Guide + Always-Handy 9-Friends Cheat Strip */}
                <div className="space-y-2 w-full">
                  <div className="flex flex-wrap items-center gap-2">
                    {showHint && (
                      <span className="px-4 py-1.5 rounded-full bg-amber-100 text-amber-950 text-xs sm:text-sm font-black tabular-nums">
                        {PIKU_TASKS[pikuIdx].endsZero
                          ? tr(
                              `Step 1: Hide 0 → Make 100 with ${PIKU_TASKS[pikuIdx].a / 10} | Step 2: Put 0 back!`,
                              `कदम 1: 0 छुपाकर ${PIKU_TASKS[pikuIdx].a / 10} से 100 बनाओ | कदम 2: 0 वापस लगाओ!`,
                              `પગલું 1: 0 સંતાડી ${PIKU_TASKS[pikuIdx].a / 10} થી 100 બનાવો | પગલું 2: 0 મૂકો!`
                            )
                          : tr(
                              `Step 1 (9-Friends): ${PIKU_TASKS[pikuIdx].ninesCompl}  →  Step 2 (+1): Add 1 to ${PIKU_TASKS[pikuIdx].ninesCompl}!`,
                              `कदम 1 (9-दोस्त): ${PIKU_TASKS[pikuIdx].ninesCompl}  →  कदम 2: ${PIKU_TASKS[pikuIdx].ninesCompl} + 1!`,
                              `પગલું 1 (9-મિત્ર): ${PIKU_TASKS[pikuIdx].ninesCompl}  →  પગલું 2: ${PIKU_TASKS[pikuIdx].ninesCompl} + 1!`
                            )}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowHintMap((p) => ({ ...p, [curId]: !showHint }))}
                      className="px-3 py-1 rounded-full text-xs font-extrabold border bg-slate-50 hover:bg-amber-50 border-slate-300 text-slate-600 cursor-pointer"
                    >
                      {showHint ? tr('Hide Hint', 'मदद छिपाएँ', 'મદદ છુપાવો') : tr('Show Steps', 'कदम दिखाएँ', 'પગલાં બતાવો')}
                    </button>
                  </div>

                  {/* Quick 9-Friends Reference Pill Strip */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black text-slate-500">
                    <span>{tr('9-Friends:', '9-दोस्त:', '9-મિત્રો:')}</span>
                    {NINE_FRIENDS.map((f) => (
                      <span key={f.a} className={`px-2 py-0.5 rounded-full ${f.bg}`}>
                        {f.a}↔{f.b}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 0..9 Tray */}
                <div className="flex flex-wrap justify-center lg:justify-start gap-2 pt-1">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                      style={{ touchAction: 'none' }}
                      className="w-11 h-11 rounded-2xl bg-slate-100 border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-lg font-black text-indigo-900 shadow-xs cursor-grab active:cursor-grabbing transition"
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {curDigits.length > 0 && !isCurRight && (
                    <button
                      type="button"
                      onClick={() => setCheckedMap((p) => ({ ...p, [curId]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {(curDigits.length > 0 || isCurChecked) && (
                    <button
                      type="button"
                      onClick={() => resetCurrentTask(curId)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {isCurRight && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base tabular-nums">
                        <Sparkles size={16} /> = {curExpected.toLocaleString()}!
                      </span>
                      <button
                        type="button"
                        onClick={() => (pikuIdx < PIKU_TASKS.length - 1 ? setPikuIdx((i) => i + 1) : next())}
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

          {/* STAGE 4: Micro-Step 3 — ₹10 Note & ₹1 Coin Back Shopping Story! */}
          {stage === 4 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-7 pb-8 text-center">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-block px-4 py-1 rounded-full bg-amber-100 text-amber-900 text-sm font-extrabold">
                  {tr('Step 3 · The ₹10 Note Shopkeeper Story!', 'कदम 3 · ₹10 के नोट वाली दुकान की कहानी!', 'પગલું 3 · ₹10 ની નોટ અને ₹1 પાછો!')}
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
                  {namitaMicro === 0
                    ? tr('You have ₹67. A toy costs ₹9!', 'तुम्हारे पास ₹67 हैं। खिलौना ₹9 का है!', 'તમારી પાસે ₹67 છે. રમકડું ₹9 નું છે!')
                    : namitaMicro === 1
                      ? tr('Don’t count 9! Just pay one ₹10 note → ₹67 − ₹10 = ₹57!', '9 मत गिनो! बस ₹10 का नोट दो → 67 − 10 = 57!', '9 ગણશો નહીં! ₹10 ની નોટ આપો → 67 − 10 = 57!')
                      : namitaMicro === 2
                        ? tr('You gave ₹1 extra — Shopkeeper gives ₹1 coin back → 57 + 1 = ₹58!', '₹1 ज़्यादा दिया — दुकानदार ₹1 वापस देगा → 57 + 1 = ₹58!', '₹1 વધુ આપ્યો — દુકાનદાર ₹1 પાછો આપે → 57 + 1 = ₹58!')
                        : tr('Same for −99! Pay a ₹100 note, get ₹1 back → 187 − 100 = 87 → +1 = 88!', '−99 के लिए ₹100 का नोट दो, ₹1 वापस लो → 187 − 100 = 87 → +1 = 88!', '−99 માટે ₹100 ની નોટ આપી ₹1 પાછો લો → 187 − 100 + 1 = 88!')}
                </h2>
              </div>

              {/* Animated Visual Note & Coin Flow */}
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-2xl sm:text-4xl font-black tabular-nums">
                <span className="px-6 py-3 rounded-2xl bg-slate-900 text-white">₹67</span>

                {namitaMicro >= 1 && (
                  <>
                    <motion.span
                      initial={{ opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-100 text-rose-800 text-lg sm:text-2xl font-black"
                    >
                      <Banknote size={22} /> −₹10 note
                    </motion.span>
                    <motion.span initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="px-6 py-3 rounded-2xl bg-sky-100 text-sky-900">
                      ₹57
                    </motion.span>
                  </>
                )}

                {namitaMicro >= 2 && (
                  <>
                    <motion.span
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-200 text-amber-950 text-lg sm:text-2xl font-black"
                    >
                      <Coins size={22} /> +₹1 coin
                    </motion.span>
                    <motion.span initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="px-6 py-3 rounded-2xl bg-emerald-600 text-white shadow-md">
                      ₹58!
                    </motion.span>
                  </>
                )}
              </div>

              {namitaMicro >= 3 && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-wrap items-center justify-center gap-3 text-xl sm:text-3xl font-black tabular-nums"
                >
                  <span className="px-5 py-2.5 rounded-2xl bg-slate-800 text-white">187</span>
                  <span className="px-3.5 py-1.5 rounded-full bg-rose-100 text-rose-800 text-lg">− ₹100 note →</span>
                  <span className="px-5 py-2.5 rounded-2xl bg-sky-100 text-sky-900">87</span>
                  <span className="px-3.5 py-1.5 rounded-full bg-amber-200 text-amber-950 text-lg">+ ₹1 coin →</span>
                  <span className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white">88!</span>
                </motion.div>
              )}
            </div>
          )}

          {/* STAGE 5: Namita Micro-Guided Practice (67−9..763−99 & Reverse 32−?=9..666−?=99) */}
          {stage === 5 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4 w-full">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 text-sm font-extrabold">
                    {NAMITA_TASKS[namitaIdx].isReverse
                      ? tr('Namita Flip Trick', 'उल्टा सवाल (आसान पलट)', 'ઊલટો કોયડો')
                      : tr('₹10 / ₹100 Note Practice', '₹10 / ₹100 नोट अभ्यास', '₹10 / ₹100 નોટ મહાવરો')}
                  </span>

                  <div className="flex flex-wrap gap-1.5">
                    {NAMITA_TASKS.map((t, idx) => {
                      const arr = digitsMap[t.id] ?? [];
                      const solved = checkedMap[t.id] && arr.length > 0 && Number(arr.join('')) === t.ans;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setNamitaIdx(idx)}
                          className={`px-3 py-1 rounded-full text-xs font-extrabold border cursor-pointer inline-flex items-center gap-1 transition ${
                            idx === namitaIdx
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

                {/* Big Open Equation + Answer Box */}
                <div className="flex flex-wrap items-center gap-3 text-3xl sm:text-5xl font-black tabular-nums py-1">
                  <span className="text-slate-900">{NAMITA_TASKS[namitaIdx].exprLeft}</span>

                  <div
                    ref={ansBoxRef}
                    style={{ touchAction: 'none' }}
                    className={`min-w-[144px] h-15 px-3 rounded-2xl border-2 flex items-center justify-center gap-1 transition ${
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
                      <span className="text-2xl font-black">?</span>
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

                  {NAMITA_TASKS[namitaIdx].exprRight && (
                    <span className="text-indigo-700">{NAMITA_TASKS[namitaIdx].exprRight}</span>
                  )}
                </div>

                {/* Micro-Step Shopkeeper Hint Pill */}
                <div className="flex flex-wrap items-center gap-2">
                  {showHint && (
                    <span className="px-4 py-1.5 rounded-full bg-amber-100 text-amber-950 text-xs sm:text-sm font-black tabular-nums">
                      {NAMITA_TASKS[namitaIdx].isReverse
                        ? tr(
                            `Flip! Solve ${NAMITA_TASKS[namitaIdx].startVal} − ${NAMITA_TASKS[namitaIdx].subNote === 10 ? 9 : 99} → Give ₹${NAMITA_TASKS[namitaIdx].subNote} (${NAMITA_TASKS[namitaIdx].noteStepVal}), +₹1 back!`,
                            `पलटो! ${NAMITA_TASKS[namitaIdx].startVal} − ${NAMITA_TASKS[namitaIdx].subNote === 10 ? 9 : 99} → ₹${NAMITA_TASKS[namitaIdx].subNote} दो (${NAMITA_TASKS[namitaIdx].noteStepVal}), +₹1 वापस!`,
                            `ઉલટાવો! ₹${NAMITA_TASKS[namitaIdx].subNote} ની નોટ (${NAMITA_TASKS[namitaIdx].noteStepVal}), +₹1 પાછો!`
                          )
                        : tr(
                            `Step 1: Give ₹${NAMITA_TASKS[namitaIdx].subNote} note → ${NAMITA_TASKS[namitaIdx].noteStepVal} | Step 2: Get +₹1 back!`,
                            `कदम 1: ₹${NAMITA_TASKS[namitaIdx].subNote} दो → ${NAMITA_TASKS[namitaIdx].noteStepVal} | कदम 2: +₹1 वापस लो!`,
                            `પગલું 1: ₹${NAMITA_TASKS[namitaIdx].subNote} આપો → ${NAMITA_TASKS[namitaIdx].noteStepVal} | પગલું 2: +₹1 પાછા લો!`
                          )}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowHintMap((p) => ({ ...p, [curId]: !showHint }))}
                    className="px-3 py-1 rounded-full text-xs font-extrabold border bg-slate-50 hover:bg-amber-50 border-slate-300 text-slate-600 cursor-pointer"
                  >
                    {showHint ? tr('Hide Steps', 'कदम छिपाएँ', 'પગલાં છુપાવો') : tr('Show Steps', 'कदम दिखाएँ', 'પગલાં બતાવો')}
                  </button>
                </div>

                {/* 0..9 Tray */}
                <div className="flex flex-wrap justify-center lg:justify-start gap-2 pt-1">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                      style={{ touchAction: 'none' }}
                      className="w-11 h-11 rounded-2xl bg-slate-100 border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-lg font-black text-indigo-900 shadow-xs cursor-grab active:cursor-grabbing transition"
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {curDigits.length > 0 && !isCurRight && (
                    <button
                      type="button"
                      onClick={() => setCheckedMap((p) => ({ ...p, [curId]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {(curDigits.length > 0 || isCurChecked) && (
                    <button
                      type="button"
                      onClick={() => resetCurrentTask(curId)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {isCurRight && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base tabular-nums">
                        <Sparkles size={16} /> = {curExpected.toLocaleString()}!
                      </span>
                      <button
                        type="button"
                        onClick={() => (namitaIdx < NAMITA_TASKS.length - 1 ? setNamitaIdx((i) => i + 1) : next())}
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
