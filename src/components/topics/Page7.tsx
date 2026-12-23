import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Delete, MapPin, RotateCcw, Sparkles, X } from 'lucide-react';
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

const ROAD_LEGS = [
  { from: 'Delhi', to: 'Mumbai', km: 1600, hi: 'दिल्ली → मुंबई', gu: 'દિલ્હી → મુંબઈ', badge: 'Qutub Minar → Gateway' },
  { from: 'Mumbai', to: 'Goa', km: 590, hi: 'मुंबई → गोवा', gu: 'મુંબઈ → ગોવા', badge: 'Gateway → Goa Coast' },
  { from: 'Goa', to: 'Hyderabad', km: 670, hi: 'गोवा → हैदराबाद', gu: 'ગોવા → હૈદરાબાદ', badge: 'Goa → Charminar' },
  { from: 'Hyderabad', to: 'Puri', km: 1055, hi: 'हैदराबाद → पुरी', gu: 'હૈદરાબાદ → પુરી', badge: 'Charminar → Puri Temple' },
];

const Q3_NUMS = [
  { val: 4840, friendly: '≈ 5,000' },
  { val: 5205, friendly: '≈ 5,000' },
  { val: 6220, friendly: '≈ 6,000' },
  { val: 7095, friendly: '≈ 7,000' },
  { val: 8455, friendly: '≈ 8,500' },
];

interface ClosestTarget {
  id: string;
  tag: string;
  target: number;
  bestPair: [number, number];
  bestSum: number;
  hint: string;
}

const Q3_TARGETS: ClosestTarget[] = [
  {
    id: 'a',
    tag: '(a)',
    target: 10000,
    bestPair: [4840, 5205],
    bestSum: 10045,
    hint: '5,000 + 5,000 = 10,000',
  },
  {
    id: 'b',
    tag: '(b)',
    target: 15000,
    bestPair: [6220, 8455],
    bestSum: 14675,
    hint: '6,000 + 8,500 ≈ 14,500',
  },
  {
    id: 'c',
    tag: '(c)',
    target: 13000,
    bestPair: [4840, 8455],
    bestSum: 13295,
    hint: '≈ 5,000 + 8,500 (compare 4,840+8,455 vs 6,220+7,095!)',
  },
  {
    id: 'd',
    tag: '(d)',
    target: 16000,
    bestPair: [7095, 8455],
    bestSum: 15550,
    hint: 'Pick the 2 largest numbers (7,000 + 8,500)!',
  },
];

