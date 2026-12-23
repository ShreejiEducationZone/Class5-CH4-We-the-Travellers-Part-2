import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Award, Check, Delete, Factory, Landmark, RotateCcw, Trophy, X } from 'lucide-react';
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

interface MelaDistrict {
  id: string;
  name: string;
  hi: string;
  gu: string;
  printed: number;
  attended: number;
  status: 'extra' | 'short';
  diff: number;
}

const MELA_DISTRICTS: MelaDistrict[] = [
  { id: 'chittoor', name: 'Chittoor, A.P.', hi: 'चित्तूर (आं.प्र.)', gu: 'ચિત્તૂર (આં.પ્ર.)', printed: 18225, attended: 18104, status: 'extra', diff: 121 },
  { id: 'jaunpur', name: 'Jaunpur, U.P.', hi: 'जौनपुर (उ.प्र.)', gu: 'જૌનપુર (ઉ.પ્ર.)', printed: 19043, attended: 19265, status: 'short', diff: 222 },
  { id: 'raigad', name: 'Raigad, Maharashtra', hi: 'रायगढ़ (महाराष्ट्र)', gu: 'રાયગઢ (મહારાષ્ટ્ર)', printed: 20863, attended: 19974, status: 'extra', diff: 889 },
];

interface CalcProblem {
  id: string;
  tag: string;
  op: '+' | '−';
  a: number;
  b: number;
  ans: number;
}

// All 9 Q1 Addition + All 9 Q2 Subtraction from NCERT p.56 verbatim
const ADD_PROBLEMS: CalcProblem[] = [
  { id: 'a1', tag: '1(a)', op: '+', a: 2009, b: 7388, ans: 9397 },
  { id: 'a2', tag: '1(b)', op: '+', a: 26444, b: 71111, ans: 97555 },
  { id: 'a3', tag: '1(c)', op: '+', a: 777, b: 888, ans: 1665 },
  { id: 'a4', tag: '1(d)', op: '+', a: 1234, b: 1234, ans: 2468 },
  { id: 'a5', tag: '1(e)', op: '+', a: 56, b: 56789, ans: 56845 },
  { id: 'a6', tag: '1(f)', op: '+', a: 777, b: 77777, ans: 78554 },
  { id: 'a7', tag: '1(g)', op: '+', a: 5922, b: 9221, ans: 15143 },
  { id: 'a8', tag: '1(h)', op: '+', a: 4321, b: 8765, ans: 13086 },
  { id: 'a9', tag: '1(i)', op: '+', a: 50050, b: 55000, ans: 105050 },
];

