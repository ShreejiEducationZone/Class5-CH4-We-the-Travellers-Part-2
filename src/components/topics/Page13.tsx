import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Award, Check, Delete, Minus, Moon, Mountain, Plus, Power, RotateCcw, Sun, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { useI18n } from '../../i18n/useI18n';
import { DragGhostPortal } from '../ui/DragGhostPortal';
import {
  BottomActionDock,
  LessonStage,
  LessonTopBar,
  OpenIntroCanvas,
  QuestionHeader,
} from '../ui/LessonStage';

interface PeakInfo {
  id: string;
  name: string;
  hi: string;
  gu: string;
  place: string;
  height: number;
  year: number;
}

const PEAKS: PeakInfo[] = [
  { id: 'elbrus', name: 'Mt. Elbrus', hi: 'माउंट एल्ब्रुस', gu: 'માઉન્ટ એલ્બ્રુસ', place: 'Russia', height: 5642, year: 2017 },
  { id: 'kili', name: 'Mt. Kilimanjaro', hi: 'माउंट किलिमंजारो', gu: 'માઉન્ટ કિલિમંજારો', place: 'Africa', height: 5895, year: 2016 },
  { id: 'annapurna', name: 'Mt. Annapurna I', hi: 'अन्नपूर्णा I', gu: 'અન્નપૂર્ણા I', place: 'Nepal', height: 8091, year: 2021 },
  { id: 'makalu', name: 'Mt. Makalu', hi: 'माउंट मकालू', gu: 'માઉન્ટ મકાલુ', place: 'China–Nepal', height: 8485, year: 2019 },
  { id: 'lhotse', name: 'Mt. Lhotse', hi: 'माउंट ल्होत्से', gu: 'માઉન્ટ લ્હોત્સે', place: 'Tibet–Nepal', height: 8516, year: 2018 },
  { id: 'kanch', name: 'Mt. Kanchenjunga', hi: 'कंचनजंगा', gu: 'કાંચનજંગા', place: 'India–Nepal', height: 8586, year: 2022 },
  { id: 'everest', name: 'Mt. Everest', hi: 'माउंट एवरेस्ट', gu: 'માઉન્ટ એવરેસ્ટ', place: 'Nepal–China', height: 8848, year: 2013 },
];

interface MountainNumTask {
  id: 'b' | 'c' | 'd';
  tag: string;
  question: string;
  hi: string;
  gu: string;
  exprHint: string;
  ans: number;
  unit: string;
}

