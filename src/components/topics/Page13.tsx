import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Award, Check, Coins, Delete, Flashlight, Minus, Mountain, Plus, RotateCcw, Sparkles, X } from 'lucide-react';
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
    question: 'Difference between HIGHEST peak (8,848 m) and LOWEST peak (5,642 m)?',
    hi: 'सबसे ऊँचे (8,848 मी) और सबसे निचले (5,642 मी) शिखर में कितना अंतर है?',
    gu: 'સૌથી ઊંચા (8,848 મી) અને સૌથી નીચા (5,642 મી) શિખર વચ્ચે કેટલો તફાવત?',
    exprHint: '8,848 − 5,642',
    ans: 3206,
    unit: 'm',
  },
  {
    id: 'c',
    tag: '(c)',
    question: 'Difference between Mt. Kanchenjunga (8,586 m) and Mt. Elbrus (5,642 m)?',
    hi: 'कंचनजंगा (8,586 मी) और एल्ब्रुस (5,642 मी) की ऊँचाई में कितना अंतर है?',
    gu: 'કાંચનજંગા (8,586 મી) અને એલ્બ્રુસ (5,642 મી) ની ઊંચાઈમાં કેટલો તફાવત?',
    exprHint: '8,586 − 5,642',
    ans: 2944,
    unit: 'm',
  },
  {
    id: 'd',
    tag: '(d)',
    question: 'Priyanka was 20 years old on Everest in 2013. Which year was she born?',
    hi: 'प्रियंका 2013 में एवरेस्ट पर 20 वर्ष की थीं। उनका जन्म किस वर्ष हुआ?',
    gu: 'પ્રિયંકા 2013 માં એવરેસ્ટ પર 20 વર્ષના હતા. તેમનો જન્મ કયા વર્ષમાં થયો?',
    exprHint: '2013 − 20',
    ans: 1993,
    unit: '',
  },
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

// Stages (Let Us Think — Playable Simulations Built for Every Learner!):
// 0: Zezy Hook ("Let Us Think: Coins, Torch & Mountain Peaks!")
// 1: Q1 Jincy's Piggy Bank Coin Builder (8×₹1, 9×₹2, 5×₹5 -> Pay Exact ₹38!)
// 2: Q2 Raghu's Playable Torch / Flashlight Simulator (Click button -> ON on Odd, OFF on Even -> 23rd Press!)
// 3: Q3 Priyanka Mohite Story Hero (/images/priyanka-mountains.jpg + Tenzing Norgay Award 2020)
// 4: Visual Mountain Height Bars (5,642 m -> 8,848 m) + Part (a) Pick Highest Peak!
// 5: Q3 Parts (b), (c), (d) Interactive Solver + 0..9 Drag Tray + Reset + Check + Cartoon Calculator
const TOTAL_STEPS = 6;