const SUB_PROBLEMS: CalcProblem[] = [
  { id: 's1', tag: '2(a)', op: '−', a: 458, b: 226, ans: 232 },
  { id: 's2', tag: '2(b)', op: '−', a: 7777, b: 4449, ans: 3328 },
  { id: 's3', tag: '2(c)', op: '−', a: 65447, b: 47299, ans: 18148 },
  { id: 's4', tag: '2(d)', op: '−', a: 1234, b: 123, ans: 1111 },
  { id: 's5', tag: '2(e)', op: '−', a: 12345, b: 1234, ans: 11111 },
  { id: 's6', tag: '2(f)', op: '−', a: 56789, b: 56, ans: 56733 },
  { id: 's7', tag: '2(g)', op: '−', a: 87326, b: 11111, ans: 76215 },
  { id: 's8', tag: '2(h)', op: '−', a: 878, b: 52, ans: 826 },
  { id: 's9', tag: '2(i)', op: '−', a: 749, b: 222, ans: 527 },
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

// Stages (Grand Finale — Math Metric Mela & Let Us Do Q1–Q5!):
// 0: Festive Hero Backdrop (/images/math-mela-finale.jpg) + Typewriter Intro
// 1: Math Metric Mela District Certificate Counter (Chittoor, Jaunpur, Raigad)
// 2: Let Us Do Q1 (Add 9 sums) & Q2 (Subtract 9 sums) with Right-Wall Stacked Align View
// 3: Real-Life Stories Q3 (Ambrish ₹92,375 Savings) & Q4 (Factory 54k vs 85.3k)
// 4: Q5 Cricket Star Comparison (Virat 27,599 vs Sachin +6,758 = 34,357!) + Chapter Graduation Celebration!
const TOTAL_STEPS = 5;

export const Page14: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { prevTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const heroTitle = tr(
    'Math Metric Mela — Grand Finale!',
    'गणित मेला — अंतिम और शानदार अभ्यास!',
    'ગણિત મેળો — અંતિમ મહાવરો!'
  );
  const [typedChars, setTypedChars] = useState(0);
  const [heroSub, setHeroSub] = useState(0);

  // Stage 1: Mela district idx + status pick + diff digits
  const [distIdx, setDistIdx] = useState(0);
  const [distStatusPick, setDistStatusPick] = useState<Record<string, 'extra' | 'short' | null>>({});

  // Stage 2: Q1 (add) & Q2 (sub) tabs + idx
  const [calcMode, setCalcMode] = useState<'add' | 'sub'>('add');
  const [calcIdx, setCalcIdx] = useState(0);

  // Stage 3: Story tab ('q3' Ambrish | 'q4' Factory) + Ambrish enough pick
  const [storyTab, setStoryTab] = useState<'q3' | 'q4'>('q3');
  const [ambrishEnough, setAmbrishEnough] = useState<'yes' | 'no' | null>(null);

  // Shared Multi-Digit Box State across Stages 1..4
  const [boxDigits, setBoxDigits] = useState<Record<string, number[]>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [activeBox, setActiveBox] = useState<string>('chittoor');
  const [graduated, setGraduated] = useState(false);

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

  // Stage 1 derived
  const curDist = MELA_DISTRICTS[distIdx];
  const distStatusOk = distStatusPick[curDist.id] === curDist.status;
  const distDiffOk = getNum(curDist.id) === curDist.diff;
  const distChecked = Boolean(checkedMap[curDist.id]);
  const distRight = distChecked && distStatusOk && distDiffOk;

  // Stage 2 derived
  const calcList = calcMode === 'add' ? ADD_PROBLEMS : SUB_PROBLEMS;
  const curCalc = calcList[calcIdx];
  const calcChecked = Boolean(checkedMap[curCalc.id]);
  const calcRight = calcChecked && getNum(curCalc.id) === curCalc.ans;

  // Stage 3 derived
  const q3CostOk = getNum('q3-cost') === 62873;
  const q3LeftOk = getNum('q3-left') === 29502;
  const q3Checked = Boolean(checkedMap['q3']);
  const q3Right = q3Checked && ambrishEnough === 'yes' && q3CostOk && q3LeftOk;

  const q4Checked = Boolean(checkedMap['q4']);
  const q4Right = q4Checked && getNum('q4-more') === 31300;

  // Stage 4 derived
  const q5Checked = Boolean(checkedMap['q5']);
  const q5Right = q5Checked && getNum('q5-sachin') === 34357;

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
    }, 25);
    return () => window.clearInterval(id);
  }, [heroTitle]);

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    dragRef.current = null;
    setDragDigit(null);
    if (stage === 1) setActiveBox(curDist.id);
    else if (stage === 2) setActiveBox(curCalc.id);
    else if (stage === 3) setActiveBox(storyTab === 'q3' ? 'q3-cost' : 'q4-more');
    else if (stage === 4) setActiveBox('q5-sachin');
  }, [stage, curDist.id, curCalc.id, storyTab]);

  useEffect(() => {
    stopTimer();
    if (stage === 0) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 1) {
      setMascot(
        distRight ? 'dance' : 'curious',
        distRight
          ? tr(`Spot on! ${curDist.diff} certificates ${curDist.status === 'extra' ? 'extra' : 'short'} in ${curDist.name}!`, `बिल्कुल सही! ${curDist.diff} प्रमाणपत्र ${curDist.status === 'extra' ? 'अतिरिक्त' : 'कम'} हैं!`, `બિલકુલ સાચું! ${curDist.diff} પ્રમાણપત્ર!`)
          : tr('Compare Certificates Printed vs Students Attended, then find the difference!', 'छपे प्रमाणपत्र और आए हुए बच्चों की तुलना करें, फिर अंतर निकालें!', 'છપાયેલા પ્રમાણપત્ર અને વિદ્યાર્થીઓની સંખ્યા સરખાવી તફાવત શોધો!')
      );
    } else if (stage === 2) {
      setMascot(
        calcRight ? 'dance' : 'happy',
        calcRight
          ? tr(`Awesome! ${curCalc.a.toLocaleString()} ${curCalc.op} ${curCalc.b.toLocaleString()} = ${curCalc.ans.toLocaleString()}!`, `शानदार! बिल्कुल सही उत्तर = ${curCalc.ans.toLocaleString()}!`, `અદ્ભુત! સાચો જવાબ = ${curCalc.ans.toLocaleString()}!`)
          : tr('Notice the Right-Wall alignment! Use the Yellow Calculator if needed, then Check!', 'दाईं दीवार से सटाकर हल करें! मदद के लिए पीला कैलकुलेटर साथ है!', 'જમણી દિવાલ પર ગોઠવી ગણો — પીળો કેલ્ક્યુલેટર પણ વાપરી શકો છો!')
      );
    } else if (stage === 3) {
      setMascot(
        q3Right || q4Right ? 'dance' : 'curious',
        storyTab === 'q3'
          ? tr('Add Cow + Goat + Machine first, then subtract from ₹92,375 savings!', 'पहले गाय + बकरी + मशीन का खर्च जोड़ें, फिर ₹92,375 बचत में से घटाएँ!', 'પહેલાં ગાય + બકરી + મશીનનો ખર્ચ ઉમેરો, પછી ₹92,375 માંથી બાદ કરો!')
          : tr('Order is 85,300 and Factory made 54,000 today — how many MORE needed?', 'ऑर्डर 85,300 का है और 54,000 बने हैं — कितने और बनाने हैं?', 'ઓર્ડર 85,300 નો છે અને 54,000 બન્યા — હજુ કેટલા વધુ જોઈએ?')
      );
    } else if (stage === 4) {
      setMascot(
        q5Right || graduated ? 'dance' : 'curious',
        q5Right || graduated
          ? tr('HURRAY! You mastered Chapter 4 — We the Travellers II! Gold Champion!', 'बधाई हो! तुमने पूरा अध्याय 4 जीत लिया! गोल्ड चैंपियन!', 'અભિનંદન! તમે આખો પ્રકરણ 4 સર કર્યો! ગોલ્ડ ચેમ્પિયન!')
          : tr('Careful! Virat has LESS than Sachin — so Sachin scored MORE! Add 27,599 + 6,758!', 'ध्यान दो! विराट के रन सचिन से कम हैं — मतलब सचिन के रन ज़्यादा हैं! दोनों जोड़ो!', 'ધ્યાન આપો! વિરાટના રન સચિનથી ઓછા છે — એટલે સચિનના રન વધુ! બંને ઉમેરો!')
      );
    }
  }, [stage, distRight, curDist, calcRight, curCalc, storyTab, q3Right, q4Right, q5Right, graduated, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === 4 && (q5Right || graduated)) {
      markCompleted('page-14');
    }
  }, [stage, q5Right, graduated, markCompleted]);

  const appendDigit = (boxKey: string, val: number) => {
    const checkKey = boxKey.startsWith('q3-') ? 'q3' : boxKey === 'q4-more' ? 'q4' : boxKey === 'q5-sachin' ? 'q5' : boxKey;
    setCheckedMap((p) => ({ ...p, [checkKey]: false }));
    setBoxDigits((prev) => {
      const arr = prev[boxKey] ?? [];
      if (arr.length >= 6) return prev;
      return { ...prev, [boxKey]: [...arr, val] };
    });
  };

  const removeDigitAt = (boxKey: string, idx: number) => {
    const checkKey = boxKey.startsWith('q3-') ? 'q3' : boxKey === 'q4-more' ? 'q4' : boxKey === 'q5-sachin' ? 'q5' : boxKey;
    setCheckedMap((p) => ({ ...p, [checkKey]: false }));
    setBoxDigits((prev) => ({
      ...prev,
      [boxKey]: (prev[boxKey] ?? []).filter((_, i) => i !== idx),
    }));
    setActiveBox(boxKey);
  };

  const handlerRef = useRef({ activeBox, appendDigit, removeDigitAt });
  handlerRef.current = { activeBox, appendDigit, removeDigitAt };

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

      const { activeBox: actNow, appendDigit: addD, removeDigitAt: rmD } = handlerRef.current;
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
    stage === 1
      ? tr(`Subtract larger − smaller for ${curDist.name}!`, `${curDist.name} में बड़ी संख्या में से छोटी संख्या घटाएँ!`, `${curDist.name} માં મોટી સંખ્યામાંથી નાની બાદ કરો!`)
      : stage === 2
        ? `${curCalc.a.toLocaleString()} ${curCalc.op} ${curCalc.b.toLocaleString()}`
        : stage === 3
          ? storyTab === 'q3'
            ? '26,000 + 17,000 + 19,873 = 62,873 → 92,375 − 62,873!'
            : '85,300 − 54,000!'
          : '27,599 + 6,758!';

  const answerText =
    stage === 1
      ? `${curDist.diff} (${curDist.status === 'extra' ? 'Extra' : 'Short'})`
      : stage === 2
        ? `${curCalc.ans.toLocaleString()}`
        : stage === 3
          ? storyTab === 'q3'
            ? 'Cost ₹62,873 | Yes! | Left ₹29,502'
            : '31,300 nuts & bolts'
          : '34,357 runs';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-14');
      setGraduated(true);
    }
  };

  const back = () => {
    if (stage === 4 && graduated) {
      setGraduated(false);
      return;
    }
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const handleSingleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 0) {
      if (heroSub < 1) setHeroSub(1);
      else next();
      return;
    }
    if (stage === 1 && distIdx < MELA_DISTRICTS.length - 1) {
      setDistIdx((i) => i + 1);
      return;
    }
    if (stage === 2) {
      if (calcIdx < calcList.length - 1) setCalcIdx((i) => i + 1);
      else if (calcMode === 'add') {
        setCalcMode('sub');
        setCalcIdx(0);
      } else next();
      return;
    }
    if (stage === 3 && storyTab === 'q3') {
      setStoryTab('q4');
      return;
    }
    next();
  };

  const handleDoubleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 0 && heroSub > 0) {
      setHeroSub(0);
      return;
    }
    if (stage === 1 && distIdx > 0) {
      setDistIdx((i) => i - 1);
      return;
    }
    if (stage === 2) {
      if (calcIdx > 0) setCalcIdx((i) => i - 1);
      else if (calcMode === 'sub') {
        setCalcMode('add');
        setCalcIdx(ADD_PROBLEMS.length - 1);
      } else back();
      return;
    }
    if (stage === 3 && storyTab === 'q4') {
      setStoryTab('q3');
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

  return (
    <div
      onClick={guardedRootTap}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`p14-s${stage}`}
          {...FADE}
          className={
            stage === 0
              ? 'w-full h-full relative flex flex-col justify-between'
              : 'w-full max-w-[1440px] mx-auto flex-1 flex flex-col justify-between gap-4'
          }
        >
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
              hideHelpers={stage === 0}
            />
          </div>

          {/* STAGE 0: Festive Math Metric Mela Hero Backdrop */}
          {stage === 0 && (
            <div className="absolute inset-0 z-10 flex flex-col justify-between overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/math-mela-finale.jpg`}
                alt="Math Metric Mela festive school celebration"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/75 to-transparent" />

              <div className="relative z-10 flex-1 flex flex-col justify-center px-7 sm:px-14 lg:px-20 max-w-3xl gap-5 pt-10">
                <span className="self-start inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-100/95 text-amber-950 text-sm font-extrabold">
                  <Award size={16} /> {tr('Grand Finale · Page 56', 'अंतिम पड़ाव · गणित मेला', 'અંતિમ પડાવ · ગણિત મેળો')}
                </span>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {heroTitle.slice(0, typedChars)}
                  <span className="inline-block w-1 h-9 sm:h-12 bg-amber-600 ml-1 align-middle animate-pulse" />
                </h1>

                {heroSub >= 1 && (
                  <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-lg sm:text-2xl font-bold text-slate-800 leading-snug">
                    {tr(
                      'Check district Mela certificates, master 18 rapid sums, and win the Chapter 4 Gold Trophy!',
                      'जिलों के मेला प्रमाणपत्र गिनें, अंतिम जोड़-घटाव हल करें और अध्याय 4 की गोल्ड ट्रॉफी जीतें!',
                      'જિલ્લાના પ્રમાણપત્રો ગણો, અંતિમ સરવાળા-બાદબાકી કરો અને ગોલ્ડ ટ્રોફી જીતો!'
                    )}
                  </motion.p>
                )}
              </div>
            </div>
          )}

          {/* STAGE 1: Math Metric Mela — District Certificate Counter */}
          {stage === 1 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4 w-full">
                <div className="flex flex-wrap gap-2">
                  {MELA_DISTRICTS.map((d, idx) => {
                    const ok = checkedMap[d.id] && distStatusPick[d.id] === d.status && getNum(d.id) === d.diff;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDistIdx(idx)}
                        className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-extrabold border-2 cursor-pointer inline-flex items-center gap-1 transition ${
                          idx === distIdx
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : ok
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                              : 'bg-white border-slate-300 text-slate-700'
                        }`}
                      >
                        {lang === 'hi' ? d.hi : lang === 'gu' ? d.gu : d.name} {ok && <Check size={13} />}
                      </button>
                    );
                  })}
                </div>

                {/* Open Visual Comparison Bars */}
                <div className="w-full space-y-2.5 pt-1">
                  <div className="flex items-center justify-between text-base sm:text-lg font-black">
                    <span className="text-sky-900">{tr('Certificates Printed:', 'छपे प्रमाणपत्र:', 'છપાયેલા પ્રમાણપત્ર:')}</span>
                    <span className="px-3.5 py-1 rounded-full bg-sky-100 text-sky-950 tabular-nums">{curDist.printed.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-3.5 rounded-full bg-slate-100 overflow-hidden">
                    <div style={{ width: `${(curDist.printed / 22000) * 100}%` }} className="h-full bg-sky-500 rounded-full" />
                  </div>

                  <div className="flex items-center justify-between text-base sm:text-lg font-black pt-1">
                    <span className="text-amber-900">{tr('Students Attended:', 'आए हुए छात्र:', 'હાજર વિદ્યાર્થીઓ:')}</span>
                    <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-950 tabular-nums">{curDist.attended.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-3.5 rounded-full bg-slate-100 overflow-hidden">
                    <div style={{ width: `${(curDist.attended / 22000) * 100}%` }} className="h-full bg-amber-500 rounded-full" />
                  </div>
                </div>

                {/* Question A: Sufficient? */}
                <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                  <span className="font-black text-slate-800">{tr('1. Were certificates enough?', '1. क्या प्रमाणपत्र पर्याप्त थे?', '1. શું પ્રમાણપત્ર પૂરતા હતા?')}</span>
                  <div className="flex gap-2">
                    {(['extra', 'short'] as const).map((opt) => {
                      const sel = distStatusPick[curDist.id] === opt;
                      const cls = !sel
                        ? 'bg-white border-slate-300 text-slate-700'
                        : !distChecked
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : opt === curDist.status
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-rose-500 border-rose-500 text-white';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setCheckedMap((p) => ({ ...p, [curDist.id]: false }));
                            setDistStatusPick((p) => ({ ...p, [curDist.id]: opt }));
                          }}
                          className={`px-4 py-1.5 rounded-full border-2 text-sm font-black cursor-pointer ${cls}`}
                        >
                          {opt === 'extra' ? tr('Yes (Extra)', 'हाँ (अतिरिक्त)', 'હા (વધારાના)') : tr('No (Short)', 'नहीं (कम पड़े)', 'ના (ઓછા પડ્યા)')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Question B: Exact Extra / Short */}
                <div className="w-full flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-slate-800">{tr('2. How many Extra / Short?', '2. कितने कम या ज़्यादा?', '2. કેટલા વધારાના / ઓછા?')}</span>
                  {renderMultiBox(curDist.id, distDiffOk, distChecked)}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                      style={{ touchAction: 'none' }}
                      className="w-10 h-10 rounded-xl bg-slate-100 border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-lg font-black text-indigo-900 cursor-grab active:cursor-grabbing"
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {distStatusPick[curDist.id] && (boxDigits[curDist.id]?.length ?? 0) > 0 && !distRight && (
                    <button
                      type="button"
                      onClick={() => setCheckedMap((p) => ({ ...p, [curDist.id]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {(distStatusPick[curDist.id] || (boxDigits[curDist.id]?.length ?? 0) > 0 || distChecked) && (
                    <button
                      type="button"
                      onClick={() => {
                        setCheckedMap((p) => ({ ...p, [curDist.id]: false }));
                        setDistStatusPick((p) => ({ ...p, [curDist.id]: null }));
                        setBoxDigits((p) => ({ ...p, [curDist.id]: [] }));
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border-2 border-slate-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {distRight && (
                    <button
                      type="button"
                      onClick={() => (distIdx < MELA_DISTRICTS.length - 1 ? setDistIdx((i) => i + 1) : next())}
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer"
                    >
                      {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <CartoonCalculator />
              </div>
            </div>
          )}

          {/* STAGE 2: Let Us Do Q1 (Add 9 sums) & Q2 (Subtract 9 sums) */}
          {stage === 2 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4 w-full">
                {/* Mode Toggle: Q1 Add vs Q2 Subtract */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCalcMode('add');
                      setCalcIdx(0);
                    }}
                    className={`px-4 py-1.5 rounded-full text-sm font-black border-2 cursor-pointer ${
                      calcMode === 'add' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    {tr('Q1 · Add (9)', 'प्र.1 · जोड़ (9)', 'પ્ર.1 · સરવાળા (9)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCalcMode('sub');
                      setCalcIdx(0);
                    }}
                    className={`px-4 py-1.5 rounded-full text-sm font-black border-2 cursor-pointer ${
                      calcMode === 'sub' ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    {tr('Q2 · Subtract (9)', 'प्र.2 · घटाव (9)', 'પ્ર.2 · બાદબાકી (9)')}
                  </button>
                </div>

                {/* Sum selector pills */}
                <div className="flex flex-wrap gap-1.5">
                  {calcList.map((p, idx) => {
                    const ok = checkedMap[p.id] && getNum(p.id) === p.ans;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setCalcIdx(idx)}
                        className={`px-3 py-1 rounded-full text-xs font-extrabold border cursor-pointer inline-flex items-center gap-1 ${
                          idx === calcIdx
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : ok
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                              : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {p.tag} {ok && <Check size={11} />}
                      </button>
                    );
                  })}
                </div>

                {/* Right-Wall Stacked View + Interactive Answer Box */}
                <div className="flex flex-wrap items-center gap-8 py-2">
                  <div className="inline-flex flex-col items-end font-mono text-3xl sm:text-4xl font-black text-slate-900 border-r-4 border-amber-400 pr-4 tabular-nums">
                    <div>{curCalc.a.toLocaleString()}</div>
                    <div className="flex items-center gap-3">
                      <span className={curCalc.op === '+' ? 'text-indigo-600' : 'text-rose-600'}>{curCalc.op}</span>
                      <span>{curCalc.b.toLocaleString()}</span>
                    </div>
                    <div className="w-full border-t-[3px] border-slate-800 mt-1 pt-2" />
                    {renderMultiBox(curCalc.id, calcRight, calcChecked)}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                      style={{ touchAction: 'none' }}
                      className="w-10 h-10 rounded-xl bg-slate-100 border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-lg font-black text-indigo-900 cursor-grab active:cursor-grabbing"
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {(boxDigits[curCalc.id]?.length ?? 0) > 0 && !calcRight && (
                    <button
                      type="button"
                      onClick={() => setCheckedMap((p) => ({ ...p, [curCalc.id]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {((boxDigits[curCalc.id]?.length ?? 0) > 0 || calcChecked) && (
                    <button
                      type="button"
                      onClick={() => {
                        setCheckedMap((p) => ({ ...p, [curCalc.id]: false }));
                        setBoxDigits((p) => ({ ...p, [curCalc.id]: [] }));
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border-2 border-slate-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {calcRight && (
                    <button
                      type="button"
                      onClick={handleSingleTap}
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer"
                    >
                      {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <CartoonCalculator />
              </div>
            </div>
          )}

          {/* STAGE 3: Word Stories Q3 (Ambrish Savings ₹92,375) & Q4 (Factory Nuts & Bolts 85,300) */}
          {stage === 3 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4 w-full">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStoryTab('q3')}
                    className={`px-4 py-1.5 rounded-full text-sm font-black border-2 cursor-pointer inline-flex items-center gap-1.5 ${
                      storyTab === 'q3' ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    <Landmark size={15} /> {tr('Q3 · Ambrish Savings', 'प्र.3 · अंबरीश की बचत', 'પ્ર.3 · અમરીશની બચત')} {q3Right && <Check size={13} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStoryTab('q4')}
                    className={`px-4 py-1.5 rounded-full text-sm font-black border-2 cursor-pointer inline-flex items-center gap-1.5 ${
                      storyTab === 'q4' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    <Factory size={15} /> {tr('Q4 · Nuts & Bolts', 'प्र.4 · नट और बोल्ट', 'પ્ર.4 · નટ-બોલ્ટ')} {q4Right && <Check size={13} />}
                  </button>
                </div>

                {storyTab === 'q3' ? (
                  <div className="w-full space-y-3">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                      {tr(
                        'Ambrish saved ₹92,375! He buys a Cow (₹26,000), Goat (₹17,000), & Milking Machine (₹19,873).',
                        'अंबरीश ने ₹92,375 बचाए! गाय ₹26,000, बकरी ₹17,000 और मशीन ₹19,873 में खरीदी।',
                        'અમરીશે ₹92,375 બચાવ્યા! ગાય ₹26,000, બકરી ₹17,000 અને મશીન ₹19,873 માં લીધું.'
                      )}
                    </h2>

                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                      <span className="font-black text-slate-800">{tr('1. Total Spent (₹):', '1. कुल खर्च (₹):', '1. કુલ ખર્ચ (₹):')}</span>
                      {renderMultiBox('q3-cost', q3CostOk, q3Checked)}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                      <span className="font-black text-slate-800">{tr('2. Enough money?', '2. क्या पैसे पर्याप्त हैं?', '2. શું પૈસા પૂરતા છે?')}</span>
                      <div className="flex gap-2">
                        {(['yes', 'no'] as const).map((ans) => (
                          <button
                            key={ans}
                            type="button"
                            onClick={() => {
                              setCheckedMap((p) => ({ ...p, q3: false }));
                              setAmbrishEnough(ans);
                            }}
                            className={`px-4 py-1.5 rounded-full border-2 font-black cursor-pointer ${
                              ambrishEnough !== ans
                                ? 'bg-white border-slate-300 text-slate-700'
                                : !q3Checked
                                  ? 'bg-indigo-600 border-indigo-600 text-white'
                                  : ans === 'yes'
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : 'bg-rose-500 border-rose-500 text-white'
                            }`}
                          >
                            {ans === 'yes' ? tr('Yes!', 'हाँ!', 'હા!') : tr('No', 'नहीं', 'ના')}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-black text-slate-800">{tr('3. Money Left (₹92,375 − Cost):', '3. बचे पैसे (₹92,375 − खर्च):', '3. બચેલા પૈસા (₹92,375 − ખર્ચ):')}</span>
                      {renderMultiBox('q3-left', q3LeftOk, q3Checked)}
                    </div>
                  </div>
                ) : (
                  <div className="w-full space-y-4">
                    <h2 className="text-xl sm:text-3xl font-black text-slate-900">
                      {tr(
                        'Factory makes 54,000 nuts & bolts per day. Order = 85,300! How many MORE needed?',
                        'फ़ैक्ट्री एक दिन में 54,000 नट-बोल्ट बनाती है। ऑर्डर 85,300 का है! कितने और चाहिए?',
                        'ફેક્ટરી રોજ 54,000 નટ-બોલ્ટ બનાવે છે. ઓર્ડર 85,300 નો છે! કેટલા વધુ જોઈએ?'
                      )}
                    </h2>
                    <div className="w-full h-5 rounded-full bg-slate-200 overflow-hidden">
                      <div style={{ width: '63%' }} className="h-full bg-sky-500" />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xl font-black text-indigo-900 tabular-nums">85,300 − 54,000 =</span>
                      {renderMultiBox('q4-more', q4Right, q4Checked)}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                      style={{ touchAction: 'none' }}
                      className="w-10 h-10 rounded-xl bg-slate-100 border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-lg font-black text-indigo-900 cursor-grab active:cursor-grabbing"
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {storyTab === 'q3' ? (
                    <>
                      {ambrishEnough && (boxDigits['q3-cost']?.length ?? 0) > 0 && (boxDigits['q3-left']?.length ?? 0) > 0 && !q3Right && (
                        <button
                          type="button"
                          onClick={() => setCheckedMap((p) => ({ ...p, q3: true }))}
                          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 text-white text-base font-extrabold shadow-md cursor-pointer"
                        >
                          <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCheckedMap((p) => ({ ...p, q3: false }));
                          setAmbrishEnough(null);
                          setBoxDigits((p) => ({ ...p, 'q3-cost': [], 'q3-left': [] }));
                        }}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border-2 border-slate-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                      >
                        <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                      </button>
                      {q3Right && (
                        <button
                          type="button"
                          onClick={() => setStoryTab('q4')}
                          className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer"
                        >
                          {tr('Next Q4', 'अगला प्र.4', 'આગળ પ્ર.4')} <ArrowRight size={17} />
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      {(boxDigits['q4-more']?.length ?? 0) > 0 && !q4Right && (
                        <button
                          type="button"
                          onClick={() => setCheckedMap((p) => ({ ...p, q4: true }))}
                          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 text-white text-base font-extrabold shadow-md cursor-pointer"
                        >
                          <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCheckedMap((p) => ({ ...p, q4: false }));
                          setBoxDigits((p) => ({ ...p, 'q4-more': [] }));
                        }}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border-2 border-slate-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                      >
                        <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                      </button>
                      {q4Right && (
                        <button
                          type="button"
                          onClick={next}
                          className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer"
                        >
                          {tr('Final Q5', 'अंतिम प्र.5', 'અંતિમ પ્ર.5')} <ArrowRight size={17} />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <CartoonCalculator />
              </div>
            </div>
          )}

          {/* STAGE 4: Q5 Virat vs Sachin Visual Bar + Chapter 4 Graduation Celebration! */}
          {stage === 4 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 pb-6">
              {!graduated ? (
                <>
                  <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4 w-full">
                    <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-950 text-sm font-extrabold">
                      {tr('Final Question · Q5 Cricket Runs', 'अंतिम प्रश्न · प्र.5 क्रिकेट रन', 'અંતિમ પ્રશ્ન · પ્ર.5 ક્રિકેટ રન')}
                    </span>

                    <h2 className="text-xl sm:text-3xl font-black text-slate-900">
                      {tr(
                        'Virat scored 27,599 runs — that is 6,758 LESS than Sachin! How many runs did Sachin score?',
                        'विराट ने 27,599 रन बनाए — जो सचिन से 6,758 रन कम हैं! सचिन ने कितने रन बनाए?',
                        'વિરાટે 27,599 રન કર્યા — જે સચિન કરતાં 6,758 ઓછા છે! સચિને કેટલા રન કર્યા?'
                      )}
                    </h2>

                    {/* Open Visual Comparison Bar (Prevents the "less = subtract" trap!) */}
                    <div className="w-full space-y-2 pt-1">
                      <div className="flex items-center gap-2 text-sm font-black">
                        <span className="w-16 text-sky-900">Virat:</span>
                        <div style={{ width: '68%' }} className="h-8 rounded-xl bg-sky-500 text-white px-3 flex items-center justify-end tabular-nums">
                          27,599
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-black">
                        <span className="w-16 text-emerald-900">Sachin:</span>
                        <div style={{ width: '68%' }} className="h-8 rounded-l-xl bg-sky-500 text-white px-3 flex items-center justify-end tabular-nums">
                          27,599
                        </div>
                        <div style={{ width: '20%' }} className="h-8 rounded-r-xl bg-amber-400 text-amber-950 px-2 flex items-center justify-center tabular-nums">
                          + 6,758
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <span className="text-xl sm:text-2xl font-black text-indigo-900 tabular-nums">
                        {tr('Sachin’s Runs:', 'सचिन के रन:', 'સચિનના રન:')}
                      </span>
                      {renderMultiBox('q5-sachin', q5Right, q5Checked)}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onPointerDown={(e) => startDigitDrag(d, 'tray', e)}
                          style={{ touchAction: 'none' }}
                          className="w-10 h-10 rounded-xl bg-slate-100 border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-lg font-black text-indigo-900 cursor-grab active:cursor-grabbing"
                        >
                          {d}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {(boxDigits['q5-sachin']?.length ?? 0) > 0 && !q5Right && (
                        <button
                          type="button"
                          onClick={() => setCheckedMap((p) => ({ ...p, q5: true }))}
                          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 text-white text-base font-extrabold shadow-md cursor-pointer"
                        >
                          <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setCheckedMap((p) => ({ ...p, q5: false }));
                          setBoxDigits((p) => ({ ...p, 'q5-sachin': [] }));
                        }}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border-2 border-slate-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                      >
                        <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                      </button>

                      {q5Right && (
                        <motion.button
                          initial={{ scale: 0.9 }}
                          animate={{ scale: 1 }}
                          type="button"
                          onClick={() => {
                            markCompleted('page-14');
                            setGraduated(true);
                          }}
                          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-amber-400 hover:bg-amber-500 border-2 border-amber-600 text-amber-950 text-base font-black shadow-lg cursor-pointer"
                        >
                          <Trophy size={18} /> {tr('Finish Chapter 4!', 'अध्याय 4 पूरा करें!', 'પ્રકરણ 4 પૂરું કરો!')}
                        </motion.button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-center">
                    <CartoonCalculator />
                  </div>
                </>
              ) : (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col md:flex-row items-center justify-center gap-10 py-6 text-center md:text-left"
                >
                  <Mascot3D mood="dance" width={285} height={300} />
                  <div className="max-w-xl space-y-4">
                    <span className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-amber-100 border border-amber-300 text-amber-950 font-black text-base">
                      <Trophy size={20} className="text-amber-600" /> {tr('Chapter 4 Champion!', 'अध्याय 4 चैंपियन!', 'પ્રકરણ 4 ચેમ્પિયન!')}
                    </span>
                    <h2 className="text-3xl sm:text-5xl font-black text-slate-900 leading-tight">
                      {tr(
                        'Congratulations! You finished We the Travellers—II!',
                        'बधाई हो! आपने "हम यात्री — II" पूरा सीख लिया!',
                        'અભિનંદન! તમે પ્રકરણ "અમે મુસાફરો — II" પૂરું કર્યું!'
                      )}
                    </h2>
                  </div>
                </motion.div>
              )}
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
