import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Delete, MapPin, X } from 'lucide-react';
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

const ROAD_LEGS = [
  { from: 'Delhi', to: 'Mumbai', km: 1600, hi: 'दिल्ली → मुंबई', gu: 'દિલ્હી → મુંબઈ' },
  { from: 'Mumbai', to: 'Goa', km: 590, hi: 'मुंबई → गोवा', gu: 'મુંબઈ → ગોવા' },
  { from: 'Goa', to: 'Hyderabad', km: 670, hi: 'गोवा → हैदराबाद', gu: 'ગોવા → હૈદરાબાદ' },
  { from: 'Hyderabad', to: 'Puri', km: 1055, hi: 'हैदराबाद → पुरी', gu: 'હૈદરાબાદ → પુરી' },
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
    hint: 'Compare 4,840 + 8,455 vs 6,220 + 7,095!',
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

const IndiaRoadTripMap: React.FC<{ tripStep: number }> = ({ tripStep }) => {
  const { tr } = useI18n();

  const stops = [
    {
      name: tr('Delhi', 'दिल्ली', 'દિલ્હી'),
      x: 204,
      y: 138,
      labelX: 220,
      labelY: 138,
      align: 'left' as const,
      pillW: 66,
    },
    {
      name: tr('Mumbai', 'मुंबई', 'મુંબઈ'),
      x: 122,
      y: 288,
      labelX: 106,
      labelY: 277,
      align: 'right' as const,
      pillW: 78,
    },
    {
      name: tr('Goa', 'गोवा', 'ગોવા'),
      x: 142,
      y: 356,
      labelX: 122,
      labelY: 371,
      align: 'right' as const,
      pillW: 58,
    },
    {
      name: tr('Hyderabad', 'हैदराबाद', 'હૈદરાબાદ'),
      x: 222,
      y: 324,
      labelX: 222,
      labelY: 294,
      align: 'center' as const,
      pillW: 96,
    },
    {
      name: tr('Puri', 'पुरी', 'પુરી'),
      x: 332,
      y: 256,
      labelX: 350,
      labelY: 256,
      align: 'left' as const,
      pillW: 56,
    },
  ];

  const legPaths = [
    'M 204,138 Q 140,204 122,288',
    'M 122,288 Q 124,324 142,356',
    'M 142,356 Q 186,360 222,324',
    'M 222,324 Q 286,308 332,256',
  ];

  const legLabels = [
    { cx: 142, cy: 205, text: '1,600 km', lx: 158, ly: 209 },
    { cx: 70, cy: 324, text: '590 km', lx: 126, ly: 324 },
    { cx: 206, cy: 386, text: '670 km', lx: 185, ly: 353 },
    { cx: 322, cy: 326, text: '1,055 km', lx: 288, ly: 297 },
  ];

  const coveredKm = [1600, 590, 670, 1055]
    .slice(0, tripStep)
    .reduce((sum, n) => sum + n, 0);

  return (
    <div className="relative w-[515px] h-[468px] p-3 rounded-3xl bg-gradient-to-br from-sky-100/90 via-cyan-50/80 to-blue-100/85 border-2 border-sky-200 shadow-xs select-none shrink-0 flex items-center justify-center">
      {/* Live distance badge */}
      <div className="absolute top-3 left-3 z-10 px-3.5 py-1.5 rounded-full bg-white/95 border border-sky-200 shadow-xs flex items-center gap-2 text-xs font-semibold text-slate-700 tabular-nums">
        <span className="w-2 h-2 rounded-full bg-rose-500" />
        <span>{tr('Distance Mapped:', 'तय दूरी:', 'માપેલું અંતર:')}</span>
        <span className="font-bold text-slate-900">{coveredKm.toLocaleString()} km</span>
      </div>

      <svg viewBox="0 0 510 495" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="indiaLandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="55%" stopColor="#FEF3C7" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
          <filter id="mapDrop" x="-8%" y="-8%" width="116%" height="116%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.08" />
          </filter>
        </defs>

        {/* Subtle Compass Rose Top Right */}
        <g transform="translate(454, 48)" opacity="0.72">
          <circle cx="0" cy="0" r="19" fill="#FFFFFF" fillOpacity="0.85" stroke="#93C5FD" strokeWidth="1.5" />
          <path d="M 0,-13 L 4,-2 L 0,-5 L -4,-2 Z" fill="#2563EB" />
          <path d="M 0,13 L 4,2 L 0,5 L -4,2 Z" fill="#94A3B8" />
          <text x="0" y="-15" textAnchor="middle" fill="#1E3A8A" fontSize="9.5" fontWeight="700">N</text>
        </g>

        {/* Ocean Labels */}
        <text x="58" y="424" textAnchor="middle" fill="#0369A1" fillOpacity="0.45" fontSize="12" fontWeight="600" fontStyle="italic">
          {tr('Arabian Sea', 'अरब सागर', 'અરબી સમુદ્ર')}
        </text>
        <text x="366" y="388" textAnchor="middle" fill="#0369A1" fillOpacity="0.45" fontSize="12" fontWeight="600" fontStyle="italic">
          {tr('Bay of Bengal', 'बंगाल की खाड़ी', 'બંગાળની ખાડી')}
        </text>

        {/* Accurate Smooth India Landmass Silhouette */}
        <path
          d="M 190 24 L 218 20 L 236 36 L 246 52 L 260 72 L 288 98 L 328 122 L 364 134 L 376 118 L 388 132 L 408 130 L 448 108 L 480 124 L 470 146 L 456 162 L 446 198 L 430 206 L 420 178 L 396 176 L 390 162 L 372 166 L 380 196 L 368 222 L 348 244 L 334 272 L 296 304 L 276 336 L 260 368 L 246 408 L 244 434 L 216 466 L 202 474 L 188 454 L 174 422 L 156 380 L 140 344 L 126 300 L 120 274 L 112 242 L 98 260 L 72 250 L 64 228 L 82 220 L 62 206 L 78 188 L 106 186 L 86 162 L 106 134 L 134 108 L 136 86 L 156 62 L 162 40 Z"
          fill="url(#indiaLandGrad)"
          stroke="#D97706"
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter="url(#mapDrop)"
        />

        {/* Subtle Lakshadweep & Andaman Islands */}
        <g fill="#FDE68A" stroke="#D97706" strokeWidth="1.2" opacity="0.85">
          <circle cx="114" cy="436" r="2.2" />
          <circle cx="120" cy="448" r="2" />
          <circle cx="112" cy="458" r="2.2" />
          <ellipse cx="422" cy="396" rx="3" ry="9" />
          <ellipse cx="428" cy="418" rx="2.5" ry="7" />
          <ellipse cx="432" cy="438" rx="2.5" ry="6" />
        </g>

        {/* Planned dashed background road paths */}
        {legPaths.map((d, i) => (
          <path
            key={`bg-${i}`}
            d={d}
            fill="none"
            stroke="#94A3B8"
            strokeOpacity="0.45"
            strokeWidth="4"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
        ))}

        {/* Animated active highway paths */}
        {legPaths.map((d, i) =>
          tripStep >= i + 1 ? (
            <motion.path
              key={`act-${i}`}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              d={d}
              fill="none"
              stroke="#E11D48"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          ) : null
        )}

        {/* Distance pills with thin pointer tethers so zero overlap */}
        {legLabels.map((lbl, i) => {
          if (tripStep < i + 1) return null;
          const isCurrent = tripStep === i + 1;
          return (
            <motion.g
              key={`lbl-${i}`}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
            >
              <line
                x1={lbl.cx}
                y1={lbl.cy}
                x2={lbl.lx}
                y2={lbl.ly}
                stroke="#FB7185"
                strokeWidth="1.5"
                strokeDasharray="3 2"
              />
              <rect
                x={lbl.cx - 42}
                y={lbl.cy - 13}
                width="84"
                height="26"
                rx="13"
                fill={isCurrent ? '#FFF1F2' : '#FFFFFF'}
                stroke="#E11D48"
                strokeWidth={isCurrent ? '2.2' : '1.7'}
              />
              <text
                x={lbl.cx}
                y={lbl.cy + 4.5}
                textAnchor="middle"
                fill="#BE123C"
                fontSize="13"
                fontWeight="700"
              >
                {lbl.text}
              </text>
            </motion.g>
          );
        })}

        {/* City pins + crisp non-overlapping city label pills */}
        {stops.map((st, idx) => {
          const active = tripStep >= idx;
          const isLatest = tripStep === idx;
          const rx =
            st.align === 'left'
              ? st.labelX
              : st.align === 'right'
                ? st.labelX - st.pillW
                : st.labelX - st.pillW / 2;
          const ry = st.labelY - 13;

          return (
            <g key={idx}>
              <line
                x1={st.x}
                y1={st.y}
                x2={st.align === 'left' ? rx : st.align === 'right' ? rx + st.pillW : st.x}
                y2={st.labelY}
                stroke={active ? '#0F172A' : '#94A3B8'}
                strokeWidth="1.2"
                strokeOpacity="0.45"
              />
              <circle
                cx={st.x}
                cy={st.y}
                r={isLatest ? 11 : 7}
                fill={idx === 0 ? '#2563EB' : active ? '#10B981' : '#94A3B8'}
                fillOpacity="0.22"
              />
              <circle
                cx={st.x}
                cy={st.y}
                r={active ? 7.5 : 5.5}
                fill={idx === 0 ? '#2563EB' : active ? '#10B981' : '#94A3B8'}
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <rect
                x={rx}
                y={ry}
                width={st.pillW}
                height="26"
                rx="8"
                fill={isLatest ? '#0F172A' : '#FFFFFF'}
                fillOpacity={active ? 0.98 : 0.88}
                stroke={isLatest ? '#0F172A' : active ? '#CBD5E1' : '#E2E8F0'}
                strokeWidth="1.4"
              />
              <text
                x={rx + st.pillW / 2}
                y={st.labelY + 4.5}
                textAnchor="middle"
                fill={isLatest ? '#FFFFFF' : active ? '#0F172A' : '#475569'}
                fontSize="13"
                fontWeight="700"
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

const TOTAL_SLIDES = 5;

export const Page7: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [tripStep, setTripStep] = useState(0);

  const [q2Slots, setQ2Slots] = useState<Record<string, number[]>>({});
  const [q2Checked, setQ2Checked] = useState(false);
  const [q2ActiveSlot, setQ2ActiveSlot] = useState<string>('ans-3');
  const [showTwoStepSplit, setShowTwoStepSplit] = useState(false);

  const [roundStep, setRoundStep] = useState(0);

  const [q3Idx, setQ3Idx] = useState(0);
  const [q3Picks, setQ3Picks] = useState<Record<string, [number | null, number | null]>>({});
  const [q3CheckedMap, setQ3CheckedMap] = useState<Record<string, boolean>>({});
  const [q3ActiveSlot, setQ3ActiveSlot] = useState<0 | 1>(0);
  const [showFriendlyTags, setShowFriendlyTags] = useState(true);

  interface DragPayload {
    kind: 'digit' | 'q3card';
    val: number;
    origin: string;
    originIdx?: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    hover: string | null;
  }
  const [dragItem, setDragItem] = useState<DragPayload | null>(null);
  const dragRef = useRef<DragPayload | null>(null);

  const q2SlotRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const q3SlotRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    if (nextStage === 4) setQ3Idx(0);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

  const q2Exp = [3, 9, 1, 5];
  const getQ2Arr = (key: string): number[] => q2Slots[key] ?? [];
  const evalQ2 = (arr: number[]): number | null => (arr.length > 0 ? Number(arr.join('')) : null);
  const q2AllRight = q2Checked && q2Exp.every((d, col) => evalQ2(getQ2Arr(`ans-${col}`)) === d);
  const q2AnyAns = [0, 1, 2, 3].some((c) => getQ2Arr(`ans-${c}`).length > 0);

  const curTarget = Q3_TARGETS[q3Idx];
  const curPair = q3Picks[curTarget.id] ?? [null, null];
  const isQ3Checked = Boolean(q3CheckedMap[curTarget.id]);
  const pairSum = curPair[0] !== null && curPair[1] !== null ? curPair[0] + curPair[1] : null;
  const isPairBest = (pair: [number | null, number | null], targetObj: ClosestTarget): boolean => {
    if (pair[0] === null || pair[1] === null) return false;
    return Math.abs(pair[0] + pair[1] - targetObj.target) === Math.abs(targetObj.bestSum - targetObj.target);
  };
  const curQ3Right = isQ3Checked && isPairBest(curPair, curTarget);
  const allQ3Solved = Q3_TARGETS.every(
    (t) => q3CheckedMap[t.id] && isPairBest(q3Picks[t.id] ?? [null, null], t)
  );

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    setQ3ActiveSlot(0);
    dragRef.current = null;
    setDragItem(null);
  }, [stage, q3Idx]);

  useEffect(() => {
    if (stage === 4 && (curQ3Right || allQ3Solved)) {
      markCompleted('page-7');
    }
  }, [stage, curQ3Right, allQ3Solved, markCompleted]);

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
    q2ActiveSlot,
    q3Id: curTarget.id,
    q3ActiveSlot,
    appendQ2Digit,
    removeQ2Digit,
    moveQ2Digit,
    setQ3Slot,
  });
  handlerRef.current = {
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
    stage === 1
      ? tr('Follow all 4 stops from Delhi to Puri and note the kilometres for each leg.', 'दिल्ली से पुरी तक चारों पड़ावों की दूरी देखें।', 'દિલ્હીથી પુરી સુધીના ચારેય તબક્કાનું અંતર જુઓ.')
      : stage === 2
        ? tr('Break it into pairs: 1,600 + 590 = 2,190 and 670 + 1,055 = 1,725 → add 2,190 + 1,725!', 'आसान जोड़ियाँ बनाएँ: 1,600 + 590 = 2,190 और 670 + 1,055 = 1,725 → अब जोड़ें!', 'સરળ જોડી બનાવો: 1,600 + 590 = 2,190 અને 670 + 1,055 = 1,725!')
        : stage === 3
          ? tr('Round each number to nearest thousand (4,840 ≈ 5,000, 5,205 ≈ 5,000) to guess fast!', 'संख्याओं को करीब के हज़ार (जैसे 4,840 ≈ 5,000) में बदलकर जल्दी अंदाज़ा लगाएँ!', 'નજીકના હજારમાં ફેરવીને (4,840 ≈ 5,000) ઝડપથી અંદાજ લગાવો!')
          : curTarget.hint;

  const answerText =
    stage === 1 || stage === 2
      ? '1,600 + 590 + 670 + 1,055 = 3,915 km'
      : stage === 3
        ? '4,840 + 5,205 = 10,045 ≈ 10,000'
        : `${curTarget.bestPair[0].toLocaleString()} + ${curTarget.bestPair[1].toLocaleString()} = ${curTarget.bestSum.toLocaleString()}`;

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-7');
      nextTopic();
    }
  };

  const backSlide = () => {
    if (stage === 4 && q3Idx > 0) {
      setQ3Idx((i) => i - 1);
      return;
    }
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const canCheckQ2 = stage === 2 && q2AnyAns && !q2Checked;
  const canCheckQ3 = stage === 4 && curPair[0] !== null && curPair[1] !== null && !isQ3Checked;

  const handleDockAction = () => {
    if (stage === 1 && tripStep < 4) {
      setTripStep((s) => s + 1);
      return;
    }
    if (canCheckQ2) {
      setQ2Checked(true);
      return;
    }
    if (stage === 3 && roundStep < 2) {
      setRoundStep((s) => s + 1);
      return;
    }
    if (stage === 4) {
      if (canCheckQ3) {
        setQ3CheckedMap((p) => ({ ...p, [curTarget.id]: true }));
        return;
      }
      if (q3Idx < Q3_TARGETS.length - 1) {
        setQ3Idx((i) => i + 1);
        return;
      }
    }
    nextSlide();
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 0) {
      setTripStep(0);
      setQ2Slots({});
      setQ2Checked(false);
      setRoundStep(0);
      setQ3Picks({});
      setQ3CheckedMap({});
      setQ3Idx(0);
      setVisitedSlides([1]);
    } else if (stage === 1) {
      setTripStep(0);
    } else if (stage === 2) {
      setQ2Checked(false);
      setQ2Slots({});
      setQ2ActiveSlot('ans-3');
    } else if (stage === 3) {
      setRoundStep(0);
    } else if (stage === 4) {
      setQ3CheckedMap((p) => ({ ...p, [curTarget.id]: false }));
      setQ3Picks((p) => ({ ...p, [curTarget.id]: [null, null] }));
      setQ3ActiveSlot(0);
    }
  };

  const partLabel =
    stage === 0
      ? 'Intro'
      : stage === 1
        ? 'Route Map'
        : stage === 2
          ? 'Q2 Sum'
          : stage === 3
            ? 'Rounding'
            : `Q3 ${curTarget.tag}`;

  const hasSubSteps =
    (stage === 1 && tripStep < 4) ||
    (stage === 3 && roundStep < 2) ||
    (stage === 4 && q3Idx < Q3_TARGETS.length - 1);

  const actionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : canCheckQ2 || canCheckQ3
        ? tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')
        : hasSubSteps
          ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
          : stage === TOTAL_SLIDES - 1
            ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
            : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const isSuccess =
    (stage === 1 && tripStep === 4) ||
    (stage === 2 && q2AllRight) ||
    (stage === 3 && roundStep === 2) ||
    (stage === 4 && curQ3Right);

  const feedbackText =
    stage === 0
      ? tr('Tap Start Activity to trace Nazrana and her friends across India.', 'नज़रना और उनके दोस्तों की यात्रा देखने Start Activity दबाएँ।', 'નઝરાનાની મુસાફરી જોવા Start Activity દબાવો.')
      : stage === 1
        ? tripStep === 4
          ? tr('All 4 road trip legs mapped: 1,600, 590, 670, and 1,055 km! Now find the total distance.', 'चारों पड़ाव पूरे: 1,600, 590, 670 और 1,055 किमी! अब कुल दूरी निकालें।', 'ચારેય તબક્કા પૂર્ણ: 1,600, 590, 670 અને 1,055 કિમી! હવે કુલ અંતર શોધો.')
          : tr('Tap Next Step to reveal the next city along Nazrana’s route one by one.', 'एक-एक करके अगला पड़ाव देखने Next Step दबाएँ।', 'એક-એક કરીને આગળનું શહેર જોવા Next Step દબાવો.')
        : stage === 2
          ? q2AllRight
            ? tr('Great job! Total distance from Delhi to Puri = 3,915 km.', 'बहुत बढ़िया! दिल्ली से पुरी की कुल दूरी = 3,915 किमी।', 'શાબાશ! દિલ્હીથી પુરીનું કુલ અંતર = 3,915 કિમી.')
            : tr('Add right-to-left (or use the Calculator) and click Check Answer.', 'दाएँ से बाएँ जोड़ें और Check Answer दबाएँ।', 'જમણેથી ડાબે ઉમેરી Check Answer દબાવો.')
          : stage === 3
            ? tr('Friendly thousands let us estimate closest sums in seconds!', 'आसान हज़ार से करीब का जोड़ तुरंत अंदाज़ा लगाया जा सकता है!', 'સરળ હજારથી નજીકનો સરવાળો તરત અંદાજી શકાય છે!')
            : curQ3Right
              ? tr(`Spot on! ${curPair[0]!.toLocaleString()} + ${curPair[1]!.toLocaleString()} = ${pairSum!.toLocaleString()} is closest to ${curTarget.target.toLocaleString()}.`, `सही! यह जोड़ी ${curTarget.target.toLocaleString()} के सबसे करीब है।`, `સાચું! આ જોડી ${curTarget.target.toLocaleString()} ની સૌથી નજીક છે.`)
              : isQ3Checked && pairSum !== null
                ? tr(`Your sum is ${pairSum.toLocaleString()} (${Math.abs(pairSum - curTarget.target).toLocaleString()} away). Try another pair!`, `आपका जोड़ ${pairSum.toLocaleString()} है — कोई और जोड़ी आज़माएँ!`, `તમારો સરવાળો ${pairSum.toLocaleString()} છે — બીજી જોડી અજમાવો!`)
                : tr('Drag or tap 2 numbers closest to the target, then click Check Answer.', 'लक्ष्य के सबसे करीब की 2 संख्याएँ चुनें, फिर Check Answer दबाएँ।', 'લક્ષ્યની નજીકની 2 સંખ્યા પસંદ કરી Check Answer દબાવો.');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel="Let Us Solve"
        partLabel={partLabel}
        subtitle="Book p. 48"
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
          visual={
            <img
              src={`${import.meta.env.BASE_URL}images/roadtrip-india.jpg`}
              alt="Great Indian road trip illustration"
              className="w-76 h-52 object-cover rounded-2xl border border-white/80 shadow-md"
            />
          }
          headline={tr(
            'The Great Indian Road Trip & Closest Sums',
            'भारत की महान सड़क यात्रा और करीबी जोड़',
            'મહાન ભારત રોડ ટ્રીપ અને નજીકના સરવાળા'
          )}
          body={tr(
            'Starting from Delhi, Nazrana and her friends travel by road through Mumbai, Goa, and Hyderabad all the way to Puri! Let us trace their route step by step and practice closest sums.',
            'दिल्ली से शुरू करके नज़रना और उनके दोस्त मुंबई, गोवा और हैदराबाद होते हुए पुरी की यात्रा पर निकले! आइए एक-एक करके हर पड़ाव की दूरी देखें और करीबी जोड़ खोजें।',
            'દિલ્હીથી શરૂ કરીને નઝરાના અને તેના મિત્રો મુંબઈ, ગોવા અને હૈદરાબાદ થઈ પુરી ગયા! ચાલો એક-એક તબક્કે રસ્તો જોઈએ અને નજીકનો સરવાળો શોધીએ.'
          )}
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tripStep === 0
              ? tr(
                  '2. The Great Indian Road Trip: Starting from Delhi, Nazrana and her friends head to Puri across 4 stops. Tap Next Step to reveal each leg.',
                  '2. भारत की महान सड़क यात्रा: दिल्ली से शुरू करके नज़रना और दोस्त पुरी की ओर चलते हैं। हर पड़ाव की दूरी देखने Next Step दबाएँ।',
                  '2. મહાન ભારત રોડ ટ્રીપ: દિલ્હીથી શરૂ કરી નઝરાના અને મિત્રો પુરી જાય છે. દરેક તબક્કો જોવા Next Step દબાવો.'
                )
              : tripStep < 4
                ? tr(
                    `Leg ${tripStep} of 4: ${ROAD_LEGS[tripStep - 1].from} → ${ROAD_LEGS[tripStep - 1].to} is ${ROAD_LEGS[tripStep - 1].km.toLocaleString()} km!`,
                    `पड़ाव ${tripStep}/4: ${ROAD_LEGS[tripStep - 1].hi} = ${ROAD_LEGS[tripStep - 1].km.toLocaleString()} किमी!`,
                    `તબક્કો ${tripStep}/4: ${ROAD_LEGS[tripStep - 1].gu} = ${ROAD_LEGS[tripStep - 1].km.toLocaleString()} કિમી!`
                  )
                : tr(
                    '2. All 4 road trip legs revealed! What is the total distance travelled by Nazrana and her friends from Delhi to Puri?',
                    '2. चारों पड़ाव पूरे हुए! नज़रना और उनके दोस्तों ने दिल्ली से पुरी तक कुल कितनी दूरी तय की?',
                    '2. ચારેય તબક્કા ખુલ્યા! નઝરાના અને તેના મિત્રોએ દિલ્હીથી પુરી સુધી કુલ કેટલું અંતર કાપ્યું?'
                  )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-8 px-3">
            <IndiaRoadTripMap tripStep={tripStep} />

            <div className="flex-1 max-w-[520px] flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <StepDots total={5} current={tripStep} onSelect={setTripStep} />
                <span className="text-sm font-semibold text-slate-600 tabular-nums">
                  {tr(`Step ${tripStep} / 4`, `चरण ${tripStep} / 4`, `તબક્કો ${tripStep} / 4`)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setTripStep(0)}
                className="w-full px-4 py-3 rounded-2xl border bg-blue-50/90 border-blue-200 text-blue-950 font-bold text-base flex items-center justify-between cursor-pointer hover:bg-blue-100/70 transition-colors"
              >
                <span>{tr('Start Point: Delhi', 'शुरुआत: दिल्ली', 'શરૂઆત: દિલ્હી')}</span>
                <span className="text-sm font-semibold text-blue-700 tabular-nums">0 km</span>
              </button>

              <div className="space-y-2.5">
                {ROAD_LEGS.map((leg, idx) => {
                  const revealed = tripStep >= idx + 1;
                  if (!revealed) {
                    return (
                      <button
                        key={leg.from}
                        type="button"
                        onClick={() => setTripStep(idx + 1)}
                        className="w-full px-4 py-3 rounded-2xl border border-dashed border-slate-300 bg-white/60 hover:bg-white hover:border-blue-300 flex items-center justify-between gap-3 text-slate-500 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2.5 font-semibold text-base">
                          <MapPin size={18} className="text-slate-400" />
                          <span>{tr(`Leg ${idx + 1}: ${leg.from} → ${leg.to}`, `पड़ाव ${idx + 1}: ${leg.hi}`, `તબક્કો ${idx + 1}: ${leg.gu}`)}</span>
                        </div>
                        <span className="px-3.5 py-1 rounded-full bg-slate-100 text-slate-500 font-bold text-sm tabular-nums">
                          {tr('Tap to reveal', 'देखने टैप करें', 'જોવા ટેપ કરો')}
                        </span>
                      </button>
                    );
                  }
                  return (
                    <motion.button
                      key={leg.from}
                      type="button"
                      onClick={() => setTripStep(idx + 1)}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`w-full px-4 py-3 rounded-2xl border-2 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        tripStep === idx + 1
                          ? 'bg-rose-50 border-rose-400 text-rose-950'
                          : 'bg-white border-emerald-300 text-slate-900 hover:bg-emerald-50/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 font-bold text-lg">
                        <MapPin size={18} className="text-rose-600 shrink-0" />
                        <span>{lang === 'hi' ? leg.hi : lang === 'gu' ? leg.gu : `${leg.from} → ${leg.to}`}</span>
                      </div>
                      <span className="px-4 py-1 rounded-full bg-blue-100 text-blue-900 font-bold text-base tabular-nums shrink-0">
                        {leg.km.toLocaleString()} km
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {tripStep === 4 && (
                <div className="px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 font-bold text-base tabular-nums">
                  {tr('Ready for the question: Total Distance = 1,600 + 590 + 670 + 1,055 = ? km', 'सवाल: कुल दूरी = 1,600 + 590 + 670 + 1,055 = ? किमी', 'પ્રશ્ન: કુલ અંતર = 1,600 + 590 + 670 + 1,055 = ? કિમી')}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tr(
              'Find the total distance covered by Nazrana and her friends: 1,600 + 590 + 670 + 1,055 km.',
              'नज़रना और उनके दोस्तों द्वारा तय की गई कुल दूरी निकालें: 1,600 + 590 + 670 + 1,055 किमी।',
              'નઝરાના અને તેના મિત્રોએ કાપેલું કુલ અંતર શોધો: 1,600 + 590 + 670 + 1,055 કિમી.'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-between gap-8 px-4">
            <div className="flex-1 flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowTwoStepSplit((s) => !s)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold border cursor-pointer transition-colors ${
                    showTwoStepSplit
                      ? 'bg-amber-100 border-amber-400 text-amber-950'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-amber-50'
                  }`}
                >
                  {showTwoStepSplit
                    ? tr('Hide 2-Pair Helper', 'मदद छिपाएँ', 'મદદ છુપાવો')
                    : tr('Break into 2 Easy Sums', '2 आसान भागों में तोड़ें', '2 સરળ ભાગમાં વહેંચો')}
                </button>
                {showTwoStepSplit && (
                  <span className="px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm font-semibold tabular-nums">
                    (1,600 + 590) = 2,190 &amp; (670 + 1,055) = 1,725
                  </span>
                )}
              </div>

              <div className="flex items-center">
                <span className="text-4xl font-bold text-slate-800 mr-2.5 mt-12">+</span>
                <div className="bg-[#E9DCE8] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden tabular-nums">
                  <div className="grid grid-cols-4 w-[264px] text-center">
                    {[0, 1, 2, 3].map((col) => {
                      const sKey = `carry-${col}`;
                      const arr = getQ2Arr(sKey);
                      const isHover = dragItem?.hover === sKey;
                      const isAct = q2ActiveSlot === sKey && arr.length === 0;
                      return (
                        <div
                          key={sKey}
                          className={`${col < 3 ? 'border-r' : ''} border-b-2 border-slate-700 py-1.5 px-1 flex items-center justify-center`}
                        >
                          {col < 3 ? (
                            <div
                              ref={(el) => {
                                q2SlotRefs.current[sKey] = el;
                              }}
                              onPointerDown={() => setQ2ActiveSlot(sKey)}
                              style={{ touchAction: 'none' }}
                              className={`w-11 h-7 rounded-full border-2 flex items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                                isHover
                                  ? 'border-blue-600 bg-blue-100 ring-2 ring-blue-300'
                                  : isAct
                                    ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200'
                                    : 'border-fuchsia-600 bg-white/80'
                              }`}
                            >
                              {arr.map((digit, dIdx) => (
                                <button
                                  key={dIdx}
                                  type="button"
                                  onPointerDown={(e) => startDrag('digit', digit, sKey, e, dIdx)}
                                  style={{ touchAction: 'none' }}
                                  className="min-w-[18px] h-5 px-1 rounded-full bg-fuchsia-100 hover:bg-rose-100 text-xs font-bold text-slate-900 flex items-center justify-center cursor-grab"
                                >
                                  {digit}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <div className="h-7" />
                          )}
                        </div>
                      );
                    })}

                    {[1600, 590, 670, 1055].map((num, rIdx) =>
                      toPaddedDigits(num, 4).map((d, col) => (
                        <div
                          key={`r${rIdx}-${col}`}
                          className={`${col < 3 ? 'border-r' : ''} border-slate-500/40 ${
                            rIdx === 3 ? 'border-b-[2.5px] border-slate-800' : ''
                          } h-8.5 flex items-center justify-center text-xl font-bold text-slate-900`}
                        >
                          {d ?? ''}
                        </div>
                      ))
                    )}

                    {q2Exp.map((expD, col) => {
                      const sKey = `ans-${col}`;
                      const arr = getQ2Arr(sKey);
                      const isColOk = evalQ2(arr) === expD;
                      const isHover = dragItem?.hover === sKey;
                      const cls = isHover
                        ? 'bg-blue-100 border-blue-600 ring-2 ring-blue-200'
                        : arr.length === 0
                          ? q2ActiveSlot === sKey
                            ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-200'
                            : 'bg-white/90 border-slate-400'
                          : q2Checked
                            ? isColOk
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                              : 'bg-rose-50 border-rose-500 text-rose-700'
                            : q2ActiveSlot === sKey
                              ? 'bg-sky-50 border-blue-500 ring-2 ring-blue-100'
                              : 'bg-sky-50 border-sky-500';
                      return (
                        <div
                          key={sKey}
                          className={`${col < 3 ? 'border-r' : ''} border-slate-500/40 border-b-[5px] border-double border-slate-800 h-12 flex items-center justify-center p-1`}
                        >
                          <div
                            ref={(el) => {
                              q2SlotRefs.current[sKey] = el;
                            }}
                            onPointerDown={() => setQ2ActiveSlot(sKey)}
                            style={{ touchAction: 'none' }}
                            className={`w-full h-9 rounded border-2 px-0.5 flex items-center justify-center gap-0.5 cursor-pointer transition-colors ${cls}`}
                          >
                            {arr.map((digit, dIdx) => (
                              <button
                                key={dIdx}
                                type="button"
                                onPointerDown={(e) => startDrag('digit', digit, sKey, e, dIdx)}
                                style={{ touchAction: 'none' }}
                                className={`rounded font-bold flex items-center justify-center cursor-grab ${
                                  arr.length === 2 ? 'w-5 h-7 text-xs bg-white border border-slate-300' : 'w-7 h-7 text-lg bg-white/85'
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

              <div className="flex items-center gap-3">
                <div className="flex flex-wrap gap-1.5 p-2 rounded-2xl bg-white/80 border border-slate-200">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onPointerDown={(e) => startDrag('digit', d, 'tray', e)}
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

      {stage === 3 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {roundStep === 0
              ? tr('First, round each large number to a Friendly Thousand to estimate sums quickly!', 'अंदाज़ा लगाने के लिए हर बड़ी संख्या को आसान हज़ार में सोचें!', 'ઝડપી અંદાજ માટે દરેક મોટી સંખ્યાને સરળ હજારમાં ફેરવો!')
              : tr('For 10,000: 5,000 + 5,000 = 10,000 → 4,840 + 5,205 = 10,045!', '10,000 के लिए: 5,000 + 5,000 = 10,000 → 4,840 + 5,205 = 10,045!', '10,000 માટે: 5,000 + 5,000 = 10,000 → 4,840 + 5,205 = 10,045!')}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-7 px-6">
            <StepDots total={3} current={roundStep} onSelect={setRoundStep} />

            <div className="flex flex-wrap justify-center gap-4">
              {Q3_NUMS.map((n, idx) => {
                const highlightEx = roundStep >= 1 && idx <= 1;
                return (
                  <div
                    key={n.val}
                    className={`px-6 py-4 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition-colors ${
                      highlightEx
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-100'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  >
                    <span className="text-3xl font-bold tabular-nums">{n.val.toLocaleString()}</span>
                    {roundStep >= 1 && (
                      <span className="px-3.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-base font-semibold tabular-nums">
                        {n.friendly}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {roundStep >= 2 && (
              <div className="px-6 py-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950 text-xl font-bold tabular-nums">
                4,840 + 5,205 = 10,045 → {tr('Just 45 away from 10,000!', '10,000 से सिर्फ़ 45 दूर!', '10,000 થી માત્ર 45 દૂર!')} ✓
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tr(
              `3. Which two numbers from 5,205, 6,220, 7,095, 8,455, and 4,840 have a sum closest to ${curTarget.target.toLocaleString()}?`,
              `3. 5,205, 6,220, 7,095, 8,455 और 4,840 में से किन दो संख्याओं का जोड़ ${curTarget.target.toLocaleString()} के सबसे करीब है?`,
              `3. 5,205, 6,220, 7,095, 8,455 અને 4,840 માંથી કઈ બે સંખ્યાનો સરવાળો ${curTarget.target.toLocaleString()} ની સૌથી નજીક છે?`
            )}
          </QuestionHeader>

          <div className="flex items-center justify-center gap-2 pt-0.5">
            <StepDots total={Q3_TARGETS.length} current={q3Idx} onSelect={setQ3Idx} />
            <div className="flex items-center gap-1 ml-3">
              {Q3_TARGETS.map((t, idx) => {
                const solved = q3CheckedMap[t.id] && isPairBest(q3Picks[t.id] ?? [null, null], t);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setQ3Idx(idx)}
                    className={`px-3 py-1 rounded-full text-sm font-semibold border tabular-nums cursor-pointer inline-flex items-center gap-1 transition-colors ${
                      idx === q3Idx
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : solved
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {t.tag} {t.target.toLocaleString()} {solved && <Check size={13} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-between gap-8 px-4">
            <div className="flex-1 flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {([0, 1] as const).map((slotIdx) => {
                  const val = curPair[slotIdx];
                  const sKey = `q3-${slotIdx}`;
                  const isHover = dragItem?.hover === sKey;
                  const cls = isHover
                    ? 'bg-blue-100 border-blue-600 text-blue-800 ring-3 ring-blue-200'
                    : val === null
                      ? q3ActiveSlot === slotIdx
                        ? 'bg-blue-50 border-blue-600 text-blue-500 ring-2 ring-blue-100'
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
                        className={`min-w-[130px] h-13 px-4 rounded-2xl border-2 text-2xl font-bold tabular-nums flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${cls}`}
                      >
                        <span>{val !== null ? val.toLocaleString() : '?'}</span>
                        {isQ3Checked && val !== null && (curQ3Right ? <Check size={17} /> : <X size={17} />)}
                      </button>
                      {slotIdx === 0 && <span className="text-3xl font-bold text-slate-700">+</span>}
                    </React.Fragment>
                  );
                })}

                {isQ3Checked && pairSum !== null && (
                  <span
                    className={`text-base font-bold tabular-nums px-4 py-2 rounded-2xl ${
                      curQ3Right ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                    }`}
                  >
                    = {pairSum.toLocaleString()} ({Math.abs(pairSum - curTarget.target).toLocaleString()} {tr('away', 'दूर', 'દૂર')})
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">
                    {tr('Drag or tap any 2 numbers (tap placed card to remove):', 'कोई भी 2 संख्याएँ चुनें या खींचें:', 'કોઈ પણ 2 સંખ્યા મૂકો કે ખેંચો:')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowFriendlyTags((s) => !s)}
                    className="px-3.5 py-1 rounded-full text-sm font-semibold bg-amber-100 border border-amber-300 text-amber-950 cursor-pointer"
                  >
                    {showFriendlyTags ? tr('Hide ≈ Hints', '≈ मदद छिपाएँ', '≈ મદદ છુપાવો') : tr('Show ≈ Hints', '≈ मदद दिखाएँ', '≈ મદદ બતાવો')}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2.5 p-3.5 rounded-2xl bg-white/80 border border-slate-200">
                  {Q3_NUMS.map((item) => {
                    const alreadyPlaced = curPair[0] === item.val || curPair[1] === item.val;
                    if (alreadyPlaced) {
                      return (
                        <span
                          key={item.val}
                          className="px-4 py-2 rounded-xl border-2 border-dashed border-slate-300 text-xl font-bold text-slate-300 tabular-nums"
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
                        className="px-4 py-2 rounded-xl bg-white border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50 flex flex-col items-center cursor-grab active:cursor-grabbing transition-colors"
                      >
                        <span className="text-xl font-bold text-blue-900 tabular-nums">{item.val.toLocaleString()}</span>
                        {showFriendlyTags && (
                          <span className="text-sm font-semibold text-amber-700 tabular-nums">{item.friendly}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

            <CartoonCalculator />
          </div>
        </div>
      )}

      {dragItem && (
        <DragGhostPortal>
          <div
            style={{
              position: 'fixed',
              left: dragItem.x,
              top: dragItem.y,
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
              zIndex: 9999,
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xl font-bold shadow-xl tabular-nums flex items-center justify-center"
          >
            {dragItem.kind === 'q3card' ? dragItem.val.toLocaleString() : dragItem.val}
          </div>
        </DragGhostPortal>
      )}

      <BottomActionDock
        showMiniMascot={stage > 0}
        mascotMood={isSuccess ? 'dance' : isQ3Checked || q2Checked ? 'thinking' : 'curious'}
        status={isSuccess ? 'success' : (stage === 2 && q2Checked && !q2AllRight) || (stage === 4 && isQ3Checked && !curQ3Right) ? 'warning' : 'info'}
        feedbackText={feedbackText}
        onPrevious={stage > 0 ? backSlide : undefined}
        actionLabel={actionLabel}
        onAction={handleDockAction}
      />
    </LessonStage>
  );
};