const MOUNTAIN_TASKS: MountainNumTask[] = [
  {
    id: 'b',
    tag: '(b)',
    question: 'What is the difference between the height of the highest peak (8,848 m) and the lowest peak (5,642 m)?',
    hi: 'सबसे ऊँचे (8,848 मी) और सबसे निचले (5,642 मी) शिखर की ऊँचाई में कितना अंतर है?',
    gu: 'સૌથી ઊંચા (8,848 મી) અને સૌથી નીચા (5,642 મી) શિખરની ઊંચાઈમાં કેટલો તફાવત?',
    exprHint: '8,848 − 5,642',
    ans: 3206,
    unit: 'm',
  },
  {
    id: 'c',
    tag: '(c)',
    question: 'Find the difference between the heights of Mt. Kanchenjunga (8,586 m) and Mt. Elbrus (5,642 m):',
    hi: 'कंचनजंगा (8,586 मी) और एल्ब्रुस (5,642 मी) की ऊँचाई में कितना अंतर है?',
    gu: 'કાંચનજંગા (8,586 મી) અને એલ્બ્રુસ (5,642 મી) ની ઊંચાઈમાં કેટલો તફાવત?',
    exprHint: '8,586 − 5,642',
    ans: 2944,
    unit: 'm',
  },
  {
    id: 'd',
    tag: '(d)',
    question: 'Priyanka was 20 years old when she climbed Mt. Everest in 2013. In which year was she born?',
    hi: 'प्रियंका 2013 में एवरेस्ट पर चढ़ते समय 20 वर्ष की थीं। उनका जन्म किस वर्ष में हुआ?',
    gu: 'પ્રિયંકા 2013 માં એવરેસ્ટ પર ચઢ્યાં ત્યારે 20 વર્ષના હતા. તેમનો જન્મ કયા વર્ષમાં થયો?',
    exprHint: '2013 − 20',
    ans: 1993,
    unit: '',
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
            className="px-3 py-0.5 rounded-full bg-rose-500 hover:bg-rose-600 border-b-2 border-rose-700 text-white text-xs font-semibold cursor-pointer"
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

export const Page13: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [c5, setC5] = useState(0);
  const [c2, setC2] = useState(0);
  const [c1, setC1] = useState(0);
  const [coinsChecked, setCoinsChecked] = useState(false);
  const coinTotal = c5 * 5 + c2 * 2 + c1;
  const coinsExact = coinsChecked && coinTotal === 38;

  const [torchPresses, setTorchPresses] = useState(0);
  const torchIsOn = torchPresses % 2 === 1;
  const [q2Step, setQ2Step] = useState<0 | 1>(0);
  const [q2Pick23, setQ2Pick23] = useState<'on' | 'off' | null>(null);
  const [q2Checked23, setQ2Checked23] = useState(false);
  const [q2PickOnRule, setQ2PickOnRule] = useState<'odd' | 'even' | null>(null);
  const [q2CheckedRule, setQ2CheckedRule] = useState(false);
  const q2Step0Right = q2Checked23 && q2Pick23 === 'on';
  const q2Step1Right = q2CheckedRule && q2PickOnRule === 'odd';

  const [peakPick, setPeakPick] = useState<string | null>(null);
  const [peakChecked, setPeakChecked] = useState(false);
  const peakARight = peakChecked && peakPick === 'everest';

  const [mTaskIdx, setMTaskIdx] = useState(0);
  const [digitsMap, setDigitsMap] = useState<Record<string, number[]>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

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
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

  const curMTask = MOUNTAIN_TASKS[mTaskIdx];
  const curDigits = digitsMap[curMTask.id] ?? [];
  const isMChecked = Boolean(checkedMap[curMTask.id]);
  const typedNum = curDigits.length > 0 ? Number(curDigits.join('')) : null;
  const curMRight = isMChecked && typedNum === curMTask.ans;
  const allMSolved = MOUNTAIN_TASKS.every((t) => {
    const arr = digitsMap[t.id] ?? [];
    return checkedMap[t.id] && arr.length > 0 && Number(arr.join('')) === t.ans;
  });

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    dragRef.current = null;
    setDragDigit(null);
  }, [stage, mTaskIdx, q2Step]);

  useEffect(() => {
    if (stage === 5 && (curMRight || allMSolved)) {
      markCompleted('page-13');
    }
  }, [stage, curMRight, allMSolved, markCompleted]);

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

  const resetMountainTask = (taskId: string) => {
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setDigitsMap((p) => ({ ...p, [taskId]: [] }));
  };

  const handlerRef = useRef({ taskId: curMTask.id, appendDigit, removeDigitAt });
  handlerRef.current = { taskId: curMTask.id, appendDigit, removeDigitAt };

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

      const { taskId, appendDigit: addD, removeDigitAt: rmD } = handlerRef.current;
      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      const hit = isHitAns(e.clientX, e.clientY);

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
      ? tr('Use all 5 coins of ₹5 (₹25), plus 6 coins of ₹2 (₹12) + 1 coin of ₹1 = ₹38!', '5 सिक्के ₹5 के (₹25) + 6 सिक्के ₹2 के (₹12) + 1 सिक्का ₹1 का = ₹38!', '₹5 ના 5 (₹25) + ₹2 ના 6 (₹12) + ₹1 નો 1 = ₹38!')
      : stage === 2
        ? q2Step === 0
          ? tr('1, 3, 5, 7… turn the torch ON! 23 ends in 3 → Odd!', '1, 3, 5… टॉर्च ऑन करती हैं! 23 विषम है → ऑन!', '1, 3, 5… ટોર્ચ ચાલુ કરે! 23 એકી છે!')
          : tr('Look at #1, #3, #5, #7 — every ON press is an Odd number!', '#1, #3, #5, #7 देखें — सभी विषम संख्याएँ हैं!', '#1, #3, #5, #7 જુઓ — બધી એકી સંખ્યાઓ છે!')
        : stage === 4
          ? tr('Compare the 8,000+ metre peaks: 8,586 vs 8,848 vs 8,485 vs 8,516!', 'सबसे बड़ी संख्या खोजें: 8,586 · 8,848 · 8,485 · 8,516!', 'સૌથી મોટી સંખ્યા શોધો: 8,586 · 8,848 · 8,485 · 8,516!')
          : curMTask.exprHint;

  const answerText =
    stage === 1
      ? '5×₹5 + 6×₹2 + 1×₹1 = ₹38 (or 4×₹5 + 9×₹2)'
      : stage === 2
        ? q2Step === 0
          ? '23rd Press = ON (23 is an Odd number)'
          : 'Odd Numbers (1, 3, 5, 7…)'
        : stage === 4
          ? 'Mount Everest (8,848 m)'
          : `${curMTask.exprHint} = ${curMTask.ans} ${curMTask.unit}`;

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-13');
      nextTopic();
    }
  };

  const backSlide = () => {
    if (stage === 2 && q2Step === 1) {
      setQ2Step(0);
      return;
    }
    if (stage === 5 && mTaskIdx > 0) {
      setMTaskIdx((i) => i - 1);
      return;
    }
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const q2CanCheck =
    stage === 2 &&
    ((q2Step === 0 && q2Pick23 !== null && !q2Checked23) ||
      (q2Step === 1 && q2PickOnRule !== null && !q2CheckedRule));
  const mCanCheck = stage === 5 && curDigits.length > 0 && !isMChecked;

  const handleDockAction = () => {
    if (stage === 2) {
      if (q2Step === 0) {
        if (q2Pick23 !== null && !q2Checked23) {
          setQ2Checked23(true);
          return;
        }
        setQ2Step(1);
        return;
      }
      if (q2Step === 1 && q2PickOnRule !== null && !q2CheckedRule) {
        setQ2CheckedRule(true);
        return;
      }
    }
    if (stage === 5) {
      if (mCanCheck) {
        setCheckedMap((p) => ({ ...p, [curMTask.id]: true }));
        return;
      }
      if (mTaskIdx < MOUNTAIN_TASKS.length - 1) {
        setMTaskIdx((i) => i + 1);
        return;
      }
    }
    nextSlide();
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 0) {
      setCoinsChecked(false);
      setC5(0);
      setC2(0);
      setC1(0);
      setTorchPresses(0);
      setQ2Step(0);
      setQ2Pick23(null);
      setQ2Checked23(false);
      setQ2PickOnRule(null);
      setQ2CheckedRule(false);
      setPeakPick(null);
      setPeakChecked(false);
      setDigitsMap({});
      setCheckedMap({});
      setVisitedSlides([1]);
    } else if (stage === 1) {
      setCoinsChecked(false);
      setC5(0);
      setC2(0);
      setC1(0);
    } else if (stage === 2) {
      setQ2Step(0);
      setQ2Checked23(false);
      setQ2Pick23(null);
      setQ2CheckedRule(false);
      setQ2PickOnRule(null);
      setTorchPresses(0);
    } else if (stage === 4) {
      setPeakChecked(false);
      setPeakPick(null);
    } else if (stage === 5) {
      resetMountainTask(curMTask.id);
    }
  };

  const partLabel =
    stage === 0
      ? tr('Introduction', 'परिचय', 'પરિચય')
      : stage === 1
        ? 'Q1'
        : stage === 2
          ? q2Step === 0 ? 'Q2 (a)' : 'Q2 (b)'
          : stage === 3
            ? tr('Q3 · Priyanka', 'प्र.3 · प्रियंका', 'પ્ર.3 · પ્રિયંકા')
            : stage === 4
              ? 'Q3 (a)'
              : `Q3 ${curMTask.tag}`;

  const dockActionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : q2CanCheck || mCanCheck
        ? tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')
        : stage === 2 && q2Step === 0
          ? tr('Next Question', 'अगला प्रश्न', 'આગળનો પ્રશ્ન')
          : stage === 5 && mTaskIdx < MOUNTAIN_TASKS.length - 1
            ? tr('Next Part', 'अगला भाग', 'આગળનો ભાગ')
            : stage === TOTAL_SLIDES - 1
              ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
              : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const dockStatus: 'ready' | 'success' | 'info' | 'warning' =
    (stage === 1 && coinsExact) ||
    (stage === 2 && ((q2Step === 0 && q2Step0Right) || (q2Step === 1 && q2Step1Right))) ||
    (stage === 4 && peakARight) ||
    (stage === 5 && curMRight)
      ? 'success'
      : (stage === 1 && coinsChecked && !coinsExact) ||
          (stage === 2 && ((q2Step === 0 && q2Checked23 && !q2Step0Right) || (q2Step === 1 && q2CheckedRule && !q2Step1Right))) ||
          (stage === 4 && peakChecked && !peakARight) ||
          (stage === 5 && isMChecked && !curMRight)
        ? 'warning'
        : 'info';

  const dockFeedback =
    stage === 0
      ? tr('Solve three puzzles: piggy bank coins, grandpa’s torch, and mountain heights.', 'तीन मज़ेदार पहेलियाँ: गुल्लक के सिक्के, टॉर्च और ऊँचे पहाड़!', 'ત્રણ કોયડા: ગલ્લાના સિક્કા, ટોર્ચ અને પર્વત શિખરો!')
      : stage === 1
        ? coinsExact
          ? tr(`Exact ₹38 paid!`, `पूरे ₹38 बन गए!`, `બરાબર ₹38 થઈ ગયા!`)
          : tr('Pick ₹5, ₹2, and ₹1 coins to make exactly ₹38.', '₹38 बनाने के लिए ₹5, ₹2 और ₹1 के सिक्के चुनें।', '₹38 બનાવવા ₹5, ₹2 અને ₹1 ના સિક્કા પસંદ કરો.')
        : stage === 2
          ? q2Step === 0
            ? q2Step0Right
              ? tr('Correct! Press #23 is odd, so the torch will be ON!', 'सही! 23 विषम है, इसलिए टॉर्च ऑन रहेगी!', 'સાચું! 23 એકી છે, એટલે ટોર્ચ ચાલુ રહેશે!')
              : q2Checked23
                ? tr('Try pressing the torch switch 1, 2, 3 times to check!', '1, 2, 3 बार टॉर्च दबाकर देखें!', '1, 2, 3 વાર ટોર્ચ દબાવીને તપાસો!')
                : tr('Test the torch switch, choose ON or OFF, and click Check Answer.', 'टॉर्च दबाकर देखें, ON या OFF चुनें और उत्तर जाँचें।', 'ટોર્ચ દબાવી ON કે OFF પસંદ કરો અને જવાબ ચકાસો.')
            : q2Step1Right
              ? tr('Correct! Odd press numbers (1, 3, 5…) keep the torch ON!', 'सही! विषम संख्याओं (1, 3, 5…) पर टॉर्च चालू रहती है!', 'સાચું! એકી સંખ્યાઓ (1, 3, 5…) પર ટોર્ચ ચાલુ રહે છે!')
              : q2CheckedRule
                ? tr('Look at #1, #3, #5, #7 — those are all odd numbers!', '#1, #3, #5, #7 को देखें — ये सभी विषम संख्याएँ हैं!', '#1, #3, #5, #7 જુઓ — તે બધી એકી સંખ્યાઓ છે!')
                : tr('Look at the ON numbers above, pick Odd or Even, and check.', 'ऊपर चालू संख्याएँ देखें, विषम या सम चुनें और जाँचें।', 'ઉપર ચાલુ સંખ્યાઓ જોઈ એકી કે બેકી પસંદ કરો.')
          : stage === 3
            ? tr('Priyanka Mohite has climbed 5 peaks above 8,000 m!', 'प्रियंका मोहिते ने 8,000 मीटर से ऊँचे 5 शिखर फतह किए हैं!', 'પ્રિયંકા મોહિતેએ 8,000 મીટરથી ઊંચા 5 શિખરો સર કર્યા છે!')
            : stage === 4
              ? peakARight
                ? tr('Mt. Everest (8,848 m) is the highest peak!', 'माउंट एवरेस्ट (8,848 मी) सबसे ऊँचा शिखर है!', 'માઉન્ટ એવરેસ્ટ (8,848 મી) સૌથી ઊંચું શિખર છે!')
                : tr('Tap the tallest mountain bar, then click Check Peak.', 'सबसे ऊँचे शिखर पर टैप करें और जाँचें।', 'સૌથી ઊંચા શિખર પર ટેપ કરી ચકાસો.')
              : curMRight
                ? tr(`Correct! Answer = ${curMTask.ans.toLocaleString()} ${curMTask.unit}.`, `सही उत्तर = ${curMTask.ans.toLocaleString()}!`, `સાચો જવાબ = ${curMTask.ans.toLocaleString()}!`)
                : tr(`Subtract ${curMTask.exprHint} using the calculator and check.`, `कैलकुलेटर से ${curMTask.exprHint} घटाकर उत्तर जाँचें।`, `કેલ્ક્યુલેટરથી ${curMTask.exprHint} ગણી જવાબ ચકાસો.`);

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={tr('Let Us Think', 'आओ सोचें', 'ચાલો વિચારીએ')}
        partLabel={partLabel}
        subtitle={tr('Book pp. 54–55', 'पृष्ठ 54–55', 'પાનું 54–55')}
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
          headline={tr('Coins, Magic Torch & Mountain Peaks!', 'सिक्कों का खेल, जादुई टॉर्च और ऊँचे पहाड़!', 'સિક્કાની રમત, જાદુઈ ટોર્ચ અને ઊંચા પહાડો!')}
          body={tr(
            'Help Jincy pay ₹38 using coins from her piggy bank, test Raghu’s grandpa’s torch switch, and explore the mountain peaks climbed by Priyanka Mohite!',
            'जिन्सी को गुल्लक से ₹38 चुकाने में मदद करें, रघु की टॉर्च का नियम खोजें और प्रियंका मोहिते के चढ़े शिखरों की ऊँचाई की तुलना करें!',
            'જિન્સીને ₹38 ચૂકવવામાં મદદ કરો, રઘુની ટોર્ચ ચકાસો અને પ્રિયંકા મોહિતેના પહાડોની ઊંચાઈ સરખાવો!'
          )}
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              'Q1. Jincy has 8 coins of ₹1, 9 coins of ₹2, and 5 coins of ₹5 in her piggy bank. Pick coins to pay exactly ₹38 for stickers.',
              'प्र.1 जिन्सी की गुल्लक में ₹1 के 8 सिक्के, ₹2 के 9 सिक्के और ₹5 के 5 सिक्के हैं। स्टीकर के लिए पूरे ₹38 के सिक्के चुनें।',
              'પ્ર.1 જિન્સીના ગલ્લામાં ₹1 ના 8, ₹2 ના 9 અને ₹5 ના 5 સિક્કા છે. સ્ટિકર માટે બરાબર ₹38 ના સિક્કા પસંદ કરો.'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5">
            <div className="px-6 py-2.5 rounded-full bg-slate-900 text-white text-2xl font-bold tabular-nums">
              {tr('Your Coins:', 'आपके सिक्के:', 'તમારા સિક્કા:')} ₹{coinTotal} / ₹38
            </div>

            <div className="grid grid-cols-3 gap-6 w-full max-w-3xl">
              {[
                { val: 5, used: c5, max: 5, set: setC5, circleCls: 'bg-amber-400 border-amber-600 text-amber-950' },
                { val: 2, used: c2, max: 9, set: setC2, circleCls: 'bg-sky-300 border-sky-600 text-sky-950' },
                { val: 1, used: c1, max: 8, set: setC1, circleCls: 'bg-emerald-300 border-emerald-600 text-emerald-950' },
              ].map((coin) => (
                <div key={coin.val} className="p-4 rounded-2xl bg-white/80 border border-slate-200 flex flex-col items-center gap-2.5">
                  <div className={`w-14 h-14 rounded-full border-3 flex items-center justify-center text-xl font-bold tabular-nums ${coin.circleCls}`}>
                    ₹{coin.val}
                  </div>
                  <div className="text-sm font-semibold text-slate-600 tabular-nums">
                    {tr('Left:', 'बचे:', 'બાકી:')} <span className="text-slate-900 font-bold">{coin.max - coin.used} / {coin.max}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCoinsChecked(false);
                        coin.set((x) => Math.max(0, x - 1));
                      }}
                      disabled={coin.used === 0}
                      className="w-9 h-9 rounded-full bg-white border border-slate-300 disabled:opacity-35 flex items-center justify-center cursor-pointer"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="text-2xl font-bold w-7 text-center tabular-nums">{coin.used}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCoinsChecked(false);
                        coin.set((x) => Math.min(coin.max, x + 1));
                      }}
                      disabled={coin.used >= coin.max}
                      className="w-9 h-9 rounded-full bg-blue-600 text-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <div className="text-base font-bold text-blue-700 tabular-nums">= ₹{coin.used * coin.val}</div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {coinTotal > 0 && !coinsExact && (
                <button
                  type="button"
                  onClick={() => setCoinsChecked(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold cursor-pointer"
                >
                  <Check size={17} /> {tr('Pay ₹38 & Check', '₹38 चुकाकर जाँचें', '₹38 આપી તપાસો')}
                </button>
              )}
              {(coinTotal > 0 || coinsChecked) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-slate-300 text-slate-700 text-base font-semibold cursor-pointer"
                >
                  <RotateCcw size={15} /> {tr('Clear Coins', 'साफ़ करें', 'સાફ કરો')}
                </button>
              )}
              {coinsChecked && coinTotal !== 38 && (
                <span className="px-4 py-1.5 rounded-full bg-rose-100 text-rose-800 text-base font-semibold tabular-nums">
                  {coinTotal < 38
                    ? tr(`₹${38 - coinTotal} more needed`, `₹${38 - coinTotal} और जोड़ें`, `હજુ ₹${38 - coinTotal} વધુ`)
                    : tr(`₹${coinTotal - 38} extra — remove a coin`, `₹${coinTotal - 38} ज़्यादा हैं`, `₹${coinTotal - 38} વધુ છે`)}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SLIDE 3: RAGHU'S GRANDPA'S TORCH — CLEAN INTERACTIVE TORCH + 1 QUESTION AT A TIME */}
      {stage === 2 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {q2Step === 0
              ? tr(
                  'Q2 (a). Raghu presses his grandfather’s torch switch 23 times (starting from OFF). Will the torch be ON or OFF after the 23rd press?',
                  'प्र.2 (a) रघु दादाजी की टॉर्च का बटन 23 बार दबाता है (शुरू में बंद)। 23वीं बार दबाने पर टॉर्च चालू (ON) होगी या बंद (OFF)?',
                  'પ્ર.2 (a) રઘુ દાદાની ટોર્ચનું બટન 23 વાર દબાવે છે (શરૂઆતમાં બંધ). 23 મી વાર દબાવતાં ટોર્ચ ચાલુ (ON) હશે કે બંધ (OFF)?'
                )
              : tr(
                  'Q2 (b). For what numbers of presses will the torch stay ON?',
                  'प्र.2 (b) किन संख्याओं पर टॉर्च चालू (ON) रहती है?',
                  'પ્ર.2 (b) કઈ સંખ્યાઓ પર ટોર્ચ ચાલુ (ON) રહે છે?'
                )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 grid grid-cols-[1.2fr_1fr] gap-6 items-center px-2">
            {/* Left Column: Clean Torch Graphic + Interactive Press Strip */}
            <div className="flex flex-col gap-3">
              <div className="relative rounded-3xl overflow-hidden border-2 border-slate-800 bg-slate-950 shadow-sm select-none">
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold tabular-nums ${
                      torchIsOn
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    {torchIsOn ? <Sun size={14} /> : <Moon size={14} />}
                    {torchPresses === 0
                      ? tr('Start: OFF', 'शुरू: बंद', 'શરૂ: બંધ')
                      : `Press #${torchPresses} · ${torchIsOn ? 'ON' : 'OFF'}`}
                  </span>

                  <button
                    type="button"
                    onClick={() => setTorchPresses((p) => p + 1)}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold cursor-pointer transition-colors ${
                      torchIsOn
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    <Power size={15} />
                    {tr(`Press Switch (#${torchPresses + 1})`, `बटन दबाएँ (#${torchPresses + 1})`, `બટન દબાવો (#${torchPresses + 1})`)}
                  </button>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setTorchPresses((p) => p + 1)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setTorchPresses((p) => p + 1);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                  aria-label={tr('Press torch switch', 'टॉर्च का बटन दबाएँ', 'ટોર્ચનું બટન દબાવો')}
                >
                  <svg viewBox="0 0 560 210" className="w-full h-[210px] block">
                    <defs>
                      <linearGradient id="nightWall" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#0B1120" />
                        <stop offset="100%" stopColor="#1E293B" />
                      </linearGradient>
                      <linearGradient id="torchBody" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#F59E0B" />
                        <stop offset="50%" stopColor="#D97706" />
                        <stop offset="100%" stopColor="#92400E" />
                      </linearGradient>
                      <linearGradient id="torchHead" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#64748B" />
                        <stop offset="50%" stopColor="#334155" />
                        <stop offset="100%" stopColor="#1E293B" />
                      </linearGradient>
                      <linearGradient id="lightBeam" x1="0%" y1="50%" x2="100%" y2="50%">
                        <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.9" />
                        <stop offset="45%" stopColor="#FDE047" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#FDE047" stopOpacity="0.05" />
                      </linearGradient>
                      <radialGradient id="roomGlow" cx="62%" cy="50%" r="48%">
                        <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    <rect x="0" y="0" width="560" height="210" fill="url(#nightWall)" />

                    {/* Warm Golden Light Beam (only when ON) */}
                    <motion.g
                      initial={false}
                      animate={{ opacity: torchIsOn ? 1 : 0 }}
                      transition={{ duration: 0.2 }}
                      style={{ pointerEvents: 'none' }}
                    >
                      <ellipse cx="380" cy="105" rx="210" ry="102" fill="url(#roomGlow)" />
                      <polygon points="222,85 560,12 560,198 222,125" fill="url(#lightBeam)" />
                    </motion.g>

                    {/* Handheld Vintage Grandpa Torch */}
                    <g transform="translate(42, 61)">
                      <rect x="0" y="26" width="16" height="36" rx="6" fill="#334155" stroke="#475569" strokeWidth="2" />
                      <rect x="14" y="28" width="120" height="32" rx="4" fill="url(#torchBody)" stroke="#FBBF24" strokeWidth="1.5" />
                      {[34, 44, 54, 64, 74].map((gx) => (
                        <line key={gx} x1={gx} y1="31" x2={gx} y2="57" stroke="#92400E" strokeWidth="2.5" opacity="0.45" />
                      ))}
                      <path d="M 134,26 L 178,12 L 184,12 L 184,76 L 178,76 L 134,62 Z" fill="url(#torchHead)" stroke="#94A3B8" strokeWidth="1.5" />
                      <ellipse
                        cx="184"
                        cy="44"
                        rx="6"
                        ry="30"
                        fill={torchIsOn ? '#FEF08A' : '#475569'}
                        stroke="#CBD5E1"
                        strokeWidth="2"
                      />
                      <rect x="92" y="20" width="28" height="10" rx="4" fill="#1E293B" />
                      <motion.rect
                        x={torchIsOn ? 105 : 94}
                        y="16"
                        width="13"
                        height="8"
                        rx="3"
                        fill={torchIsOn ? '#10B981' : '#EF4444'}
                        animate={{ x: torchIsOn ? 105 : 94 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      />
                    </g>
                  </svg>
                </div>
              </div>

              {/* Live Press Pattern Strip: #1..#8 -> #23 */}
              <div className="bg-white/95 border border-slate-200 rounded-2xl px-4 py-2.5 shadow-xs flex items-center justify-between gap-2 tabular-nums">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((stepNum) => {
                    const isOdd = stepNum % 2 === 1;
                    const reached = torchPresses >= stepNum;
                    const active = torchPresses === stepNum;
                    return (
                      <button
                        key={stepNum}
                        type="button"
                        onClick={() => setTorchPresses(stepNum)}
                        className={`px-2.5 py-1 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                          active
                            ? isOdd
                              ? 'bg-amber-400 border-amber-500 text-slate-950 ring-2 ring-amber-200'
                              : 'bg-slate-800 border-slate-900 text-white ring-2 ring-slate-300'
                            : reached
                              ? isOdd
                                ? 'bg-amber-50 border-amber-300 text-amber-900'
                                : 'bg-slate-100 border-slate-300 text-slate-700'
                              : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'
                        }`}
                      >
                        #{stepNum} {isOdd ? 'ON' : 'OFF'}
                      </button>
                    );
                  })}
                  <span className="text-slate-400 font-bold px-1">…</span>
                  <span className="px-2.5 py-1 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold">
                    #23 ?
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Single Question at a Time (checked via BottomActionDock) */}
            <div className="flex flex-col justify-center">
              {q2Step === 0 ? (
                <div className="bg-white/95 border border-slate-200 rounded-3xl p-6 shadow-xs space-y-5">
                  <div className="text-lg font-bold text-slate-900 leading-snug">
                    {tr('After the 23rd press, will the torch be ON or OFF?', '23वीं बार दबाने के बाद टॉर्च चालू (ON) होगी या बंद (OFF)?', '23 મી વાર દબાવ્યા પછી ટોર્ચ ચાલુ (ON) હશે કે બંધ (OFF)?')}
                  </div>
                  <div className="grid grid-cols-2 gap-3.5">
                    {(['on', 'off'] as const).map((opt) => {
                      const sel = q2Pick23 === opt;
                      const cls = !sel
                        ? 'bg-white border-slate-300 text-slate-800 hover:border-blue-400 hover:bg-blue-50/40'
                        : !q2Checked23
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : opt === 'on'
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-rose-500 border-rose-500 text-white';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setQ2Checked23(false);
                            setQ2Pick23(opt);
                          }}
                          className={`inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl border-2 text-lg font-bold cursor-pointer transition-colors ${cls}`}
                        >
                          {opt === 'on' ? <Sun size={20} /> : <Moon size={20} />}
                          {opt === 'on' ? tr('ON', 'चालू (ON)', 'ચાલુ (ON)') : tr('OFF', 'बंद (OFF)', 'બંધ (OFF)')}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="bg-white/95 border border-slate-200 rounded-3xl p-6 shadow-xs space-y-5">
                  <div className="text-lg font-bold text-slate-900 leading-snug">
                    {tr('For what numbers of presses will the torch stay ON?', 'किन संख्याओं पर टॉर्च चालू (ON) रहती है?', 'કઈ સંખ્યાઓ પર ટોર્ચ ચાલુ (ON) રહે છે?')}
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {(['odd', 'even'] as const).map((opt) => {
                      const sel = q2PickOnRule === opt;
                      const cls = !sel
                        ? 'bg-white border-slate-300 text-slate-800 hover:border-blue-400 hover:bg-blue-50/40'
                        : !q2CheckedRule
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : opt === 'odd'
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-rose-500 border-rose-500 text-white';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setQ2CheckedRule(false);
                            setQ2PickOnRule(opt);
                          }}
                          className={`px-5 py-3.5 rounded-2xl border-2 font-bold cursor-pointer text-base transition-colors tabular-nums text-left flex items-center justify-between ${cls}`}
                        >
                          <span>
                            {opt === 'odd'
                              ? tr('Odd Numbers (1, 3, 5, 7…)', 'विषम संख्याएँ (1, 3, 5, 7…)', 'એકી સંખ્યાઓ (1, 3, 5, 7…)')
                              : tr('Even Numbers (2, 4, 6, 8…)', 'सम संख्याएँ (2, 4, 6, 8…)', 'બેકી સંખ્યાઓ (2, 4, 6, 8…)')}
                          </span>
                          {q2CheckedRule && sel && (opt === 'odd' ? <Check size={18} /> : <X size={18} />)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              'Q3. Meet Priyanka Mohite — the first Indian woman to climb five Himalayan peaks above 8,000 metres!',
              'प्र.3 मिलो प्रियंका मोहिते से — 8,000 मीटर से ऊँचे पाँच हिमालयी शिखर चढ़ने वाली पहली भारतीय महिला!',
              'પ્ર.3 મળો પ્રિયંકા મોહિતેને — 8,000 મીટરથી ઊંચા પાંચ હિમાલયન શિખરો સર કરનાર પ્રથમ ભારતીય મહિલા!'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <img
              src={`${import.meta.env.BASE_URL}images/priyanka-mountains.jpg`}
              alt="Priyanka Mohite Indian mountaineer climbing snowy peaks"
              className="w-84 h-60 object-cover rounded-2xl border border-white/80 shadow-md shrink-0"
            />

            <div className="max-w-lg space-y-4">
              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-sky-100 text-sky-900 text-base font-semibold">
                <Mountain size={17} /> {tr('Mountaineering Story', 'पर्वतारोहण की कहानी', 'પર્વતારોહણની વાર્તા')}
              </div>
              <p className="text-xl font-medium text-slate-800 leading-relaxed">
                {tr(
                  'Priyanka Mohite has climbed 7 tall mountain peaks across Asia, Africa, and Europe — including Mt. Everest, Mt. Kanchenjunga, Mt. Makalu, Mt. Lhotse, and Mt. Annapurna I.',
                  'प्रियंका मोहिते ने एशिया, अफ्रीका और यूरोप की 7 ऊँची चोटियाँ फतह की हैं — जिनमें माउंट एवरेस्ट और कंचनजंगा भी शामिल हैं।',
                  'પ્રિયંકા મોહિતેએ એશિયા, આફ્રિકા અને યુરોપના 7 ઊંચા શિખરો સર કર્યાં છે.'
                )}
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-base font-semibold">
                <Award size={18} className="text-amber-700" />
                {tr('Tenzing Norgay National Adventure Award (2020)', 'तेनज़िंग नोर्गे राष्ट्रीय साहसिक पुरस्कार (2020)', 'તેનઝિંગ નોર્ગે રાષ્ટ્રીય સાહસ પુરસ્કાર (2020)')}
              </div>
            </div>
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr('(a) Look at the 7 peaks Priyanka climbed and select the highest mountain peak:', '(a) प्रियंका द्वारा चढ़े गए 7 शिखरों को देखें और सबसे ऊँचा पर्वत शिखर चुनें:', '(a) પ્રિયંકાએ સર કરેલા 7 શિખરો જુઓ અને સૌથી ઊંચું શિખર પસંદ કરો:')}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
            <div className="grid grid-cols-7 gap-3 w-full max-w-5xl items-end h-[238px] pt-4 px-2">
              {PEAKS.map((pk) => {
                const barPct = Math.round(((pk.height - 4500) / (9000 - 4500)) * 100);
                const sel = peakPick === pk.id;
                let barBg = 'bg-sky-500 border-sky-600';
                if (sel && !peakChecked) barBg = 'bg-blue-600 border-blue-700 ring-2 ring-blue-200';
                else if (peakChecked && sel) {
                  barBg = pk.id === 'everest'
                    ? 'bg-emerald-600 border-emerald-700 ring-2 ring-emerald-200'
                    : 'bg-rose-500 border-rose-600';
                }

                return (
                  <button
                    key={pk.id}
                    type="button"
                    onClick={() => {
                      setPeakChecked(false);
                      setPeakPick(pk.id);
                    }}
                    className="flex flex-col items-center gap-1.5 h-full justify-end cursor-pointer"
                  >
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      {pk.height.toLocaleString()} m
                    </span>
                    <div
                      style={{ height: `${barPct}%` }}
                      className={`w-full rounded-t-xl border-2 flex items-end justify-center pb-1.5 transition-colors ${barBg}`}
                    >
                      <span className="text-xs font-bold text-white tabular-nums">{pk.year}</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-700 text-center leading-snug min-h-[32px]">
                      {lang === 'hi' ? pk.hi : lang === 'gu' ? pk.gu : pk.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              {peakPick !== null && !peakARight && (
                <button
                  type="button"
                  onClick={() => setPeakChecked(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold cursor-pointer"
                >
                  <Check size={17} /> {tr('Check Peak', 'जाँचें', 'ચકાસો')}
                </button>
              )}
              {(peakPick !== null || peakChecked) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-slate-300 text-slate-700 text-base font-semibold cursor-pointer"
                >
                  <RotateCcw size={15} /> {tr('Clear', 'साफ़ करें', 'સાફ કરો')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {stage === 5 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {lang === 'hi' ? curMTask.hi : lang === 'gu' ? curMTask.gu : curMTask.question}
            </QuestionHeader>
            <div className="flex gap-1.5 shrink-0">
              {MOUNTAIN_TASKS.map((t, idx) => {
                const arr = digitsMap[t.id] ?? [];
                const solved = checkedMap[t.id] && arr.length > 0 && Number(arr.join('')) === t.ans;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setMTaskIdx(idx)}
                    className={`px-3.5 py-1.5 rounded-full text-sm font-semibold border cursor-pointer inline-flex items-center gap-1 transition-colors ${
                      idx === mTaskIdx
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : solved
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {t.tag} {solved && <Check size={14} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <div className="flex-1 max-w-xl flex flex-col items-start gap-4">
              <div className="flex items-center gap-3 text-3xl font-bold tabular-nums">
                <span className="text-blue-700">{curMTask.exprHint} =</span>

                <div
                  ref={ansBoxRef}
                  style={{ touchAction: 'none' }}
                  className={`min-w-[148px] h-13 px-3 rounded-2xl border-2 flex items-center justify-center gap-1 transition-colors ${
                    dragDigit?.hover
                      ? 'bg-blue-100 border-blue-600 ring-2 ring-blue-200'
                      : curDigits.length === 0
                        ? 'bg-blue-50/70 border-dashed border-blue-400 text-blue-400'
                        : isMChecked
                          ? curMRight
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
                        className="w-9 h-10 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 text-2xl font-bold text-slate-900 flex items-center justify-center cursor-grab active:cursor-grabbing"
                      >
                        {d}
                      </button>
                    ))
                  )}
                  {isMChecked && curDigits.length > 0 && (curMRight ? <Check size={17} className="ml-1 shrink-0" /> : <X size={17} className="ml-1 shrink-0" />)}
                </div>

                {curMTask.unit && <span className="text-slate-600 text-2xl">{curMTask.unit}</span>}
              </div>

              <div className="flex flex-wrap gap-2">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                    style={{ touchAction: 'none' }}
                    className="w-10 h-10 rounded-xl bg-white border border-blue-200 hover:border-blue-500 hover:bg-blue-50 text-lg font-bold text-blue-900 cursor-grab active:cursor-grabbing tabular-nums"
                  >
                    {d}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5">
                {curDigits.length > 0 && !curMRight && (
                  <button
                    type="button"
                    onClick={() => setCheckedMap((p) => ({ ...p, [curMTask.id]: true }))}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold cursor-pointer"
                  >
                    <Check size={17} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                  </button>
                )}
                {(curDigits.length > 0 || isMChecked) && (
                  <button
                    type="button"
                    onClick={() => resetMountainTask(curMTask.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-slate-300 text-slate-700 text-base font-semibold cursor-pointer"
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