export const Page13: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 1: Jincy Piggy Bank Coins (c5 max 5, c2 max 9, c1 max 8)
  const [c5, setC5] = useState(0);
  const [c2, setC2] = useState(0);
  const [c1, setC1] = useState(0);
  const [coinsChecked, setCoinsChecked] = useState(false);
  const coinTotal = c5 * 5 + c2 * 2 + c1;
  const coinsExact = coinsChecked && coinTotal === 38;

  // Stage 2: Raghu Playable Torch
  const [torchPresses, setTorchPresses] = useState(0);
  const torchIsOn = torchPresses % 2 === 1;
  const [q2Pick23, setQ2Pick23] = useState<'on' | 'off' | null>(null);
  const [q2PickOnRule, setQ2PickOnRule] = useState<'odd' | 'even' | null>(null);
  const [q2Checked, setQ2Checked] = useState(false);
  const q2AllRight = q2Checked && q2Pick23 === 'on' && q2PickOnRule === 'odd';

  // Stage 4: Part (a) Pick Highest Peak from Visual Mountain Bars
  const [peakPick, setPeakPick] = useState<string | null>(null);
  const [peakChecked, setPeakChecked] = useState(false);
  const peakARight = peakChecked && peakPick === 'everest';

  // Stage 5: Parts (b), (c), (d) Multi-digit Drag/Tap Answer Boxes + Calculator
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
  const suppressTapUntilRef = useRef<number>(0);
  const ansBoxRef = useRef<HTMLDivElement | null>(null);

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
  }, [stage, mTaskIdx]);

  useEffect(() => {
    stopTimer();
    if (stage === 0 || stage === 3) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 1) {
      setMascot(
        coinsExact ? 'dance' : 'happy',
        coinsExact
          ? tr(`Awesome! ₹${c5 * 5} + ₹${c2 * 2} + ₹${c1} = ₹38 exact!`, `शानदार! पूरे ₹38 बन गए!`, `અદ્ભુત! પૂરા ₹38 થઈ ગયા!`)
          : tr('Start with BIG ₹5 coins first (5 × ₹5 = ₹25), then add ₹2 and ₹1 coins to make ₹38!', 'पहले बड़े ₹5 के सिक्के डालें (5 × ₹5 = ₹25), फिर ₹2 और ₹1 से पूरे ₹38 बनाएँ!', 'પહેલાં ₹5 ના મોટા સિક્કા મૂકો (5 × 5 = 25), પછી ₹2 અને ₹1 થી ₹38 બનાવો!')
      );
    } else if (stage === 2) {
      setMascot(
        q2AllRight ? 'dance' : 'curious',
        q2AllRight
          ? tr('23 ends in 3 (ODD!), so press #23 turns the torch ON!', '23 एक विषम (ODD) संख्या है, इसलिए 23वीं बार दबाने पर टॉर्च ON होगी!', '23 એ એકી (ODD) સંખ્યા છે, એટલે 23 મી વાર ટોર્ચ ON રહેશે!')
          : tr('Click the Yellow Torch to test! Watch: 1, 3, 5 = ON (Odd) & 2, 4, 6 = OFF (Even)!', 'पीली टॉर्च दबाकर देखें! 1, 3, 5 = ON (विषम) और 2, 4, 6 = OFF (सम)!', 'પીળી ટોર્ચ દબાવીને જુઓ! 1, 3, 5 = ON (એકી) અને 2, 4, 6 = OFF (બેકી)!')
      );
    } else if (stage === 4) {
      setMascot(
        peakARight ? 'dance' : 'happy',
        peakARight
          ? tr('Mount Everest (8,848 m) is the highest peak in the world!', 'माउंट एवरेस्ट (8,848 मी) सबसे ऊँचा शिखर है!', 'માઉન્ટ એવરેસ્ટ (8,848 મી) સૌથી ઊંચું શિખર છે!')
          : tr('Look at the snow-capped mountain bars — tap the TALLEST mountain peak!', 'बर्फीले पहाड़ों की ऊँचाई देखो — सबसे ऊँची चोटी पर टैप करें!', 'પહાડોની ઊંચાઈ જુઓ — સૌથી ઊંચા શિખર પર ટેપ કરો!')
      );
    } else if (stage === 5) {
      setMascot(
        curMRight ? 'dance' : 'curious',
        curMRight
          ? tr(`Correct! ${curMTask.ans.toLocaleString()} ${curMTask.unit}!`, `बिल्कुल सही = ${curMTask.ans.toLocaleString()}!`, `બિલકુલ સાચું = ${curMTask.ans.toLocaleString()}!`)
          : tr(`Use the Yellow Calculator to subtract ${curMTask.exprHint}, then fill the box!`, `पीले कैलकुलेटर में ${curMTask.exprHint} घटाकर उत्तर बॉक्स में भरें!`, `પીળા કેલ્ક્યુલેટરમાં ${curMTask.exprHint} ગણી જવાબ ભરો!`)
      );
    }
  }, [stage, coinsExact, c5, c2, c1, q2AllRight, peakARight, curMRight, curMTask, tr, setMascot, setMascotVisible, stopTimer]);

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
    suppressTapUntilRef.current = Date.now() + 300;
    setCheckedMap((p) => ({ ...p, [taskId]: false }));
    setDigitsMap((p) => ({ ...p, [taskId]: [] }));
  };

  const handlerRef = useRef({ taskId: curMTask.id, appendDigit, removeDigitAt });
  handlerRef.current = { taskId: curMTask.id, appendDigit, removeDigitAt };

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
        ? tr('1, 3, 5, 7… (all ODD numbers) turn the torch ON! 23 ends in 3 → ODD!', '1, 3, 5… (विषम संख्याएँ) टॉर्च ON करती हैं! 23 विषम है → ON!', '1, 3, 5… (એકી સંખ્યા) ટોર્ચ ON કરે! 23 એકી છે → ON!')
        : stage === 4
          ? tr('Compare the 8,000+ metre peaks: 8,586 vs 8,848 vs 8,485 vs 8,516!', 'सबसे बड़ी संख्या खोजें: 8,586 · 8,848 · 8,485 · 8,516!', 'સૌથી મોટી સંખ્યા શોધો: 8,586 · 8,848 · 8,485 · 8,516!')
          : curMTask.exprHint;

  const answerText =
    stage === 1
      ? '5×₹5 + 6×₹2 + 1×₹1 = ₹38 (or 4×₹5 + 9×₹2)'
      : stage === 2
        ? '23rd Press = ON (Odd numbers = ON, Even = OFF)'
        : stage === 4
          ? 'Mount Everest (8,848 m)'
          : `${curMTask.exprHint} = ${curMTask.ans} ${curMTask.unit}`;

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-13');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const handleSingleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 5) {
      if (mTaskIdx < MOUNTAIN_TASKS.length - 1) setMTaskIdx((i) => i + 1);
      else next();
      return;
    }
    next();
  };

  const handleDoubleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 5 && mTaskIdx > 0) {
      setMTaskIdx((i) => i - 1);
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
        stage === 3 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`p13-s${stage}`}
          {...FADE}
          className={
            stage === 3
              ? 'w-full h-full relative flex flex-col justify-between'
              : 'w-full max-w-[1440px] mx-auto flex-1 flex flex-col justify-between gap-4'
          }
        >
          <div className={stage === 3 ? 'relative z-20 px-5 sm:px-10 lg:px-14 pt-4' : ''}>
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
              hideHelpers={stage === 0 || stage === 3}
            />
          </div>

          {/* STAGE 0: Clean Mascot Hook */}
          {stage === 0 && (
            <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 pb-10">
              <div className="shrink-0">
                <Mascot3D mood="wave" width={285} height={300} />
              </div>
              <div className="max-w-2xl text-center md:text-left space-y-4">
                <span className="inline-block px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 text-sm font-extrabold">
                  {tr('Let Us Think', 'आओ सोचें', 'ચાલો વિચારીએ')}
                </span>
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {tr('Coins, Magic Torch & Mountain Peaks!', 'सिक्कों का खेल, जादुई टॉर्च और ऊँचे पहाड़!', 'સિક્કાની રમત, જાદુઈ ટોર્ચ અને ઊંચા પહાડો!')}
                </h1>
              </div>
            </div>
          )}

          {/* STAGE 1: Q1 Jincy's Playable Piggy Bank Coins -> Target ₹38! */}
          {stage === 1 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-5 pb-6">
              <div data-no-tap="true" className="w-full flex flex-col items-center gap-5">
                <div className="text-center space-y-1.5 max-w-3xl">
                  <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-100 text-amber-950 text-sm font-extrabold">
                    <Coins size={15} /> {tr('Q1 · Jincy’s Piggy Bank', 'प्र.1 · जिन्सी की गुल्लक', 'પ્ર.1 · જિન્સીનો ગલ્લો')}
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
                    {tr('Pick coins from the piggy bank to pay EXACT ₹38 for stickers!', 'स्टीकर खरीदने के लिए गुल्लक से पूरे ₹38 के सिक्के चुनें!', 'સ્ટિકર ખરીદવા ગલ્લામાંથી બરાબર ₹38 ના સિક્કા પસંદ કરો!')}
                  </h2>
                </div>

                {/* Live Payment Counter Bar */}
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <div className="px-6 py-3 rounded-full bg-slate-900 text-white text-2xl sm:text-3xl font-black tabular-nums shadow-md">
                    {tr('Your Coins:', 'आपके सिक्के:', 'તમારા સિક્કા:')} ₹{coinTotal} / ₹38
                  </div>
                </div>

                {/* 3 Interactive Shiny Coin Stacks */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 w-full max-w-4xl">
                  {[
                    {
                      val: 5,
                      used: c5,
                      max: 5,
                      set: setC5,
                      circleCls: 'bg-amber-400 border-amber-600 text-amber-950',
                    },
                    {
                      val: 2,
                      used: c2,
                      max: 9,
                      set: setC2,
                      circleCls: 'bg-sky-300 border-sky-600 text-sky-950',
                    },
                    {
                      val: 1,
                      used: c1,
                      max: 8,
                      set: setC1,
                      circleCls: 'bg-emerald-300 border-emerald-600 text-emerald-950',
                    },
                  ].map((coin) => (
                    <div
                      key={coin.val}
                      className="p-5 rounded-3xl bg-slate-50 border-2 border-slate-200 flex flex-col items-center gap-3"
                    >
                      <div className={`w-16 h-16 rounded-full border-4 flex items-center justify-center text-2xl font-black shadow-md ${coin.circleCls}`}>
                        ₹{coin.val}
                      </div>
                      <div className="text-sm font-extrabold text-slate-500 tabular-nums">
                        {tr('Left in bank:', 'गुल्लक में बचे:', 'બાકી સિક્કા:')} <span className="text-slate-900 font-black">{coin.max - coin.used} / {coin.max}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setCoinsChecked(false);
                            coin.set((x) => Math.max(0, x - 1));
                          }}
                          disabled={coin.used === 0}
                          className="w-10 h-10 rounded-full bg-white border-2 border-slate-300 disabled:opacity-35 flex items-center justify-center cursor-pointer font-black"
                        >
                          <Minus size={18} />
                        </button>
                        <span className="text-2xl font-black w-8 text-center tabular-nums">{coin.used}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setCoinsChecked(false);
                            coin.set((x) => Math.min(coin.max, x + 1));
                          }}
                          disabled={coin.used >= coin.max}
                          className="w-10 h-10 rounded-full bg-indigo-600 text-white disabled:opacity-35 flex items-center justify-center cursor-pointer font-black shadow-xs"
                        >
                          <Plus size={18} />
                        </button>
                      </div>

                      <div className="text-sm font-black text-indigo-700 tabular-nums">
                        = ₹{coin.used * coin.val}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Check + Reset + Next */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  {coinTotal > 0 && !coinsExact && (
                    <button
                      type="button"
                      onClick={() => setCoinsChecked(true)}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Pay ₹38 & Check', '₹38 चुकाकर जाँचें', '₹38 આપી તપાસો')}
                    </button>
                  )}

                  {(coinTotal > 0 || coinsChecked) && (
                    <button
                      type="button"
                      onClick={() => {
                        setCoinsChecked(false);
                        setC5(0);
                        setC2(0);
                        setC1(0);
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                    >
                      <RotateCcw size={15} /> {tr('Reset Coins', 'सिक्के साफ़ करें', 'સિક્કા સાફ કરો')}
                    </button>
                  )}

                  {coinsChecked && coinTotal !== 38 && (
                    <span className="px-4 py-2 rounded-full bg-rose-100 text-rose-800 text-sm font-black tabular-nums">
                      {coinTotal < 38
                        ? tr(`₹${38 - coinTotal} more needed!`, `₹${38 - coinTotal} और जोड़ें!`, `હજુ ₹${38 - coinTotal} વધુ ઉમેરો!`)
                        : tr(`₹${coinTotal - 38} extra — remove a coin!`, `₹${coinTotal - 38} ज़्यादा हैं — कम करें!`, `₹${coinTotal - 38} વધુ છે — ઓછા કરો!`)}
                    </span>
                  )}

                  {coinsExact && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base">
                        <Sparkles size={16} /> Exact ₹38 Paid! ✓
                      </span>
                      <button
                        type="button"
                        onClick={next}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer"
                      >
                        {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: Q2 Raghu's Playable Torch / Flashlight Simulator (Odd = ON, Even = OFF -> Press #23!) */}
          {stage === 2 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 pb-6">
              {/* Left: Clickable Glowing Flashlight */}
              <div data-no-tap="true" className="flex flex-col items-center gap-4">
                <span className="px-4 py-1 rounded-full bg-amber-100 text-amber-950 text-sm font-extrabold">
                  {tr('Q2 · Try Grandpa’s Torch!', 'प्र.2 · दादाजी की टॉर्च दबाकर देखें!', 'પ્ર.2 · દાદાજીની ટોર્ચ દબાવી જુઓ!')}
                </span>

                <button
                  type="button"
                  onClick={() => setTorchPresses((p) => p + 1)}
                  className={`relative w-64 h-44 rounded-3xl border-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition shadow-lg ${
                    torchIsOn
                      ? 'bg-gradient-to-br from-amber-200 via-yellow-100 to-white border-amber-500 ring-8 ring-amber-200/70'
                      : 'bg-slate-800 border-slate-700 text-white'
                  }`}
                >
                  <Flashlight size={54} className={torchIsOn ? 'text-amber-600' : 'text-slate-400'} />
                  <div className={`text-2xl font-black tabular-nums ${torchIsOn ? 'text-amber-950' : 'text-white'}`}>
                    {torchPresses === 0
                      ? tr('Tap to Press #1!', 'दबाने के लिए टैप करें!', 'દબાવવા ટેપ કરો!')
                      : `Press #${torchPresses} → ${torchIsOn ? 'ON' : 'OFF'}`}
                  </div>
                </button>

                {/* Live Odd ON vs Even OFF Buckets */}
                <div className="grid grid-cols-2 gap-3 w-72 text-center">
                  <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-300">
                    <div className="text-xs font-black text-amber-900">{tr('Torch ON', 'टॉर्च ON', 'ટોર્ચ ON')}</div>
                    <div className="text-sm font-black text-amber-700 mt-1 tabular-nums">1, 3, 5, 7… (ODD)</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-100 border-2 border-slate-300">
                    <div className="text-xs font-black text-slate-700">{tr('Torch OFF', 'टॉर्च OFF', 'ટોર્ચ OFF')}</div>
                    <div className="text-sm font-black text-slate-600 mt-1 tabular-nums">2, 4, 6, 8… (EVEN)</div>
                  </div>
                </div>
              </div>

              {/* Right: Answer 23rd Press Questions */}
              <div data-no-tap="true" className="flex-1 max-w-lg flex flex-col gap-4 w-full">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr('After the 23rd press, will the torch be ON or OFF?', '23वीं बार बटन दबाने पर टॉर्च ON होगी या OFF?', '23 મી વાર બટન દબાવતાં ટોર્ચ ON હશે કે OFF?')}
                </h2>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <span className="font-extrabold text-slate-800">{tr('1. On Press #23:', '1. 23वीं बार:', '1. 23 મી વાર:')}</span>
                    <div className="flex gap-2">
                      {(['on', 'off'] as const).map((opt) => {
                        const sel = q2Pick23 === opt;
                        const cls = !sel
                          ? 'bg-white border-slate-300 text-slate-800'
                          : !q2Checked
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : opt === 'on'
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-rose-500 border-rose-500 text-white';
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setQ2Checked(false);
                              setQ2Pick23(opt);
                            }}
                            className={`px-5 py-2 rounded-full border-2 font-black cursor-pointer uppercase ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                    <span className="font-extrabold text-slate-800">{tr('2. Torch is ON for all:', '2. टॉर्च ON होती है:', '2. ટોર્ચ ON થાય છે:')}</span>
                    <div className="flex gap-2">
                      {(['odd', 'even'] as const).map((opt) => {
                        const sel = q2PickOnRule === opt;
                        const cls = !sel
                          ? 'bg-white border-slate-300 text-slate-800'
                          : !q2Checked
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : opt === 'odd'
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-rose-500 border-rose-500 text-white';
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setQ2Checked(false);
                              setQ2PickOnRule(opt);
                            }}
                            className={`px-5 py-2 rounded-full border-2 font-black cursor-pointer ${cls}`}
                          >
                            {opt === 'odd' ? tr('Odd (1,3,5…)', 'विषम (Odd)', 'એકી (Odd)') : tr('Even (2,4,6…)', 'सम (Even)', 'બેકી (Even)')}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {q2Pick23 !== null && q2PickOnRule !== null && !q2AllRight && (
                    <button
                      type="button"
                      onClick={() => setQ2Checked(true)}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {(q2Pick23 !== null || q2PickOnRule !== null || torchPresses > 0 || q2Checked) && (
                    <button
                      type="button"
                      onClick={() => {
                        setQ2Checked(false);
                        setQ2Pick23(null);
                        setQ2PickOnRule(null);
                        setTorchPresses(0);
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {q2AllRight && (
                    <button
                      type="button"
                      onClick={next}
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-base font-extrabold shadow-md cursor-pointer"
                    >
                      {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: Priyanka Mohite Full-Screen Mountain Hero (/images/priyanka-mountains.jpg) */}
          {stage === 3 && (
            <div className="absolute inset-0 z-10 flex flex-col justify-between overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/priyanka-mountains.jpg`}
                alt="Priyanka Mohite Indian mountaineer climbing snowy peaks"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/75 to-transparent" />

              <div className="relative z-10 flex-1 flex flex-col justify-center px-7 sm:px-14 lg:px-20 max-w-3xl gap-5 pt-10">
                <span className="self-start inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-sky-100/95 text-sky-900 text-sm font-extrabold">
                  <Mountain size={16} /> {tr('Q3 · Mountain Climbing Story', 'प्र.3 · पर्वतारोहण की कहानी', 'પ્ર.3 · પર્વતારોહણની વાર્તા')}
                </span>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {tr('Meet Priyanka Mohite!', 'मिलो प्रियंका मोहिते से!', 'મળો પ્રિયંકા મોહિતેને!')}
                </h1>

                <p className="text-lg sm:text-2xl font-bold text-slate-800 leading-snug">
                  {tr(
                    'She is the first Indian woman to climb five Himalayan peaks above 8,000 metres — plus tall peaks across the world!',
                    'वे 8,000 मीटर से ऊँची पाँच हिमालयी चोटियाँ चढ़ने वाली पहली भारतीय महिला हैं!',
                    'તેઓ 8,000 મીટરથી ઊંચા પાંચ હિમાલયન શિખરો સર કરનાર પ્રથમ ભારતીય મહિલા છે!'
                  )}
                </p>

                <div className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs sm:text-sm font-black">
                  <Award size={17} className="text-amber-700" />
                  {tr('Tenzing Norgay National Adventure Award (2020)', 'तेनज़िंग नोर्गे राष्ट्रीय साहसिक पुरस्कार (2020)', 'તેનઝિંગ નોર્ગે રાષ્ટ્રીય સાહસ પુરસ્કાર (2020)')}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 4: Visual 7 Mountain Peaks Height Chart + Part (a) Pick Highest Peak! */}
          {stage === 4 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col items-center justify-center gap-5 pb-6">
              <div data-no-tap="true" className="w-full flex flex-col items-center gap-4">
                <div className="text-center space-y-1">
                  <span className="inline-block px-4 py-1 rounded-full bg-sky-100 text-sky-900 text-sm font-extrabold">
                    {tr('Priyanka’s 7 Climbed Peaks', 'प्रियंका द्वारा चढ़े गए 7 शिखर', 'પ્રિયંકાએ સર કરેલા 7 શિખરો')}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                    {tr('(a) Tap the HIGHEST mountain peak she climbed!', '(a) सबसे ऊँचे पर्वत शिखर पर टैप करें!', '(a) સૌથી ઊંચા પર્વત શિખર પર ટેપ કરો!')}
                  </h2>
                </div>

                {/* 7 Proportional Visual Mountain Peak Bars */}
                <div className="grid grid-cols-7 gap-1.5 sm:gap-3 w-full max-w-5xl items-end h-[230px] pt-6 px-2">
                  {PEAKS.map((pk) => {
                    const barPct = Math.round(((pk.height - 4500) / (9000 - 4500)) * 100);
                    const sel = peakPick === pk.id;
                    let barBg = 'bg-gradient-to-t from-sky-600 via-sky-400 to-white border-sky-500';
                    if (sel && !peakChecked) barBg = 'bg-gradient-to-t from-indigo-700 via-indigo-400 to-white border-indigo-700 ring-4 ring-indigo-200 scale-105';
                    else if (peakChecked && sel) {
                      barBg =
                        pk.id === 'everest'
                          ? 'bg-gradient-to-t from-emerald-600 via-emerald-400 to-white border-emerald-700 ring-4 ring-emerald-200'
                          : 'bg-gradient-to-t from-rose-600 via-rose-400 to-white border-rose-700';
                    }

                    return (
                      <button
                        key={pk.id}
                        type="button"
                        onClick={() => {
                          setPeakChecked(false);
                          setPeakPick(pk.id);
                        }}
                        className="flex flex-col items-center gap-1.5 h-full justify-end cursor-pointer group"
                      >
                        <span className="text-[11px] sm:text-sm font-black text-slate-900 tabular-nums">
                          {pk.height.toLocaleString()}m
                        </span>
                        <div
                          style={{ height: `${barPct}%` }}
                          className={`w-full rounded-t-2xl border-2 flex items-end justify-center pb-1.5 transition ${barBg}`}
                        >
                          <span className="text-[10px] font-black text-white drop-shadow">{pk.year}</span>
                        </div>
                        <span className="text-[10px] sm:text-xs font-extrabold text-slate-700 text-center leading-tight line-clamp-2 min-h-[28px]">
                          {lang === 'hi' ? pk.hi : lang === 'gu' ? pk.gu : pk.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  {peakPick !== null && !peakARight && (
                    <button
                      type="button"
                      onClick={() => setPeakChecked(true)}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer"
                    >
                      <Check size={18} /> {tr('Check Peak', 'जाँचें', 'ચકાસો')}
                    </button>
                  )}

                  {(peakPick !== null || peakChecked) && (
                    <button
                      type="button"
                      onClick={() => {
                        setPeakChecked(false);
                        setPeakPick(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {peakARight && (
                    <button
                      type="button"
                      onClick={next}
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-base font-extrabold shadow-md cursor-pointer"
                    >
                      {tr('Next (b, c, d)', 'आगे (b, c, d)', 'આગળ (b, c, d)')} <ArrowRight size={17} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 5: Mountain Math (b, c, d) Interactive Multi-Digit Solver + Cartoon Calculator */}
          {stage === 5 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4 w-full">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1 rounded-full bg-sky-100 text-sky-900 text-sm font-extrabold">
                    {tr(`Mountain Math · ${curMTask.tag}`, `पर्वत गणित · ${curMTask.tag}`, `પહાડ ગણિત · ${curMTask.tag}`)}
                  </span>

                  <div className="flex gap-1.5">
                    {MOUNTAIN_TASKS.map((t, idx) => {
                      const arr = digitsMap[t.id] ?? [];
                      const solved = checkedMap[t.id] && arr.length > 0 && Number(arr.join('')) === t.ans;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setMTaskIdx(idx)}
                          className={`px-3.5 py-1 rounded-full text-xs font-extrabold border cursor-pointer inline-flex items-center gap-1 transition ${
                            idx === mTaskIdx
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

                <h2 className="text-xl sm:text-3xl font-black text-slate-900">
                  {lang === 'hi' ? curMTask.hi : lang === 'gu' ? curMTask.gu : curMTask.question}
                </h2>

                <div className="flex flex-wrap items-center gap-3 text-2xl sm:text-4xl font-black tabular-nums py-1">
                  <span className="text-indigo-700">{curMTask.exprHint} =</span>

                  <div
                    ref={ansBoxRef}
                    style={{ touchAction: 'none' }}
                    className={`min-w-[152px] h-14 px-3 rounded-2xl border-2 flex items-center justify-center gap-1 transition ${
                      dragDigit?.hover
                        ? 'bg-indigo-100 border-indigo-600 ring-4 ring-indigo-200 scale-105'
                        : curDigits.length === 0
                          ? 'bg-indigo-50/70 border-dashed border-indigo-400 text-indigo-400'
                          : isMChecked
                            ? curMRight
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
                    {isMChecked && curDigits.length > 0 && (curMRight ? <Check size={18} className="ml-1 shrink-0" /> : <X size={18} className="ml-1 shrink-0" />)}
                  </div>

                  {curMTask.unit && <span className="text-slate-600 text-2xl">{curMTask.unit}</span>}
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
                  {curDigits.length > 0 && !curMRight && (
                    <button
                      type="button"
                      onClick={() => setCheckedMap((p) => ({ ...p, [curMTask.id]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {(curDigits.length > 0 || isMChecked) && (
                    <button
                      type="button"
                      onClick={() => resetMountainTask(curMTask.id)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {curMRight && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base tabular-nums">
                        <Sparkles size={16} /> = {curMTask.ans.toLocaleString()} {curMTask.unit}!
                      </span>
                      <button
                        type="button"
                        onClick={() => (mTaskIdx < MOUNTAIN_TASKS.length - 1 ? setMTaskIdx((i) => i + 1) : next())}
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