const toPaddedDigits = (num: number, cols: number): (number | null)[] => {
  const s = String(num);
  const pad = cols - s.length;
  return Array.from({ length: cols }, (_, i) => (i < pad ? null : Number(s[i - pad])));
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

/** Clean Interactive 5-City India Route Map SVG matching PDF p.48 */
const IndiaRoadTripMap: React.FC<{ tripStep: number }> = ({ tripStep }) => {
  const { tr } = useI18n();
  // Coordinates within 360x400 viewBox
  const stops = [
    { name: tr('Delhi', 'दिल्ली', 'દિલ્હી'), x: 145, y: 112 },
    { name: tr('Mumbai', 'मुंबई', 'મુંબઈ'), x: 88, y: 238 },
    { name: tr('Goa', 'गोवा', 'ગોવા'), x: 102, y: 288 },
    { name: tr('Hyderabad', 'हैदराबाद', 'હૈદરાબાદ'), x: 164, y: 256 },
    { name: tr('Puri', 'पुरी', 'પુરી'), x: 248, y: 218 },
  ];

  const legPaths = [
    'M 145,112 Q 92,168 88,238',
    'M 88,238 Q 92,265 102,288',
    'M 102,288 Q 134,282 164,256',
    'M 164,256 Q 214,244 248,218',
  ];

  const legLabels = [
    { x: 76, y: 175, text: '1,600 km' },
    { x: 52, y: 266, text: '590 km' },
    { x: 132, y: 306, text: '670 km' },
    { x: 222, y: 258, text: '1,055 km' },
  ];

  return (
    <div className="w-full max-w-[380px] p-3 rounded-3xl bg-sky-50/80 border-2 border-sky-200 shadow-xs select-none">
      <svg viewBox="0 0 360 390" className="w-full h-[310px] sm:h-[340px] overflow-visible">
        {/* Stylized India Peninsula Outline */}
        <path
          d="M 122 30 L 166 24 L 182 54 L 204 72 L 244 114 L 274 112 L 298 100 L 325 122 L 310 156 L 272 178 L 260 218 L 222 254 L 194 316 L 164 368 L 138 354 L 116 298 L 88 238 L 62 192 L 42 158 L 78 140 L 82 106 L 110 76 Z"
          fill="#FEF3C7"
          stroke="#D97706"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Faint Full Route Guide */}
        {legPaths.map((d, i) => (
          <path key={`bg-${i}`} d={d} fill="none" stroke="#CBD5E1" strokeWidth="4" strokeDasharray="6 5" />
        ))}

        {/* Active Animated Route Legs */}
        {legPaths.map((d, i) =>
          tripStep >= i + 1 ? (
            <motion.path
              key={`act-${i}`}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6 }}
              d={d}
              fill="none"
              stroke="#E11D48"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          ) : null
        )}

        {/* Distance Badges */}
        {legLabels.map((lbl, i) =>
          tripStep >= i + 1 ? (
            <motion.g key={`lbl-${i}`} initial={{ scale: 0 }} animate={{ scale: 1 }}>
              <rect x={lbl.x - 35} y={lbl.y - 12} width="70" height="22" rx="11" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2" />
              <text x={lbl.x} y={lbl.y + 3} textAnchor="middle" fill="#BE123C" fontSize="11.5" fontWeight="900">
                {lbl.text}
              </text>
            </motion.g>
          ) : null
        )}

        {/* 5 City Pins */}
        {stops.map((st, idx) => {
          const active = tripStep >= idx;
          return (
            <g key={idx}>
              <circle
                cx={st.x}
                cy={st.y}
                r={active ? 8 : 5}
                fill={idx === 0 ? '#2563EB' : active ? '#10B981' : '#94A3B8'}
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <text
                x={st.x + (idx === 1 || idx === 2 ? -12 : 12)}
                y={st.y + 4}
                textAnchor={idx === 1 || idx === 2 ? 'end' : 'start'}
                fill="#0F172A"
                fontSize="12"
                fontWeight="900"
              >
                {st.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// Stages:
// 0: Scenic Road Trip Hero (/images/roadtrip-india.jpg) + Nazrana Intro
// 1: Interactive 5-City India Route Map (Delhi -> Mumbai -> Goa -> Hyderabad -> Puri)
// 2: Interactive 4-Row Road Trip Total Addition (1,600 + 590 + 670 + 1,055 = 3,915 km) + 0-9 Drag Tray + Check + Reset + Cartoon Calculator
// 3: Q3 Concept Lesson ("Friendly Thousands" Rounding Trick for Closest Sum!)
// 4: Q3 Interactive Closest Sum Picker (a..d: 10,000, 15,000, 13,000, 16,000) + Reset + Check + Cartoon Calculator
const TOTAL_STEPS = 5;

export const Page7: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 0 hero typewriter
  const heroTitle = tr(
    'The Great Indian Road Trip & Closest Sums!',
    'भारत की महान सड़क यात्रा और करीबी जोड़!',
    'મહાન ભારત રોડ ટ્રીપ અને નજીકના સરવાળા!'
  );
  const [typedChars, setTypedChars] = useState(0);
  const [heroFactStep, setHeroFactStep] = useState(0);

  // Stage 1: 0..4 route steps
  const [tripStep, setTripStep] = useState(1);

  // Stage 2: Interactive Q2 4-row sum (1600 + 590 + 670 + 1055 = 3915)
  const [q2Slots, setQ2Slots] = useState<Record<string, number[]>>({});
  const [q2Checked, setQ2Checked] = useState(false);
  const [q2ActiveSlot, setQ2ActiveSlot] = useState<string>('ans-3');
  const [showTwoStepSplit, setShowTwoStepSplit] = useState(false);

  // Stage 3: Friendly Thousands Concept lesson (0..2)
  const [roundStep, setRoundStep] = useState(0);

  // Stage 4: Q3 Interactive Closest Sum Picker (a..d)
  const [q3Idx, setQ3Idx] = useState(0);
  const [q3Picks, setQ3Picks] = useState<Record<string, [number | null, number | null]>>({});
  const [q3CheckedMap, setQ3CheckedMap] = useState<Record<string, boolean>>({});
  const [q3ActiveSlot, setQ3ActiveSlot] = useState<0 | 1>(0);
  const [showFriendlyTags, setShowFriendlyTags] = useState(true);

  // Unified Ref-backed Drag & Drop (Handles both Stage 2 Digits & Stage 4 Q3 Number Cards!)
  interface DragPayload {
    kind: 'digit' | 'q3card';
    val: number;
    origin: string; // 'tray' | slotKey | 'q3-0' | 'q3-1'
    originIdx?: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    hover: string | null;
  }
  const [dragItem, setDragItem] = useState<DragPayload | null>(null);
  const dragRef = useRef<DragPayload | null>(null);
  const suppressTapUntilRef = useRef<number>(0);

  const q2SlotRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const q3SlotRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Q2 Derived state
  const q2Exp = [3, 9, 1, 5];
  const getQ2Arr = (key: string): number[] => q2Slots[key] ?? [];
  const evalQ2 = (arr: number[]): number | null => (arr.length > 0 ? Number(arr.join('')) : null);
  const q2AllRight =
    q2Checked && q2Exp.every((d, col) => evalQ2(getQ2Arr(`ans-${col}`)) === d);
  const q2AnyAns = [0, 1, 2, 3].some((c) => getQ2Arr(`ans-${c}`).length > 0);
  const q2HasAny = Object.values(q2Slots).some((a) => a.length > 0) || q2Checked;

  // Q3 Derived state
  const curTarget = Q3_TARGETS[q3Idx];
  const curPair = q3Picks[curTarget.id] ?? [null, null];
  const isQ3Checked = Boolean(q3CheckedMap[curTarget.id]);
  const pairSum =
    curPair[0] !== null && curPair[1] !== null ? curPair[0] + curPair[1] : null;
  const isPairBest = (pair: [number | null, number | null], targetObj: ClosestTarget): boolean => {
    if (pair[0] === null || pair[1] === null) return false;
    return Math.abs(pair[0] + pair[1] - targetObj.target) === Math.abs(targetObj.bestSum - targetObj.target);
  };
  const curQ3Right = isQ3Checked && isPairBest(curPair, curTarget);
  const allQ3Solved = Q3_TARGETS.every(
    (t) => q3CheckedMap[t.id] && isPairBest(q3Picks[t.id] ?? [null, null], t)
  );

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
    }, 26);
    return () => window.clearInterval(id);
  }, [heroTitle]);

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    setQ3ActiveSlot(0);
    dragRef.current = null;
    setDragItem(null);
  }, [stage, q3Idx]);

  useEffect(() => {
    stopTimer();
    if (stage <= 1) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 2) {
      setMascot(
        q2AllRight ? 'dance' : 'curious',
        q2AllRight
          ? tr('Awesome! Total road trip distance = 3,915 km!', 'शानदार! पूरी यात्रा की दूरी = 3,915 किमी!', 'અદ્ભુત! કુલ મુસાફરી = 3,915 કિમી!')
          : tr('Add from right to left (or try "2 Easy Pairs" + Yellow Calculator), then Check!', 'दाएँ से बाएँ जोड़ें (या कैलकुलेटर से मदद लें), फिर Check दबाएँ!', 'જમણેથી ડાબે ઉમેરો (અથવા કેલ્ક્યુલેટર વાપરો), પછી Check દબાવો!')
      );
    } else if (stage === 3) {
      setMascot(
        roundStep === 2 ? 'dance' : 'happy',
        tr('Round numbers to Friendly Thousands first — then estimating is super quick!', 'पहले संख्याओं को आसान हज़ारों (जैसे 5,000) में सोचो — अंदाज़ा लगाना एकदम आसान है!', 'પહેલાં સંખ્યાને સરળ હજાર (જેમ કે 5,000) માં વિચારો — અંદાજ સરળ બની જશે!')
      );
    } else if (stage === 4) {
      if (isQ3Checked) {
        setMascot(
          curQ3Right ? 'dance' : 'thinking',
          curQ3Right
            ? tr(`Spot on! ${curPair[0]!.toLocaleString()} + ${curPair[1]!.toLocaleString()} = ${pairSum!.toLocaleString()} is closest!`, `बिल्कुल सही! यह जोड़ी लक्ष्य के सबसे करीब है!`, `બિલકુલ સાચું! આ જોડી સૌથી નજીક છે!`)
            : tr(`Your sum is ${pairSum!.toLocaleString()} (${Math.abs(pairSum! - curTarget.target).toLocaleString()} away). Try another pair!`, `आपका जोड़ ${pairSum!.toLocaleString()} आया — कोई और जोड़ी आज़माएँ!`, `તમારો સરવાળો ${pairSum!.toLocaleString()} આવ્યો — બીજી જોડી અજમાવો!`)
        );
      } else {
        setMascot(
          'curious',
          tr('Pick 2 numbers using Friendly Thousands or test on the Calculator, then Check!', 'आसान हज़ार सोचकर 2 संख्याएँ चुनें, फिर Check Answer दबाएँ!', 'સરળ હજાર વિચારી 2 સંખ્યા મૂકો, પછી Check Answer દબાવો!')
        );
      }
    }
  }, [stage, q2AllRight, roundStep, isQ3Checked, curQ3Right, curPair, pairSum, curTarget.target, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === 4 && (curQ3Right || allQ3Solved)) {
      markCompleted('page-7');
    }
  }, [stage, curQ3Right, allQ3Solved, markCompleted]);

  // Q2 Digit slot mutations
  const appendQ2Digit = (slotKey: string, val: number) => {
    setQ2Checked(false);
    setQ2Slots((prev) => {
      const arr = prev[slotKey] ?? [];
      const nextArr = arr.length < 2 ? [...arr, val] : [arr[0], val];
      const next = { ...prev, [slotKey]: nextArr };
      if (slotKey.startsWith('ans-')) {
        const col = Number(slotKey.split('-')[1]);
        if (col > 0 && !(next[`ans-${col - 1}`]?.length)) {
          setQ2ActiveSlot(`ans-${col - 1}`);
        }
      }
      return next;
    });
  };

  const removeQ2Digit = (slotKey: string, idx: number) => {
    setQ2Checked(false);
    setQ2Slots((prev) => {
      const nextArr = (prev[slotKey] ?? []).filter((_, i) => i !== idx);
      setQ2ActiveSlot(slotKey);
      return { ...prev, [slotKey]: nextArr };
    });
  };

  const moveQ2Digit = (fromKey: string, fromIdx: number, toKey: string, val: number) => {
    if (fromKey === toKey) return;
    setQ2Checked(false);
    setQ2Slots((prev) => {
      const src = (prev[fromKey] ?? []).filter((_, i) => i !== fromIdx);
      const dst = prev[toKey] ?? [];
      return { ...prev, [fromKey]: src, [toKey]: dst.length < 2 ? [...dst, val] : [dst[0], val] };
    });
  };

  // Q3 Card slot mutations
  const setQ3Slot = (taskId: string, slotIdx: 0 | 1, val: number | null) => {
    setQ3CheckedMap((p) => ({ ...p, [taskId]: false }));
    setQ3Picks((prev) => {
      const cur = prev[taskId] ?? [null, null];
      const next: [number | null, number | null] = [...cur] as [number | null, number | null];
      next[slotIdx] = val;
      if (val !== null) {
        if (slotIdx === 0 && next[1] === null) setQ3ActiveSlot(1);
        else if (slotIdx === 1 && next[0] === null) setQ3ActiveSlot(0);
      } else {
        setQ3ActiveSlot(slotIdx);
      }
      return { ...prev, [taskId]: next };
    });
  };

  const handlerRef = useRef({
    stage,
    q2ActiveSlot,
    q3Id: curTarget.id,
    q3ActiveSlot,
    appendQ2Digit,
    removeQ2Digit,
    moveQ2Digit,
    setQ3Slot,
  });
  handlerRef.current = {
    stage,
    q2ActiveSlot,
    q3Id: curTarget.id,
    q3ActiveSlot,
    appendQ2Digit,
    removeQ2Digit,
    moveQ2Digit,
    setQ3Slot,
  };

  const startDrag = (
    kind: 'digit' | 'q3card',
    val: number,
    origin: string,
    e: React.PointerEvent,
    originIdx?: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    suppressTapUntilRef.current = Date.now() + 700;
    const p: DragPayload = {
      kind,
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
    setDragItem(p);
  };

  const isDragging = Boolean(dragItem);

  useEffect(() => {
    if (!isDragging) return;

    const isHit = (el: HTMLElement | null, cx: number, cy: number) => {
      const r = el?.getBoundingClientRect();
      if (!r) return false;
      const pad = 8;
      return cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad;
    };

    const detectHover = (kind: 'digit' | 'q3card', cx: number, cy: number): string | null => {
      if (kind === 'digit') {
        for (const [key, el] of Object.entries(q2SlotRefs.current)) {
          if (isHit(el, cx, cy)) return key;
        }
      } else {
        if (isHit(q3SlotRefs.current['q3-0'] ?? null, cx, cy)) return 'q3-0';
        if (isHit(q3SlotRefs.current['q3-1'] ?? null, cx, cy)) return 'q3-1';
      }
      return null;
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      suppressTapUntilRef.current = Date.now() + 500;
      const nextP: DragPayload = {
        ...dragRef.current,
        x: e.clientX,
        y: e.clientY,
        hover: detectHover(dragRef.current.kind, e.clientX, e.clientY),
      };
      dragRef.current = nextP;
      setDragItem(nextP);
    };

    const onUp = (e: PointerEvent) => {
      suppressTapUntilRef.current = Date.now() + 500;
      const d = dragRef.current;
      dragRef.current = null;
      setDragItem(null);
      if (!d) return;

      const {
        q2ActiveSlot: act2,
        q3Id,
        q3ActiveSlot: act3,
        appendQ2Digit: add2,
        removeQ2Digit: rm2,
        moveQ2Digit: mv2,
        setQ3Slot: put3,
      } = handlerRef.current;

      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      const hit = detectHover(d.kind, e.clientX, e.clientY);

      if (d.kind === 'digit') {
        if (dist < 7) {
          if (d.origin === 'tray') add2(act2, d.val);
          else if (d.originIdx !== undefined) rm2(d.origin, d.originIdx);
        } else {
          if (hit) {
            if (d.origin === 'tray') add2(hit, d.val);
            else if (d.origin !== hit && d.originIdx !== undefined) mv2(d.origin, d.originIdx, hit, d.val);
          } else if (d.origin !== 'tray' && d.originIdx !== undefined) {
            rm2(d.origin, d.originIdx);
          }
        }
      } else {
        if (dist < 7) {
          if (d.origin === 'tray') put3(q3Id, act3, d.val);
          else if (d.origin === 'q3-0' || d.origin === 'q3-1') put3(q3Id, d.origin === 'q3-0' ? 0 : 1, null);
        } else {
          if (hit === 'q3-0' || hit === 'q3-1') {
            const dstIdx: 0 | 1 = hit === 'q3-0' ? 0 : 1;
            if ((d.origin === 'q3-0' || d.origin === 'q3-1') && d.origin !== hit) {
              const srcIdx: 0 | 1 = d.origin === 'q3-0' ? 0 : 1;
              setQ3CheckedMap((p) => ({ ...p, [q3Id]: false }));
              setQ3Picks((prev) => {
                const cur = prev[q3Id] ?? [null, null];
                const swapped: [number | null, number | null] = [...cur] as [number | null, number | null];
                swapped[srcIdx] = cur[dstIdx];
                swapped[dstIdx] = cur[srcIdx];
                return { ...prev, [q3Id]: swapped };
              });
            } else {
              put3(q3Id, dstIdx, d.val);
            }
          } else if (d.origin === 'q3-0' || d.origin === 'q3-1') {
            put3(q3Id, d.origin === 'q3-0' ? 0 : 1, null);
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
      ? tr('Break it into pairs: 1,600 + 590 = 2,190 and 670 + 1,055 = 1,725 → add 2,190 + 1,725!', 'आसान जोड़ियाँ बनाएँ: 1,600 + 590 = 2,190 और 670 + 1,055 = 1,725 → अब जोड़ें!', 'સરળ જોડી બનાવો: 1,600 + 590 = 2,190 અને 670 + 1,055 = 1,725!')
      : stage === 3
        ? tr('Round each number to nearest thousand (4,840 ≈ 5,000, 5,205 ≈ 5,000) to guess fast!', 'संख्याओं को करीब के हज़ार (जैसे 4,840 ≈ 5,000) में बदलकर जल्दी अंदाज़ा लगाएँ!', 'નજીકના હજારમાં ફેરવીને (4,840 ≈ 5,000) ઝડપથી અંદાજ લગાવો!')
        : curTarget.hint;

  const answerText =
    stage === 2
      ? '1,600 + 590 + 670 + 1,055 = 3,915 km'
      : stage === 3
        ? '4,840 + 5,205 = 10,045 ≈ 10,000'
        : `${curTarget.bestPair[0].toLocaleString()} + ${curTarget.bestPair[1].toLocaleString()} = ${curTarget.bestSum.toLocaleString()}`;

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-7');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const handleSingleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 0) {
      if (heroFactStep < 1) setHeroFactStep(1);
      else next();
      return;
    }
    if (stage === 1) {
      if (tripStep < 4) setTripStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 3) {
      if (roundStep < 2) setRoundStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 4) {
      if (q3Idx < Q3_TARGETS.length - 1) setQ3Idx((i) => i + 1);
      else next();
      return;
    }
    next();
  };

  const handleDoubleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 0 && heroFactStep > 0) {
      setHeroFactStep(0);
      return;
    }
    if (stage === 1 && tripStep > 0) {
      setTripStep((s) => s - 1);
      return;
    }
    if (stage === 3 && roundStep > 0) {
      setRoundStep((s) => s - 1);
      return;
    }
    if (stage === 4 && q3Idx > 0) {
      setQ3Idx((i) => i - 1);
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
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`p7-s${stage}`}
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
              hideHelpers={stage <= 1}
            />
          </div>

          {/* STAGE 0: Scenic Indian Road Trip Hero Backdrop */}
          {stage === 0 && (
            <div className="absolute inset-0 z-10 flex flex-col justify-between overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/roadtrip-india.jpg`}
                alt="Great Indian road trip illustration"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white/92 via-white/70 to-transparent" />

              <div className="relative z-10 flex-1 flex flex-col justify-center px-7 sm:px-14 lg:px-20 max-w-3xl gap-5 pt-10">
                <span className="self-start px-4 py-1.5 rounded-full bg-rose-100/95 text-rose-800 text-sm font-extrabold">
                  {tr('Q2 · The Great Indian Road Trip', 'प्र.2 · भारत की महान सड़क यात्रा', 'પ્ર.2 · મહાન ભારત રોડ ટ્રીપ')}
                </span>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {heroTitle.slice(0, typedChars)}
                  <span className="inline-block w-1 h-9 sm:h-12 bg-rose-600 ml-1 align-middle animate-pulse" />
                </h1>

                {heroFactStep >= 1 && (
                  <motion.p
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-lg sm:text-2xl font-bold text-slate-800 leading-snug"
                  >
                    {tr(
                      'Nazrana & friends drove across India: Delhi → Mumbai → Goa → Hyderabad → Puri! Let’s trace their journey!',
                      'नज़रना और उनके दोस्त दिल्ली → मुंबई → गोवा → हैदराबाद → पुरी घूमे! आओ उनकी कुल दूरी जोड़ें!',
                      'નઝરાના અને તેના મિત્રો દિલ્હી → મુંબઈ → ગોવા → હૈદરાબાદ → પુરી ફર્યા! ચાલો કુલ અંતર ગણીએ!'
                    )}
                  </motion.p>
                )}
              </div>
            </div>
          )}

          {/* STAGE 1: Interactive 5-City India Route Map (Tap city by city!) */}
          {stage === 1 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 pb-6">
              <div className="shrink-0">
                <IndiaRoadTripMap tripStep={tripStep} />
              </div>

              <div className="flex-1 max-w-xl flex flex-col gap-4">
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
                  {tr('Follow Nazrana’s 4 Road Trip Stops!', 'नज़रना की यात्रा के 4 पड़ाव देखें!', 'નઝરાનાની મુસાફરીના 4 તબક્કા જુઓ!')}
                </h2>

                <div className="space-y-2.5">
                  {ROAD_LEGS.map((leg, idx) => {
                    const active = tripStep >= idx + 1;
                    return (
                      <motion.div
                        key={leg.from}
                        animate={{ opacity: active ? 1 : 0.35, scale: active ? 1 : 0.98 }}
                        className={`px-4 py-3 rounded-2xl border-2 flex items-center justify-between gap-3 ${
                          tripStep === idx + 1
                            ? 'bg-rose-50 border-rose-400 text-rose-950 shadow-xs'
                            : active
                              ? 'bg-white border-emerald-300 text-slate-900'
                              : 'bg-slate-50 border-slate-200 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 font-extrabold text-base sm:text-lg">
                          <MapPin size={18} className={active ? 'text-rose-600' : 'text-slate-400'} />
                          <span>{lang === 'hi' ? leg.hi : lang === 'gu' ? leg.gu : `${leg.from} → ${leg.to}`}</span>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-900 font-black text-sm sm:text-base tabular-nums">
                          {leg.km.toLocaleString()} km
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: Interactive Q2 Total Distance (1,600 + 590 + 670 + 1,055) + 0..9 Drag Tray + Reset + Check + Cartoon Calculator */}
          {stage === 2 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1 rounded-full bg-rose-100 text-rose-800 text-sm font-extrabold">
                    {tr('Find Total Distance · Q2', 'कुल दूरी निकालें · प्र.2', 'કુલ અંતર શોધો · પ્ર.2')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTwoStepSplit((s) => !s)}
                    className={`px-3.5 py-1 rounded-full text-xs font-extrabold border cursor-pointer transition ${
                      showTwoStepSplit
                        ? 'bg-amber-100 border-amber-400 text-amber-950'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-amber-50'
                    }`}
                  >
                    {showTwoStepSplit
                      ? tr('Hide 2-Pair Helper', 'मदद छिपाएँ', 'મદદ છુપાવો')
                      : tr('Break into 2 Easy Sums', '2 आसान भागों में तोड़ें', '2 સરળ ભાગમાં વહેંચો')}
                  </button>
                </div>

                <h2 className="text-xl sm:text-3xl font-black text-slate-900 tabular-nums">
                  1,600 + 590 + 670 + 1,055 = ? km
                </h2>

                {showTwoStepSplit && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="px-4 py-2.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs sm:text-sm font-extrabold tabular-nums"
                  >
                    {tr(
                      'Easy pairs: (1,600 + 590) = 2,190  &  (670 + 1,055) = 1,725 → Add 2,190 + 1,725 on Calculator!',
                      'आसान जोड़ियाँ: (1,600 + 590) = 2,190  और  (670 + 1,055) = 1,725 → कैलकुलेटर में 2,190 + 1,725 जोड़ें!',
                      'સરળ જોડી: (1,600 + 590) = 2,190  અને  (670 + 1,055) = 1,725 → બંને ઉમેરો!'
                    )}
                  </motion.div>
                )}

                {/* 4-Row Right-Wall Aligned Lavender Addition Grid */}
                <div className="flex items-center">
                  <span className="text-4xl font-black text-slate-800 mr-2.5 mt-16">+</span>
                  <div className="relative bg-[#E9DCE8] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden">
                    <div className="grid grid-cols-4 w-[264px] sm:w-[292px] text-center">
                      {/* Carry Ovals */}
                      {[0, 1, 2, 3].map((col) => {
                        const sKey = `carry-${col}`;
                        const arr = getQ2Arr(sKey);
                        const isHover = dragItem?.hover === sKey;
                        const isAct = q2ActiveSlot === sKey && arr.length === 0;
                        return (
                          <div
                            key={sKey}
                            className={`${col < 3 ? 'border-r' : ''} border-b-2 border-slate-700 py-2 px-1 flex items-center justify-center`}
                          >
                            {col < 3 ? (
                              <div
                                ref={(el) => {
                                  q2SlotRefs.current[sKey] = el;
                                }}
                                onPointerDown={() => setQ2ActiveSlot(sKey)}
                                style={{ touchAction: 'none' }}
                                className={`w-12 h-8 rounded-full border-2 flex items-center justify-center gap-0.5 cursor-pointer transition ${
                                  isHover
                                    ? 'border-indigo-600 bg-indigo-100 ring-2 ring-indigo-300 scale-105'
                                    : isAct
                                      ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200'
                                      : 'border-fuchsia-600 bg-white/80'
                                }`}
                              >
                                {arr.map((digit, dIdx) => (
                                  <button
                                    key={dIdx}
                                    type="button"
                                    onPointerDown={(e) => startDrag('digit', digit, sKey, e, dIdx)}
                                    style={{ touchAction: 'none' }}
                                    className="min-w-[20px] h-6 px-1 rounded-full bg-fuchsia-100 hover:bg-rose-100 text-sm font-black text-slate-900 flex items-center justify-center cursor-grab"
                                  >
                                    {digit}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <div className="h-8" />
                            )}
                          </div>
                        );
                      })}

                      {/* 4 Distances padded right */}
                      {[1600, 590, 670, 1055].map((num, rIdx) =>
                        toPaddedDigits(num, 4).map((d, col) => (
                          <div
                            key={`r${rIdx}-${col}`}
                            className={`${col < 3 ? 'border-r' : ''} border-slate-500/40 ${
                              rIdx === 3 ? 'border-b-[2.5px] border-slate-800' : ''
                            } h-10 flex items-center justify-center text-2xl font-bold text-slate-900`}
                          >
                            {d ?? ''}
                          </div>
                        ))
                      )}

                      {/* Answer Slots */}
                      {q2Exp.map((expD, col) => {
                        const sKey = `ans-${col}`;
                        const arr = getQ2Arr(sKey);
                        const isColOk = evalQ2(arr) === expD;
                        const isHover = dragItem?.hover === sKey;
                        const cls = isHover
                          ? 'bg-indigo-100 border-indigo-600 ring-2 ring-indigo-200 scale-105'
                          : arr.length === 0
                            ? q2ActiveSlot === sKey
                              ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-200'
                              : 'bg-white/90 border-slate-400'
                            : q2Checked
                              ? isColOk
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                                : 'bg-rose-50 border-rose-500 text-rose-700'
                              : q2ActiveSlot === sKey
                                ? 'bg-sky-50 border-indigo-500 ring-2 ring-indigo-100'
                                : 'bg-sky-50 border-sky-500';
                        return (
                          <div
                            key={sKey}
                            className={`${col < 3 ? 'border-r' : ''} border-slate-500/40 border-b-[5px] border-double border-slate-800 h-14 flex items-center justify-center p-1`}
                          >
                            <div
                              ref={(el) => {
                                q2SlotRefs.current[sKey] = el;
                              }}
                              onPointerDown={() => setQ2ActiveSlot(sKey)}
                              style={{ touchAction: 'none' }}
                              className={`w-full h-10 rounded border-2 px-0.5 flex items-center justify-center gap-0.5 cursor-pointer transition ${cls}`}
                            >
                              {arr.map((digit, dIdx) => (
                                <button
                                  key={dIdx}
                                  type="button"
                                  onPointerDown={(e) => startDrag('digit', digit, sKey, e, dIdx)}
                                  style={{ touchAction: 'none' }}
                                  className={`rounded-md font-black flex items-center justify-center cursor-grab active:cursor-grabbing ${
                                    arr.length === 2 ? 'w-5 h-7 text-sm bg-white border border-slate-300' : 'w-8 h-8 text-xl bg-white/85'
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

                {/* 0..9 Digit Tray */}
                <div className="flex flex-wrap justify-center lg:justify-start gap-2 p-3 rounded-3xl bg-slate-100/90 border border-slate-200 max-w-md">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onPointerDown={(e) => startDrag('digit', d, 'tray', e)}
                      style={{ touchAction: 'none' }}
                      className="w-10 h-10 rounded-xl bg-white border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-lg font-black text-indigo-900 shadow-xs cursor-grab active:cursor-grabbing transition"
                    >
                      {d}
                    </button>
                  ))}
                </div>

                {/* Check + Reset + Next */}
                <div className="flex flex-wrap items-center gap-3">
                  {q2AnyAns && !q2AllRight && (
                    <button
                      type="button"
                      onClick={() => setQ2Checked(true)}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {q2HasAny && (
                    <button
                      type="button"
                      onClick={() => {
                        suppressTapUntilRef.current = Date.now() + 300;
                        setQ2Checked(false);
                        setQ2Slots({});
                        setQ2ActiveSlot('ans-3');
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {q2AllRight && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base tabular-nums">
                        <Sparkles size={16} /> 3,915 km!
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

          {/* STAGE 3: Q3 Concept Intro ("Friendly Thousands" Rounding Trick) */}
          {stage === 3 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-7 pb-8 text-center">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-block px-4 py-1 rounded-full bg-amber-100 text-amber-900 text-sm font-extrabold">
                  {tr('Q3 · Closest Sum Trick', 'प्र.3 · सबसे करीबी जोड़ की आसान ट्रिक', 'પ્ર.3 · સૌથી નજીકના સરવાળાની ટ્રિક')}
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
                  {roundStep === 0
                    ? tr('First, turn each big number into a "Friendly Thousand"!', 'सबसे पहले हर बड़ी संख्या को आसान हज़ार में बदलो!', 'સૌથી પહેલાં દરેક મોટી સંખ્યાને સરળ હજારમાં ફેરવો!')
                    : tr('Now guess 10,000 in 2 seconds: 5,000 + 5,000 = 10,000!', 'अब 2 सेकंड में 10,000 का अंदाज़ा लगाओ: 5,000 + 5,000 = 10,000!', 'હવે 2 સેકન્ડમાં 10,000 નો અંદાજ: 5,000 + 5,000 = 10,000!')}
                </h2>
              </div>

              <div className="flex flex-wrap justify-center gap-4">
                {Q3_NUMS.map((n, idx) => {
                  const highlightEx = roundStep >= 1 && idx <= 1;
                  return (
                    <motion.div
                      key={n.val}
                      animate={{ scale: highlightEx ? 1.06 : 1 }}
                      className={`px-5 py-4 rounded-3xl border-2 flex flex-col items-center gap-1.5 shadow-xs transition ${
                        highlightEx
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-4 ring-emerald-100'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    >
                      <span className="text-2xl sm:text-3xl font-black tabular-nums">{n.val.toLocaleString()}</span>
                      {roundStep >= 1 && (
                        <motion.span
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-950 text-sm font-extrabold tabular-nums"
                        >
                          {n.friendly}
                        </motion.span>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {roundStep >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="px-6 py-4 rounded-3xl bg-indigo-50 border-2 border-indigo-200 text-indigo-950 text-lg sm:text-xl font-black tabular-nums"
                >
                  4,840 + 5,205 = 10,045 → {tr('Just 45 away from 10,000!', '10,000 से सिर्फ़ 45 दूर!', '10,000 થી માત્ર 45 દૂર!')} ✓
                </motion.div>
              )}
            </div>
          )}

          {/* STAGE 4: Q3 Interactive Closest Sum Picker (a..d) + Reset + Check + Cartoon Calculator */}
          {stage === 4 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 pb-6">
              <div data-no-tap="true" className="flex-1 flex flex-col items-center lg:items-start gap-4 w-full">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-sm font-extrabold">
                    {tr(`Closest Sum · Q3 ${curTarget.tag}`, `सबसे करीबी जोड़ · प्र.3 ${curTarget.tag}`, `નજીકનો સરવાળો · પ્ર.3 ${curTarget.tag}`)}
                  </span>

                  <div className="flex flex-wrap gap-1.5">
                    {Q3_TARGETS.map((t, idx) => {
                      const solved = q3CheckedMap[t.id] && isPairBest(q3Picks[t.id] ?? [null, null], t);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setQ3Idx(idx)}
                          className={`px-3 py-1 rounded-full text-xs font-extrabold border cursor-pointer inline-flex items-center gap-1 transition ${
                            idx === q3Idx
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : solved
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          {t.tag} {t.target.toLocaleString()} {solved && <Check size={12} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
                  {tr('Pick 2 numbers closest to:', '2 संख्याएँ चुनें जिनका जोड़ सबसे करीब हो:', 'સૌથી નજીકનો સરવાળો આપતી 2 સંખ્યા પસંદ કરો:')}{' '}
                  <span className="text-indigo-700 tabular-nums">{curTarget.target.toLocaleString()}</span>
                </h2>

                {/* Two Interactive Drop / Tap Slots */}
                <div className="flex flex-wrap items-center gap-3">
                  {([0, 1] as const).map((slotIdx) => {
                    const val = curPair[slotIdx];
                    const sKey = `q3-${slotIdx}`;
                    const isHover = dragItem?.hover === sKey;
                    const cls = isHover
                      ? 'bg-indigo-100 border-indigo-600 text-indigo-800 ring-4 ring-indigo-200 scale-105'
                      : val === null
                        ? q3ActiveSlot === slotIdx
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-500 ring-3 ring-indigo-100'
                          : 'bg-white border-dashed border-slate-400 text-slate-400'
                        : isQ3Checked
                          ? curQ3Right
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800 cursor-grab'
                            : 'bg-rose-50 border-rose-500 text-rose-800 cursor-grab'
                          : 'bg-sky-50 border-sky-500 text-slate-900 cursor-grab';

                    return (
                      <React.Fragment key={slotIdx}>
                        <button
                          ref={(el) => {
                            q3SlotRefs.current[sKey] = el;
                          }}
                          type="button"
                          onPointerDown={(e) => {
                            if (val !== null) startDrag('q3card', val, sKey, e);
                            else setQ3ActiveSlot(slotIdx);
                          }}
                          style={{ touchAction: 'none' }}
                          className={`min-w-[130px] h-14 px-5 rounded-2xl border-2 text-2xl font-black tabular-nums flex items-center justify-center gap-1.5 cursor-pointer transition ${cls}`}
                        >
                          <span>{val !== null ? val.toLocaleString() : '?'}</span>
                          {isQ3Checked && val !== null && (curQ3Right ? <Check size={17} /> : <X size={17} />)}
                        </button>
                        {slotIdx === 0 && <span className="text-3xl font-black text-slate-700">+</span>}
                      </React.Fragment>
                    );
                  })}

                  {isQ3Checked && pairSum !== null && (
                    <span className={`text-xl font-black tabular-nums px-4 py-2 rounded-2xl ${
                      curQ3Right ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                    }`}>
                      = {pairSum.toLocaleString()} ({Math.abs(pairSum - curTarget.target).toLocaleString()} {tr('away', 'दूर', 'દૂર')})
                    </span>
                  )}
                </div>

                {/* 5 Number Card Tray with Optional Friendly Thousand Tags */}
                <div className="space-y-2 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-500">
                      {tr('Drag or tap any 2 numbers (tap placed card to remove):', 'कोई भी 2 संख्याएँ चुनें या खींचें:', 'કોઈ પણ 2 સંખ્યા મૂકો કે ખેંચો:')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowFriendlyTags((s) => !s)}
                      className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 border border-amber-300 text-amber-950 cursor-pointer"
                    >
                      {showFriendlyTags
                        ? tr('Hide ≈ Hints', '≈ मदद छिपाएँ', '≈ મદદ છુપાવો')
                        : tr('Show ≈ Hints', '≈ मदद दिखाएँ', '≈ મદદ બતાવો')}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2.5 p-4 rounded-3xl bg-slate-100/90 border border-slate-200">
                    {Q3_NUMS.map((item) => {
                      const alreadyPlaced = curPair[0] === item.val || curPair[1] === item.val;
                      if (alreadyPlaced) {
                        return (
                          <span
                            key={item.val}
                            className="px-4 py-2.5 rounded-2xl border-2 border-dashed border-slate-300 text-xl font-black text-slate-300 tabular-nums"
                          >
                            {item.val.toLocaleString()}
                          </span>
                        );
                      }
                      return (
                        <button
                          key={item.val}
                          type="button"
                          onPointerDown={(e) => startDrag('q3card', item.val, 'tray', e)}
                          style={{ touchAction: 'none' }}
                          className="px-4 py-2 rounded-2xl bg-white border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 flex flex-col items-center cursor-grab active:cursor-grabbing shadow-xs transition"
                        >
                          <span className="text-xl font-black text-indigo-900 tabular-nums">{item.val.toLocaleString()}</span>
                          {showFriendlyTags && (
                            <span className="text-[11px] font-extrabold text-amber-700">{item.friendly}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Check + Reset + Next */}
                <div className="flex flex-wrap items-center gap-3">
                  {curPair[0] !== null && curPair[1] !== null && !curQ3Right && (
                    <button
                      type="button"
                      onClick={() => setQ3CheckedMap((p) => ({ ...p, [curTarget.id]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {(curPair[0] !== null || curPair[1] !== null || isQ3Checked) && (
                    <button
                      type="button"
                      onClick={() => {
                        suppressTapUntilRef.current = Date.now() + 300;
                        setQ3CheckedMap((p) => ({ ...p, [curTarget.id]: false }));
                        setQ3Picks((p) => ({ ...p, [curTarget.id]: [null, null] }));
                        setQ3ActiveSlot(0);
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {curQ3Right && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base">
                        <Sparkles size={16} /> {tr('Closest Pair!', 'सबसे करीबी जोड़ी!', 'સૌથી નજીકની જોડી!')}
                      </span>
                      <button
                        type="button"
                        onClick={() => (q3Idx < Q3_TARGETS.length - 1 ? setQ3Idx((i) => i + 1) : next())}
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
          {dragItem && (
            <div
              style={{
                position: 'fixed',
                left: dragItem.x,
                top: dragItem.y,
                transform: 'translate(-50%, -50%) scale(1.12)',
                pointerEvents: 'none',
                zIndex: 9999,
              }}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 text-white text-2xl font-black shadow-2xl tabular-nums flex items-center justify-center"
            >
              {dragItem.kind === 'q3card' ? dragItem.val.toLocaleString() : dragItem.val}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
