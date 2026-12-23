import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Delete, Gift, RotateCcw, ShoppingBag, Sparkles, Train, Truck, Utensils, Wallet, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';

const FADE = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: 0.25, ease: 'easeOut' as const },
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

// Stages (Clean Full-Bleed Story + Open Interactive Practice):
// 0: Mary Start Story (/images/mary-hero.jpg) — "Meet Mary! She starts her journey from Kolkata with ₹12,540!"
// 1: Mary's Animated Train Journey (/images/mary-train-delhi.jpg) — Fluid open timeline + flying wallet updates
// 2: Solve Q2 (Open clean equations: Total IN 17,440 − Total SPENT 7,195 = Left 10,245) + Cartoon Calc + Reset
// 3: School Council Story (/images/school-council.jpg) — ₹70,500 raised vs 40k + 10k + 20k visual guess
// 4: Solve Q3 (Open clean Guess Yes/No + Exact Sum ₹68,878) + Cartoon Calc + Reset
// 5: Factory Truck Story (/images/factory-truck.jpg) — 8,250 kg max vs Cement 3,675 + Steel 2,850 visual fill bar
// 6: Solve Q4 (Open clean Loaded 6,525 kg + Empty Space Left 1,725 kg) + Cartoon Calc + Reset
const TOTAL_STEPS = 7;

export const Page9: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 0 typewriter
  const maryIntro = tr(
    'Meet Mary! She is going on a train trip with ₹12,540!',
    'मिलो मैरी से! वह ₹12,540 लेकर ट्रेन की यात्रा पर जा रही है!',
    'મળો મેરીને! તે ₹12,540 લઈને ટ્રેનની મુસાફરી પર જાય છે!'
  );
  const [typedChars, setTypedChars] = useState(0);

  // Stage 1: Mary animated trip step (0..4)
  const [tripStep, setTripStep] = useState(1);

  // Stage 3: School story step (0..2)
  const [schoolStoryStep, setSchoolStoryStep] = useState(0);

  // Stage 5: Truck story step (0..2)
  const [truckStoryStep, setTruckStoryStep] = useState(0);

  // Practice Answer Boxes (Stage 2, 4, 6)
  const [boxDigits, setBoxDigits] = useState<Record<string, number[]>>({});
  const [checkedStages, setCheckedStages] = useState<Record<number, boolean>>({});
  const [activeBox, setActiveBox] = useState<string>('q2-in');
  const [q3Estimate, setQ3Estimate] = useState<'yes' | 'no' | null>(null);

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
  const suppressTapUntilRef = useRef<number>(0);
  const boxRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const getNum = (key: string): number | null => {
    const arr = boxDigits[key] ?? [];
    return arr.length > 0 ? Number(arr.join('')) : null;
  };

  const s2InOk = getNum('q2-in') === 17440;
  const s2OutOk = getNum('q2-out') === 7195;
  const s2LeftOk = getNum('q2-left') === 10245;
  const s2AllRight = Boolean(checkedStages[2]) && s2InOk && s2OutOk && s2LeftOk;

  const s4SumOk = getNum('q3-sum') === 68878;
  const s4AllRight = Boolean(checkedStages[4]) && q3Estimate === 'yes' && s4SumOk;

  const s6LoadOk = getNum('q4-loaded') === 6525;
  const s6LeftOk = getNum('q4-left') === 1725;
  const s6AllRight = Boolean(checkedStages[6]) && s6LoadOk && s6LeftOk;

  useEffect(() => {
    setTypedChars(0);
    const id = window.setInterval(() => {
      setTypedChars((c) => {
        if (c >= maryIntro.length) {
          window.clearInterval(id);
          return c;
        }
        return c + 1;
      });
    }, 24);
    return () => window.clearInterval(id);
  }, [maryIntro]);

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    dragRef.current = null;
    setDragDigit(null);
    if (stage === 2) setActiveBox('q2-in');
    else if (stage === 4) setActiveBox('q3-sum');
    else if (stage === 6) setActiveBox('q4-loaded');
  }, [stage]);

  useEffect(() => {
    stopTimer();
    const isStoryStage = stage === 0 || stage === 1 || stage === 3 || stage === 5;
    if (isStoryStage) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 2) {
      setMascot(
        s2AllRight ? 'dance' : 'curious',
        s2AllRight
          ? tr('Awesome! Mary still has ₹10,245 left!', 'शानदार! मैरी के पास ₹10,245 बचे!', 'અદ્ભુત! મેરી પાસે ₹10,245 બચ્યા!')
          : tr('Add all money IN, add all money SPENT, then subtract on the Calculator!', 'कुल आया पैसा और कुल खर्च जोड़कर घटाएँ — कैलकुलेटर की मदद लें!', 'કુલ આવક અને ખર્ચ ઉમેરી બાદ કરો — કેલ્ક્યુલેટર વાપરો!')
      );
    } else if (stage === 4) {
      setMascot(
        s4AllRight ? 'dance' : 'happy',
        s4AllRight
          ? tr('Yes! Total cost ₹68,878 is inside the ₹70,500 budget!', 'बिल्कुल सही! कुल खर्च ₹68,878, ₹70,500 से कम है!', 'બિલકુલ સાચું! ₹68,878 એ ₹70,500 કરતાં ઓછા છે!')
          : tr('Pick Yes (since 40k+10k+20k = 70k!), then add the exact prices on the Calculator!', 'पहले "हाँ" चुनें, फिर तीनों कीमतें पीले कैलकुलेटर पर जोड़ें!', 'પહેલાં "હા" પસંદ કરો, પછી ત્રણેય કિંમત કેલ્ક્યુલેટર પર ઉમેરો!')
      );
    } else if (stage === 6) {
      setMascot(
        s6AllRight ? 'dance' : 'curious',
        s6AllRight
          ? tr('6,525 kg loaded, and 1,725 kg more can still fit!', '6,525 किग्रा लदा है और 1,725 किग्रा और आ सकता है!', '6,525 કિગ્રા ભરેલું છે અને 1,725 કિગ્રા વધુ સમાઈ શકે!')
          : tr('First add Cement + Steel (a), then subtract from 8,250 kg (b)!', 'पहले सीमेंट + स्टील (a) जोड़ो, फिर 8,250 से घटाकर बाकी जगह (b) निकालो!', 'પહેલાં સિમેન્ટ + સ્ટીલ (a) અને પછી 8,250 માંથી બાદ કરો (b)!')
      );
    }
  }, [stage, s2AllRight, s4AllRight, s6AllRight, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (s6AllRight || (s2AllRight && s4AllRight)) {
      markCompleted('page-9');
    }
  }, [s2AllRight, s4AllRight, s6AllRight, markCompleted]);

  const appendDigitToBox = (boxKey: string, val: number) => {
    setCheckedStages((p) => ({ ...p, [stage]: false }));
    setBoxDigits((prev) => {
      const arr = prev[boxKey] ?? [];
      if (arr.length >= 6) return prev;
      return { ...prev, [boxKey]: [...arr, val] };
    });
  };

  const removeDigitFromBox = (boxKey: string, idx: number) => {
    setCheckedStages((p) => ({ ...p, [stage]: false }));
    setBoxDigits((prev) => ({
      ...prev,
      [boxKey]: (prev[boxKey] ?? []).filter((_, i) => i !== idx),
    }));
    setActiveBox(boxKey);
  };

  const resetCurrentStage = (st: number) => {
    suppressTapUntilRef.current = Date.now() + 300;
    setCheckedStages((p) => ({ ...p, [st]: false }));
    if (st === 2) {
      setBoxDigits((p) => ({ ...p, 'q2-in': [], 'q2-out': [], 'q2-left': [] }));
      setActiveBox('q2-in');
    } else if (st === 4) {
      setBoxDigits((p) => ({ ...p, 'q3-sum': [] }));
      setQ3Estimate(null);
      setActiveBox('q3-sum');
    } else if (st === 6) {
      setBoxDigits((p) => ({ ...p, 'q4-loaded': [], 'q4-left': [] }));
      setActiveBox('q4-loaded');
    }
  };

  const handlerRef = useRef({ activeBox, appendDigitToBox, removeDigitFromBox });
  handlerRef.current = { activeBox, appendDigitToBox, removeDigitFromBox };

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
      const pad = 10;
      for (const [key, el] of Object.entries(boxRefs.current)) {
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

      const { activeBox: actNow, appendDigitToBox: addD, removeDigitFromBox: rmD } = handlerRef.current;
      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      const hit = detectHover(e.clientX, e.clientY);

      if (dist < 7) {
        if (d.origin === 'tray') addD(actNow, d.val);
        else if (d.originIdx !== undefined) rmD(d.origin, d.originIdx);
      } else {
        if (hit && d.origin === 'tray') {
          addD(hit, d.val);
          setActiveBox(hit);
        } else if (d.origin !== 'tray' && d.originIdx !== undefined) {
          rmD(d.origin, d.originIdx);
          if (hit && hit !== d.origin) {
            addD(hit, d.val);
            setActiveBox(hit);
          }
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
      ? tr('Total IN = 12,540 + 4,900 = 17,440. Total SPENT = 3,275 + 2,645 + 1,275 = 7,195. Subtract both!', 'कुल आया = 12,540 + 4,900 = 17,440। कुल खर्च = 3,275 + 2,645 + 1,275 = 7,195। दोनों घटाएँ!', 'કુલ આવક = 17,440 અને કુલ ખર્ચ = 7,195. બંનેની બાદબાકી કરો!')
      : stage === 4
        ? tr('Easy guess: 40k + 10k + 20k = 70k (Yes!). Exact sum: 39,785 + 9,545 + 19,548.', 'अंदाज़ा: 40k + 10k + 20k = 70k (हाँ!)। सही जोड़: 39,785 + 9,545 + 19,548।', 'અંદાજ: 40k + 10k + 20k = 70k! સાચો સરવાળો: 39,785 + 9,545 + 19,548.')
        : tr('Part (a): 3,675 + 2,850. Part (b): 8,250 − answer from (a)!', 'भाग (a): 3,675 + 2,850। भाग (b): 8,250 − (a) का उत्तर!', 'ભાગ (a): 3,675 + 2,850. ભાગ (b): 8,250 − (a) નો જવાબ!');

  const answerText =
    stage === 2
      ? 'IN = ₹17,440 | SPENT = ₹7,195 | Left = ₹10,245'
      : stage === 4
        ? 'Yes! Exact Cost = ₹68,878 (₹1,622 left)'
        : 'Loaded = 6,525 kg | Space Left = 1,725 kg';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-9');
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
      if (tripStep < 4) setTripStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 3) {
      if (schoolStoryStep < 2) setSchoolStoryStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 5) {
      if (truckStoryStep < 2) setTruckStoryStep((s) => s + 1);
      else next();
      return;
    }
    next();
  };

  const handleDoubleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 1 && tripStep > 0) {
      setTripStep((s) => s - 1);
      return;
    }
    if (stage === 3 && schoolStoryStep > 0) {
      setSchoolStoryStep((s) => s - 1);
      return;
    }
    if (stage === 5 && truckStoryStep > 0) {
      setTruckStoryStep((s) => s - 1);
      return;
    }
    back();
  };

  const rootTap = useDoubleTapHandler(handleSingleTap, handleDoubleTap);
  const guardedRootTap = (e: React.MouseEvent) => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    rootTap(e);
  };

  const renderMultiBox = (boxKey: string, isCorrect: boolean, isCheckedNow: boolean, placeholder = '?') => {
    const arr = boxDigits[boxKey] ?? [];
    const isAct = activeBox === boxKey;
    const isHover = dragDigit?.hover === boxKey;
    const cls = isHover
      ? 'bg-indigo-100 border-indigo-600 ring-4 ring-indigo-200 scale-105'
      : arr.length === 0
        ? isAct
          ? 'bg-indigo-50 border-indigo-600 ring-3 ring-indigo-100 text-indigo-500'
          : 'bg-slate-50 border-dashed border-slate-400 text-slate-400'
        : isCheckedNow
          ? isCorrect
            ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
            : 'bg-rose-50 border-rose-500 text-rose-700'
          : isAct
            ? 'bg-sky-50 border-indigo-500 ring-2 ring-indigo-100'
            : 'bg-sky-50 border-sky-500';

    return (
      <div
        ref={(el) => {
          boxRefs.current[boxKey] = el;
        }}
        onPointerDown={() => setActiveBox(boxKey)}
        style={{ touchAction: 'none' }}
        className={`min-w-[144px] h-12 px-2.5 rounded-2xl border-2 flex items-center justify-center gap-1 cursor-pointer transition ${cls}`}
      >
        {arr.length === 0 ? (
          <span className="text-lg font-black">{placeholder}</span>
        ) : (
          arr.map((d, dIdx) => (
            <button
              key={dIdx}
              type="button"
              onPointerDown={(e) => startDigitDrag(d, boxKey, e, dIdx)}
              style={{ touchAction: 'none' }}
              className="w-8 h-8 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 shadow-2xs text-xl font-black text-slate-900 flex items-center justify-center cursor-grab active:cursor-grabbing"
            >
              {d}
            </button>
          ))
        )}
        {isCheckedNow && arr.length > 0 && (isCorrect ? <Check size={17} className="ml-1 shrink-0" /> : <X size={17} className="ml-1 shrink-0" />)}
      </div>
    );
  };

  const isHeroStage = stage === 0 || stage === 1 || stage === 3 || stage === 5;
  const walletVals = [12540, 9265, 14165, 11520, 10245];
  const curWallet = walletVals[tripStep] ?? 12540;

  return (
    <div
      onClick={guardedRootTap}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        isHeroStage ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`p9-s${stage}`}
          {...FADE}
          className={
            isHeroStage
              ? 'w-full h-full relative flex flex-col justify-between'
              : 'w-full max-w-[1440px] mx-auto flex-1 flex flex-col justify-between gap-4'
          }
        >
          <div className={isHeroStage ? 'relative z-30 px-5 sm:px-10 lg:px-14 pt-4' : ''}>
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
              hideHelpers={isHeroStage}
            />
          </div>

          {/* STAGE 0: Meet Mary First! (/images/mary-hero.jpg — Clean Full-Screen Intro) */}
          {stage === 0 && (
            <div className="absolute inset-0 z-10 flex flex-col justify-between overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/mary-hero.jpg`}
                alt="Mary at the railway station ready for her journey"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/70 to-transparent" />

              <div className="relative z-10 flex-1 flex flex-col justify-center px-7 sm:px-14 lg:px-20 max-w-3xl gap-6 pt-10">
                <span className="self-start px-4 py-1.5 rounded-full bg-rose-100/95 text-rose-900 text-sm font-extrabold inline-flex items-center gap-1.5">
                  <Train size={16} /> {tr('Q2 · Mary’s Train Trip', 'प्र.2 · मैरी की रेल यात्रा', 'પ્ર.2 · મેરીની ટ્રેન સફર')}
                </span>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {maryIntro.slice(0, typedChars)}
                  <span className="inline-block w-1 h-9 sm:h-12 bg-rose-600 ml-1 align-middle animate-pulse" />
                </h1>

                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="self-start inline-flex items-center gap-3 px-6 py-3 rounded-full bg-amber-300 border-2 border-amber-500 text-amber-950 shadow-md"
                >
                  <Wallet size={24} className="text-amber-900" />
                  <span className="text-2xl sm:text-3xl font-black tabular-nums">₹12,540</span>
                  <span className="text-sm font-extrabold">{tr('in Kolkata!', 'कोलकाता से साथ लेकर चली!', 'કોલકાતાથી સાથે લીધા!')}</span>
                </motion.div>
              </div>
            </div>
          )}

          {/* STAGE 1: Animated Mary Train Journey (/images/mary-train-delhi.jpg — Open Flowing Timeline, NO Heavy Boxes!) */}
          {stage === 1 && (
            <div className="absolute inset-0 z-10 flex flex-col justify-between overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/mary-train-delhi.jpg`}
                alt="Express train journey from Kolkata to Delhi"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/88 to-white/75" />

              <div className="relative z-10 flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center px-6 sm:px-12 pt-12 pb-6 gap-7">
                {/* Animated Floating Live Wallet Counter */}
                <motion.div
                  key={curWallet}
                  initial={{ scale: 1.15 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-3 px-7 py-3 rounded-full bg-white/95 border-2 border-indigo-300 shadow-lg"
                >
                  <Wallet size={24} className="text-indigo-600" />
                  <span className="text-sm font-extrabold text-slate-500">{tr('Mary’s Wallet Now:', 'मैरी के पास बचे पैसे:', 'મેરીના પાકીટમાં અત્યારે:')}</span>
                  <span className="text-3xl sm:text-4xl font-black text-slate-900 tabular-nums">₹{curWallet.toLocaleString()}</span>
                </motion.div>

                {/* Active Story Caption (Big Open Text, Zero Card Frame) */}
                <AnimatePresence mode="wait">
                  <motion.h2
                    key={tripStep}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 text-center max-w-4xl leading-tight"
                  >
                    {tripStep === 0
                      ? tr('Starts in Kolkata with ₹12,540!', 'कोलकाता से ₹12,540 के साथ शुरू!', 'કોલકાતાથી ₹12,540 સાથે શરૂ!')
                      : tripStep === 1
                        ? tr('On the way to Varanasi, spends ₹3,275 on food!', 'वाराणसी जाते समय खाने पर ₹3,275 खर्च किए!', 'વારાણસી જતાં જમવામાં ₹3,275 ખર્ચ્યા!')
                        : tripStep === 2
                          ? tr('Uncle gives Mary a ₹4,900 gift in Varanasi! (+ ₹4,900)', 'वाराणसी में चाचा जी ने ₹4,900 का उपहार दिया! (+ ₹4,900)', 'વારાણસીમાં કાકાએ ₹4,900 ની ભેટ આપી! (+ ₹4,900)')
                          : tripStep === 3
                            ? tr('Buys train ticket to Delhi for ₹2,645!', 'दिल्ली के ट्रेन टिकट पर ₹2,645 खर्च हुए!', 'દિલ્હીની ટ્રેન ટિકિટ ₹2,645 ની લીધી!')
                            : tr('Buys gifts in Delhi market for ₹1,275! Now let’s check total!', 'दिल्ली बाज़ार में ₹1,275 की खरीदारी की! चलो कुल गिनें!', 'દિલ્હી બજારમાં ₹1,275 ની ખરીદી કરી! ચાલો ગણીએ!')}
                  </motion.h2>
                </AnimatePresence>

                {/* Smooth Open Animated Train Track Strip */}
                <div className="w-full max-w-4xl pt-6 relative">
                  {/* Track Line */}
                  <div className="h-2.5 rounded-full bg-slate-300/80 overflow-hidden mx-6">
                    <motion.div
                      animate={{ width: `${(tripStep / 4) * 100}%` }}
                      transition={{ duration: 0.65, ease: 'easeOut' }}
                      className="h-full bg-gradient-to-r from-sky-500 via-emerald-500 to-indigo-600"
                    />
                  </div>

                  {/* Moving Train Icon riding smoothly along track */}
                  <motion.div
                    animate={{ left: `${Math.min(92, Math.max(4, (tripStep / 4) * 88 + 4))}%` }}
                    transition={{ type: 'spring', stiffness: 80, damping: 16 }}
                    className="absolute -top-2 -translate-x-1/2 w-12 h-12 rounded-full bg-indigo-600 text-white shadow-lg flex items-center justify-center"
                  >
                    <Train size={22} />
                  </motion.div>

                  {/* 5 Open Milestone Pins */}
                  <div className="grid grid-cols-5 gap-2 mt-5 text-center">
                    {[
                      { icon: <Wallet size={16} />, label: tr('Kolkata', 'कोलकाता', 'કોલકાતા'), val: '₹12,540', plus: true },
                      { icon: <Utensils size={16} />, label: tr('Food', 'खाना', 'જમવાનું'), val: '−₹3,275', plus: false },
                      { icon: <Gift size={16} />, label: tr('Uncle Gift', 'उपहार', 'ભેટ'), val: '+₹4,900', plus: true },
                      { icon: <Train size={16} />, label: tr('Ticket', 'टिकट', 'ટિકિટ'), val: '−₹2,645', plus: false },
                      { icon: <ShoppingBag size={16} />, label: tr('Delhi', 'दिल्ली', 'દિલ્હી'), val: '−₹1,275', plus: false },
                    ].map((st, idx) => {
                      const active = tripStep >= idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          data-no-tap="true"
                          onClick={() => setTripStep(idx)}
                          className={`flex flex-col items-center gap-1 cursor-pointer transition ${
                            active ? 'opacity-100 scale-100' : 'opacity-35 scale-95'
                          }`}
                        >
                          <span
                            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm ${
                              tripStep === idx
                                ? 'bg-slate-900 text-white ring-4 ring-indigo-200'
                                : st.plus
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-rose-500 text-white'
                            }`}
                          >
                            {st.icon}
                          </span>
                          <span className="text-xs sm:text-sm font-extrabold text-slate-800">{st.label}</span>
                          <span
                            className={`text-sm sm:text-base font-black tabular-nums ${
                              st.plus ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {st.val}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: Interactive Q2 Solver (Clean Open Layout — No Heavy Card Borders!) */}
          {stage === 2 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-5 w-full">
                <span className="px-3.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-sm font-extrabold">
                  {tr('Solve Q2 · Money In − Money Spent', 'प्र.2 हल करें · कुल आया − कुल खर्च', 'પ્ર.2 ઉકેલો · કુલ આવક − કુલ ખર્ચ')}
                </span>

                <div className="w-full space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div className="text-lg sm:text-2xl font-black text-emerald-800 tabular-nums">
                      1. {tr('Total IN:', 'कुल आया:', 'કુલ આવક:')} 12,540 + 4,900 =
                    </div>
                    {renderMultiBox('q2-in', s2InOk, Boolean(checkedStages[2]))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div className="text-lg sm:text-2xl font-black text-rose-800 tabular-nums">
                      2. {tr('Total SPENT:', 'कुल खर्च:', 'કુલ ખર્ચ:')} 3,275 + 2,645 + 1,275 =
                    </div>
                    {renderMultiBox('q2-out', s2OutOk, Boolean(checkedStages[2]))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
                    <div className="text-lg sm:text-2xl font-black text-indigo-900 tabular-nums">
                      3. {tr('Money LEFT (IN − SPENT):', 'बचा पैसा (आया − खर्च):', 'બાકી પૈસા (આવક − ખર્ચ):')}
                    </div>
                    {renderMultiBox('q2-left', s2LeftOk, Boolean(checkedStages[2]))}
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
                  {((boxDigits['q2-in']?.length ?? 0) > 0 ||
                    (boxDigits['q2-out']?.length ?? 0) > 0 ||
                    (boxDigits['q2-left']?.length ?? 0) > 0) &&
                    !s2AllRight && (
                      <button
                        type="button"
                        onClick={() => setCheckedStages((p) => ({ ...p, 2: true }))}
                        className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                      >
                        <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                      </button>
                    )}

                  {((boxDigits['q2-in']?.length ?? 0) > 0 ||
                    (boxDigits['q2-out']?.length ?? 0) > 0 ||
                    (boxDigits['q2-left']?.length ?? 0) > 0 ||
                    checkedStages[2]) && (
                    <button
                      type="button"
                      onClick={() => resetCurrentStage(2)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {s2AllRight && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base">
                        <Sparkles size={16} /> ₹10,245!
                      </span>
                      <button
                        type="button"
                        onClick={next}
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

          {/* STAGE 3: School Council Story (/images/school-council.jpg — Un-boxed Step-by-Step Story!) */}
          {stage === 3 && (
            <div className="absolute inset-0 z-10 flex flex-col justify-between overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/school-council.jpg`}
                alt="School students buying maths lab games, books and sports gear"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent" />

              <div className="relative z-10 flex-1 flex flex-col justify-center px-7 sm:px-14 lg:px-20 max-w-3xl gap-5 pt-10">
                <span className="self-start px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 text-sm font-extrabold">
                  {tr('Q3 · School Council Shopping', 'प्र.3 · स्कूल के लिए खरीदारी', 'પ્ર.3 · શાળા માટે ખરીદી')}
                </span>

                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
                  {schoolStoryStep === 0
                    ? tr('The students raised ₹70,500! Now they want to buy 3 things…', 'बच्चों ने ₹70,500 इकट्ठा किए! अब वे 3 चीज़ें खरीदना चाहते हैं…', 'બાળકોએ ₹70,500 ભેગા કર્યા! હવે 3 વસ્તુ ખરીદવી છે…')
                    : schoolStoryStep === 1
                      ? tr('Let’s round the prices to EASY numbers first!', 'पहले कीमतों को आसान संख्याओं में सोचें!', 'પહેલાં કિંમતને સરળ સંખ્યામાં વિચારીએ!')
                      : tr('40,000 + 10,000 + 20,000 = ₹70,000 — It fits inside ₹70,500!', '40,000 + 10,000 + 20,000 = ₹70,000 — हाँ, पैसे पूरे हो जाएँगे!', '40,000 + 10,000 + 20,000 = ₹70,000 — હા, પૈસા પૂરા થશે!')}
                </h2>

                <div className="space-y-2.5 text-lg sm:text-2xl font-black text-slate-800 tabular-nums">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-900 text-sm font-extrabold">{tr('Maths Games', 'मैथ्स खेल', 'ગણિત રમતો')}</span>
                    <span>₹39,785</span>
                    {schoolStoryStep >= 1 && <span className="text-amber-700 font-extrabold">→ ≈ ₹40,000</span>}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-violet-100 text-violet-900 text-sm font-extrabold">{tr('Books', 'किताबें', 'પુસ્તકો')}</span>
                    <span>₹9,545</span>
                    {schoolStoryStep >= 1 && <span className="text-amber-700 font-extrabold">→ ≈ ₹10,000</span>}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-900 text-sm font-extrabold">{tr('Sports Kit', 'खेल सामान', 'રમતગમત')}</span>
                    <span>₹19,548</span>
                    {schoolStoryStep >= 1 && <span className="text-amber-700 font-extrabold">→ ≈ ₹20,000</span>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 4: Interactive Q3 Exact Solver (Clean Open UI + Cartoon Calculator) */}
          {stage === 4 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-5 w-full">
                <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 text-sm font-extrabold">
                  {tr('Check Exact Total · Q3 (Budget: ₹70,500)', 'सही खर्च जाँचें · प्र.3 (बजट: ₹70,500)', 'સાચો ખર્ચ તપાસો · પ્ર.3 (બજેટ: ₹70,500)')}
                </span>

                <div className="w-full space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <span className="text-lg sm:text-xl font-black text-slate-900">
                      (a) {tr('Is ₹70,500 enough? (Guess):', '(a) क्या ₹70,500 पर्याप्त हैं? (अंदाज़ा):', '(a) શું ₹70,500 પૂરતા છે? (અંદાજ):')}
                    </span>
                    <div className="flex gap-2">
                      {(['yes', 'no'] as const).map((ans) => {
                        const sel = q3Estimate === ans;
                        const cls = !sel
                          ? 'bg-slate-100 border-slate-300 text-slate-700'
                          : !checkedStages[4]
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : ans === 'yes'
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-rose-500 border-rose-500 text-white';
                        return (
                          <button
                            key={ans}
                            type="button"
                            onClick={() => {
                              setCheckedStages((p) => ({ ...p, 4: false }));
                              setQ3Estimate(ans);
                            }}
                            className={`px-5 py-2 rounded-full border-2 text-base font-black cursor-pointer transition ${cls}`}
                          >
                            {ans === 'yes' ? tr('Yes!', 'हाँ!', 'હા!') : tr('No', 'नहीं', 'ના')}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
                    <span className="text-lg sm:text-xl font-black text-indigo-900 tabular-nums">
                      (b) ₹39,785 + ₹9,545 + ₹19,548 =
                    </span>
                    {renderMultiBox('q3-sum', s4SumOk, Boolean(checkedStages[4]))}
                  </div>
                </div>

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
                  {((boxDigits['q3-sum']?.length ?? 0) > 0 && q3Estimate !== null) && !s4AllRight && (
                    <button
                      type="button"
                      onClick={() => setCheckedStages((p) => ({ ...p, 4: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {((boxDigits['q3-sum']?.length ?? 0) > 0 || q3Estimate !== null || checkedStages[4]) && (
                    <button
                      type="button"
                      onClick={() => resetCurrentStage(4)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {s4AllRight && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base">
                        <Sparkles size={16} /> ₹68,878 &lt; ₹70,500 ✓
                      </span>
                      <button
                        type="button"
                        onClick={next}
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

          {/* STAGE 5: Factory Truck Story (/images/factory-truck.jpg — Animated Load Capacity Progress!) */}
          {stage === 5 && (
            <div className="absolute inset-0 z-10 flex flex-col justify-between overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/factory-truck.jpg`}
                alt="Cargo truck loaded with cement and steel at factory"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/78 to-transparent" />

              <div className="relative z-10 flex-1 flex flex-col justify-center px-7 sm:px-14 lg:px-20 max-w-3xl gap-5 pt-10">
                <span className="self-start px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-sm font-extrabold inline-flex items-center gap-1.5">
                  <Truck size={16} /> {tr('Q4 · Factory Truck Story', 'प्र.4 · फ़ैक्ट्री का ट्रक', 'પ્ર.4 · ફેક્ટરીની ટ્રક')}
                </span>

                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
                  {truckStoryStep === 0
                    ? tr('This big truck can carry 8,250 kg total weight!', 'यह बड़ा ट्रक कुल 8,250 किग्रा वज़न उठा सकता है!', 'આ મોટી ટ્રક કુલ 8,250 કિગ્રા વજન ઉપાડી શકે છે!')
                    : truckStoryStep === 1
                      ? tr('First, workers load 3,675 kg Cement + 2,850 kg Steel!', 'पहले इसमें 3,675 किग्रा सीमेंट और 2,850 किग्रा स्टील लादते हैं!', 'પહેલાં તેમાં 3,675 કિગ્રા સિમેન્ટ અને 2,850 કિગ્રા સ્ટીલ ભરે છે!')
                      : tr('Look! There is STILL space left at the back! Let’s calculate!', 'देखो! ट्रक में अभी भी थोड़ी खाली जगह बची है! चलो गिनें!', 'જુઓ! ટ્રકમાં હજુ થોડી ખાલી જગ્યા બાકી છે! ચાલો ગણીએ!')}
                </h2>

                {/* Open Sleek Capacity Bar (Zero Clunky Box Borders!) */}
                <div className="w-full max-w-lg space-y-2.5 pt-2">
                  <div className="w-full h-7 rounded-full bg-slate-200/90 overflow-hidden flex shadow-inner">
                    <motion.div
                      animate={{ width: truckStoryStep >= 1 ? '44.5%' : '0%' }}
                      transition={{ duration: 0.6 }}
                      className="h-full bg-amber-400 flex items-center justify-center text-xs font-black text-amber-950 overflow-hidden"
                    >
                      {truckStoryStep >= 1 && '3,675 kg'}
                    </motion.div>
                    <motion.div
                      animate={{ width: truckStoryStep >= 1 ? '34.5%' : '0%' }}
                      transition={{ duration: 0.6, delay: 0.15 }}
                      className="h-full bg-sky-500 flex items-center justify-center text-xs font-black text-white overflow-hidden"
                    >
                      {truckStoryStep >= 1 && '2,850 kg'}
                    </motion.div>
                    {truckStoryStep >= 2 && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex-1 h-full bg-emerald-100 flex items-center justify-center text-xs font-black text-emerald-800"
                      >
                        ? kg
                      </motion.div>
                    )}
                  </div>
                  <div className="flex justify-between text-sm font-black text-slate-700 tabular-nums">
                    <span>0 kg</span>
                    <span>{tr('Max Capacity:', 'अधिकतम क्षमता:', 'મહત્તમ ક્ષમતા:')} 8,250 kg</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 6: Interactive Q4 Solver (Open Layout + Cartoon Calculator) */}
          {stage === 6 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-5 w-full">
                <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-sm font-extrabold inline-flex items-center gap-1.5">
                  <Truck size={15} /> {tr('Solve Q4 · Cement 3,675 kg + Steel 2,850 kg (Max 8,250 kg)', 'प्र.4 हल करें · सीमेंट 3,675 + स्टील 2,850 (अधिकतम 8,250)', 'પ્ર.4 ઉકેલો · સિમેન્ટ + સ્ટીલ (કુલ 8,250 કિગ્રા)')}
                </span>

                <div className="w-full space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <span className="text-lg sm:text-xl font-black text-sky-900 tabular-nums">
                      (a) {tr('Total Loaded (3,675 + 2,850):', 'कुल लदा वज़न (3,675 + 2,850):', 'કુલ ભરેલું વજન:')}
                    </span>
                    {renderMultiBox('q4-loaded', s6LoadOk, Boolean(checkedStages[6]))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
                    <span className="text-lg sm:text-xl font-black text-emerald-900 tabular-nums">
                      (b) {tr('Space Left (8,250 − Loaded):', 'खाली जगह (8,250 − लदा वज़न):', 'બાકી જગ્યા (8,250 − ભરેલું):')}
                    </span>
                    {renderMultiBox('q4-left', s6LeftOk, Boolean(checkedStages[6]))}
                  </div>
                </div>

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
                  {((boxDigits['q4-loaded']?.length ?? 0) > 0 || (boxDigits['q4-left']?.length ?? 0) > 0) && !s6AllRight && (
                    <button
                      type="button"
                      onClick={() => setCheckedStages((p) => ({ ...p, 6: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {((boxDigits['q4-loaded']?.length ?? 0) > 0 || (boxDigits['q4-left']?.length ?? 0) > 0 || checkedStages[6]) && (
                    <button
                      type="button"
                      onClick={() => resetCurrentStage(6)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {s6AllRight && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base">
                        <Sparkles size={16} /> 6,525 kg &amp; 1,725 kg!
                      </span>
                      <button
                        type="button"
                        onClick={next}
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
