import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Delete, Gift, RotateCcw, ShoppingBag, Train, Truck, Utensils, Wallet, X } from 'lucide-react';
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

const TrainRouteGraphic: React.FC<{ tripStep: number }> = ({ tripStep }) => {
  const { tr } = useI18n();
  const nodes = [
    { x: 100, title: tr('Kolkata', 'कोलकाता', 'કોલકાતા'), tag: '₹12,540', plus: true },
    { x: 300, title: tr('Food', 'खाना', 'જમવાનું'), tag: '−₹3,275', plus: false },
    { x: 500, title: tr('Varanasi', 'वाराणसी', 'વારાણસી'), tag: '+₹4,900', plus: true },
    { x: 700, title: tr('Ticket', 'टिकट', 'ટિકિટ'), tag: '−₹2,645', plus: false },
    { x: 900, title: tr('Delhi', 'दिल्ली', 'દિલ્હી'), tag: '−₹1,275', plus: false },
  ];
  const activeNode = nodes[Math.min(tripStep, nodes.length - 1)];
  const sleepers = Array.from({ length: 34 }, (_, i) => 52 + i * 27);

  return (
    <div className="w-full max-w-5xl rounded-3xl bg-gradient-to-b from-sky-100/85 via-sky-50/75 to-emerald-50/90 border-2 border-sky-200/90 shadow-xs overflow-hidden select-none">
      <svg viewBox="0 0 1000 228" className="w-full h-[222px] block">
        <defs>
          <linearGradient id="skyScene" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="72%" stopColor="#F0F9FF" />
            <stop offset="100%" stopColor="#DCFCE7" />
          </linearGradient>
          <linearGradient id="trainBlue" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="headlightCone" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Scenic Sky Backdrop */}
        <rect x="0" y="0" width="1000" height="150" fill="url(#skyScene)" />

        {/* Warm Sun & Soft Clouds */}
        <circle cx="88" cy="40" r="20" fill="#FDE047" fillOpacity="0.85" />
        <g fill="#FFFFFF" fillOpacity="0.88">
          <ellipse cx="220" cy="38" rx="34" ry="12" />
          <ellipse cx="244" cy="34" rx="22" ry="10" />
          <ellipse cx="595" cy="32" rx="38" ry="12" />
          <ellipse cx="622" cy="28" rx="24" ry="10" />
          <ellipse cx="835" cy="44" rx="30" ry="10" />
        </g>

        {/* Distant Rolling Hills */}
        <path
          d="M 0,142 Q 140,86 280,132 Q 430,82 590,130 Q 760,84 1000,134 L 1000,150 L 0,150 Z"
          fill="#BBF7D0"
          fillOpacity="0.65"
        />

        {/* River & Arched Stone Bridge near Varanasi */}
        <path d="M 380,146 Q 430,136 475,146 L 475,152 L 380,152 Z" fill="#7DD3FC" fillOpacity="0.7" />

        {/* Station Platform Canopies at Kolkata (100), Varanasi (500), Delhi (900) */}
        {[100, 500, 900].map((sx, i) => (
          <g key={`st-${sx}`} transform={`translate(${sx}, 0)`}>
            <rect x="-34" y="90" width="68" height="4" rx="2" fill={i === 2 ? '#DC2626' : '#0284C7'} />
            <path d="M -38,90 L 0,76 L 38,90 Z" fill={i === 2 ? '#EF4444' : '#38BDF8'} fillOpacity="0.85" />
            <line x1="-26" y1="94" x2="-26" y2="144" stroke="#64748B" strokeWidth="3" />
            <line x1="26" y1="94" x2="26" y2="144" stroke="#64748B" strokeWidth="3" />
            <rect x="-18" y="100" width="36" height="12" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="-10" y1="106" x2="10" y2="106" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
          </g>
        ))}

        {/* Decorative Green Trees */}
        {[195, 425, 625, 810].map((tx) => (
          <g key={`tree-${tx}`} transform={`translate(${tx}, 144)`}>
            <rect x="-2.5" y="-14" width="5" height="14" fill="#92400E" />
            <circle cx="0" cy="-22" r="12" fill="#22C55E" fillOpacity="0.8" />
            <circle cx="-8" cy="-16" r="8" fill="#16A34A" fillOpacity="0.75" />
          </g>
        ))}

        {/* Track Gravel Ballast & Meadow Ground */}
        <rect x="0" y="150" width="1000" height="78" fill="#F8FAFC" />
        <rect x="0" y="144" width="1000" height="12" fill="#E2E8F0" />

        {/* Railway Sleepers (Ties) */}
        {sleepers.map((sx) => (
          <rect key={sx} x={sx} y="145" width="10" height="9" rx="1.5" fill="#94A3B8" fillOpacity="0.65" />
        ))}

        {/* Continuous Steel Rail Base */}
        <line x1="40" y1="146" x2="960" y2="146" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
        <line x1="40" y1="150" x2="960" y2="150" stroke="#475569" strokeWidth="2" strokeLinecap="round" />

        {/* Active Progress Rail Highlight */}
        <motion.line
          x1="100"
          y1="146"
          x2={activeNode.x}
          y2="146"
          stroke="#2563EB"
          strokeWidth="4.5"
          strokeLinecap="round"
          initial={false}
          animate={{ x2: activeNode.x }}
          transition={{ type: 'spring', stiffness: 160, damping: 22 }}
        />

        {/* Express Train (Passenger Coach + Aerodynamic Locomotive) riding on steel rail y=146 */}
        <motion.g
          initial={false}
          animate={{ x: activeNode.x - 68, y: 0 }}
          transition={{ type: 'spring', stiffness: 155, damping: 21 }}
        >
          {/* Headlight Glow Beam */}
          <polygon points="128,128 166,116 166,140" fill="url(#headlightCone)" />

          {/* Pantograph on Locomotive Roof */}
          <path d="M 86,98 L 94,90 L 104,90 L 110,98" fill="none" stroke="#475569" strokeWidth="2" strokeLinejoin="round" />
          <line x1="88" y1="89" x2="108" y2="89" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />

          {/* Passenger Coach */}
          <rect x="0" y="102" width="56" height="34" rx="6" fill="#1E40AF" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="1" y="122" width="54" height="5" fill="#FACC15" />
          {[6, 19, 32, 44].map((wx) => (
            <rect key={wx} x={wx} y="108" width="9" height="10" rx="2" fill="#E0F2FE" />
          ))}

          {/* Coupler */}
          <rect x="55" y="124" width="6" height="5" fill="#334155" />

          {/* Aerodynamic Express Locomotive */}
          <path
            d="M 60,102 L 114,102 Q 124,102 128,118 L 130,132 Q 130,136 124,136 L 60,136 Z"
            fill="url(#trainBlue)"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <path d="M 61,122 L 128,122 L 129,127 L 61,127 Z" fill="#F59E0B" />
          {/* Cab Windshield & Windows */}
          <path d="M 105,106 L 117,106 L 123,118 L 105,118 Z" fill="#BAE6FD" />
          <rect x="68" y="107" width="12" height="10" rx="2" fill="#E0F2FE" />
          <rect x="85" y="107" width="12" height="10" rx="2" fill="#E0F2FE" />
          {/* Front Headlight */}
          <circle cx="127" cy="129" r="3.2" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1" />

          {/* Bogie Frames & Wheels on the rail (y=141) */}
          {[12, 24, 44, 72, 92, 114].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="140" r="5" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.5" />
              <circle cx={cx} cy="140" r="1.8" fill="#94A3B8" />
            </g>
          ))}
        </motion.g>

        {/* Track Station Dots + Non-Overlapping Labels & Badges BELOW the Rail */}
        {nodes.map((n, idx) => {
          const reached = tripStep >= idx;
          const isCur = tripStep === idx;
          return (
            <g key={n.title}>
              <circle
                cx={n.x}
                cy={148}
                r={isCur ? 9 : 6.5}
                fill={reached ? (n.plus ? '#10B981' : '#F43F5E') : '#94A3B8'}
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <line
                x1={n.x}
                y1={157}
                x2={n.x}
                y2={166}
                stroke={reached ? '#94A3B8' : '#CBD5E1'}
                strokeWidth="1.5"
              />
              <text
                x={n.x}
                y={182}
                textAnchor="middle"
                fill={isCur ? '#1D4ED8' : reached ? '#0F172A' : '#64748B'}
                fontSize="14.5"
                fontWeight="700"
              >
                {n.title}
              </text>
              <rect
                x={n.x - 42}
                y={192}
                width="84"
                height="24"
                rx="12"
                fill={reached ? (n.plus ? '#ECFDF5' : '#FFF1F2') : '#F1F5F9'}
                stroke={reached ? (n.plus ? '#10B981' : '#F43F5E') : '#CBD5E1'}
                strokeWidth={isCur ? '2' : '1.4'}
              />
              <text
                x={n.x}
                y={208}
                textAnchor="middle"
                fill={reached ? (n.plus ? '#047857' : '#BE123C') : '#94A3B8'}
                fontSize="13"
                fontWeight="700"
              >
                {reached ? n.tag : '?'}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const TOTAL_SLIDES = 7;

export const Page9: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [tripStep, setTripStep] = useState(0);
  const [schoolStoryStep, setSchoolStoryStep] = useState(0);
  const [truckStoryStep, setTruckStoryStep] = useState(0);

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
  const boxRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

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
    setShowClue(false);
    setShowAnswer(false);
    dragRef.current = null;
    setDragDigit(null);
    if (stage === 2) setActiveBox('q2-in');
    else if (stage === 4) setActiveBox('q3-sum');
    else if (stage === 6) setActiveBox('q4-loaded');
  }, [stage]);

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
    setCheckedStages((p) => ({ ...p, [st]: false }));
    if (st === 1) setTripStep(0);
    else if (st === 2) {
      setBoxDigits((p) => ({ ...p, 'q2-in': [], 'q2-out': [], 'q2-left': [] }));
      setActiveBox('q2-in');
    } else if (st === 3) setSchoolStoryStep(0);
    else if (st === 4) {
      setBoxDigits((p) => ({ ...p, 'q3-sum': [] }));
      setQ3Estimate(null);
      setActiveBox('q3-sum');
    } else if (st === 5) setTruckStoryStep(0);
    else if (st === 6) {
      setBoxDigits((p) => ({ ...p, 'q4-loaded': [], 'q4-left': [] }));
      setActiveBox('q4-loaded');
    }
  };

  const handlerRef = useRef({ activeBox, appendDigitToBox, removeDigitFromBox });
  handlerRef.current = { activeBox, appendDigitToBox, removeDigitFromBox };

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
    stage === 1 || stage === 2
      ? tr('Total IN = 12,540 + 4,900 = 17,440. Total SPENT = 3,275 + 2,645 + 1,275 = 7,195. Subtract both!', 'कुल आया = 12,540 + 4,900 = 17,440। कुल खर्च = 3,275 + 2,645 + 1,275 = 7,195। दोनों घटाएँ!', 'કુલ આવક = 17,440 અને કુલ ખર્ચ = 7,195. બંનેની બાદબાકી કરો!')
      : stage === 3 || stage === 4
        ? tr('Easy guess: 40k + 10k + 20k = 70k (Yes!). Exact sum: 39,785 + 9,545 + 19,548.', 'अंदाज़ा: 40k + 10k + 20k = 70k (हाँ!)। सही जोड़: 39,785 + 9,545 + 19,548।', 'અંદાજ: 40k + 10k + 20k = 70k! સાચો સરવાળો: 39,785 + 9,545 + 19,548.')
        : tr('Part (a): 3,675 + 2,850. Part (b): 8,250 − answer from (a)!', 'भाग (a): 3,675 + 2,850। भाग (b): 8,250 − (a) का उत्तर!', 'ભાગ (a): 3,675 + 2,850. ભાગ (b): 8,250 − (a) નો જવાબ!');

  const answerText =
    stage <= 2
      ? 'IN = ₹17,440 | SPENT = ₹7,195 | Left = ₹10,245'
      : stage <= 4
        ? 'Yes! Exact Cost = ₹68,878 (₹1,622 left)'
        : 'Loaded = 6,525 kg | Space Left = 1,725 kg';

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-9');
      nextTopic();
    }
  };

  const backSlide = () => {
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const handleDockAction = () => {
    if (stage === 1 && tripStep < 4) {
      setTripStep((s) => s + 1);
      return;
    }
    if (stage === 3 && schoolStoryStep < 2) {
      setSchoolStoryStep((s) => s + 1);
      return;
    }
    if (stage === 5 && truckStoryStep < 2) {
      setTruckStoryStep((s) => s + 1);
      return;
    }
    nextSlide();
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 0) {
      setTripStep(0);
      setSchoolStoryStep(0);
      setTruckStoryStep(0);
      setBoxDigits({});
      setCheckedStages({});
      setQ3Estimate(null);
      setVisitedSlides([1]);
    } else {
      resetCurrentStage(stage);
    }
  };

  const renderMultiBox = (boxKey: string, isCorrect: boolean, isCheckedNow: boolean, placeholder = '?') => {
    const arr = boxDigits[boxKey] ?? [];
    const isAct = activeBox === boxKey;
    const isHover = dragDigit?.hover === boxKey;
    const cls = isHover
      ? 'bg-blue-100 border-blue-600 ring-2 ring-blue-200'
      : arr.length === 0
        ? isAct
          ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-100 text-blue-500'
          : 'bg-white border-dashed border-slate-400 text-slate-400'
        : isCheckedNow
          ? isCorrect
            ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
            : 'bg-rose-50 border-rose-500 text-rose-700'
          : isAct
            ? 'bg-sky-50 border-blue-500 ring-2 ring-blue-100'
            : 'bg-sky-50 border-sky-500';

    return (
      <div
        ref={(el) => {
          boxRefs.current[boxKey] = el;
        }}
        onPointerDown={() => setActiveBox(boxKey)}
        style={{ touchAction: 'none' }}
        className={`min-w-[140px] h-11 px-2.5 rounded-xl border-2 flex items-center justify-center gap-1 cursor-pointer transition-colors ${cls}`}
      >
        {arr.length === 0 ? (
          <span className="text-base font-bold">{placeholder}</span>
        ) : (
          arr.map((d, dIdx) => (
            <button
              key={dIdx}
              type="button"
              onPointerDown={(e) => startDigitDrag(d, boxKey, e, dIdx)}
              style={{ touchAction: 'none' }}
              className="w-7 h-7 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 text-lg font-bold text-slate-900 flex items-center justify-center cursor-grab active:cursor-grabbing tabular-nums"
            >
              {d}
            </button>
          ))
        )}
        {isCheckedNow && arr.length > 0 && (isCorrect ? <Check size={16} className="ml-1 shrink-0" /> : <X size={16} className="ml-1 shrink-0" />)}
      </div>
    );
  };

  const walletVals = [12540, 9265, 14165, 11520, 10245];
  const curWallet = walletVals[tripStep] ?? 12540;

  const partLabel =
    stage <= 2 ? 'Q2' : stage <= 4 ? 'Q3' : 'Q4';

  const dockActionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : stage === 1 && tripStep < 4
        ? tr('Next Stop', 'अगला पड़ाव', 'આગળનો તબક્કો')
        : stage === 3 && schoolStoryStep < 2
          ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
          : stage === 5 && truckStoryStep < 2
            ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
            : stage === TOTAL_SLIDES - 1
              ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
              : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const dockStatus: 'ready' | 'success' | 'info' | 'warning' =
    (stage === 2 && s2AllRight) || (stage === 4 && s4AllRight) || (stage === 6 && s6AllRight)
      ? 'success'
      : (stage === 2 && checkedStages[2] && !s2AllRight) ||
          (stage === 4 && checkedStages[4] && !s4AllRight) ||
          (stage === 6 && checkedStages[6] && !s6AllRight)
        ? 'warning'
        : 'info';

  const dockFeedback =
    stage === 0
      ? tr('Three real-world travel & money stories using addition and subtraction.', 'जोड़ और घटाव पर आधारित तीन मज़ेदार जीवन-कहानियाँ।', 'સરવાળા અને બાદબાકીની ત્રણ રોજિંદી વાર્તાઓ.')
      : stage === 1
        ? tr(`Mary’s wallet updates at every stop: ₹${curWallet.toLocaleString()}.`, `हर पड़ाव पर मैरी के पैसे: ₹${curWallet.toLocaleString()}.`, `દરેક સ્ટેશને મેરીના પૈસા: ₹${curWallet.toLocaleString()}.`)
        : stage === 2
          ? s2AllRight
            ? tr('Total IN ₹17,440 − SPENT ₹7,195 = ₹10,245 left!', 'कुल आया ₹17,440 − खर्च ₹7,195 = ₹10,245 बचे!', 'કુલ આવક ₹17,440 − ખર્ચ ₹7,195 = ₹10,245 બાકી!')
            : tr('Find Total IN, Total SPENT, and subtract using the calculator.', 'कुल आया, कुल खर्च जोड़ें और दोनों को घटाएँ।', 'કુલ આવક અને ખર્ચ ગણી બાદબાકી કરો.')
          : stage === 3
            ? tr('40,000 + 10,000 + 20,000 = ₹70,000 — estimate before adding exact digits!', '40,000 + 10,000 + 20,000 = ₹70,000 — पहले अंदाज़ा लगाएँ!', '40,000 + 10,000 + 20,000 = ₹70,000 — પહેલાં અંદાજ લગાવો!')
            : stage === 4
              ? s4AllRight
                ? tr('Yes! Total cost is ₹68,878, which fits inside ₹70,500!', 'हाँ! कुल खर्च ₹68,878, ₹70,500 के अंदर है!', 'હા! કુલ ખર્ચ ₹68,878 એ ₹70,500 ની અંદર છે!')
                : tr('Pick Yes/No estimate and calculate the exact total cost.', 'अंदाज़ा चुनें और तीनों कीमतें जोड़ें।', 'અંદાજ પસંદ કરી કુલ ખર્ચ ગણો.')
              : stage === 5
                ? tr('Max load is 8,250 kg; Cement (3,675 kg) + Steel (2,850 kg) leave extra space.', 'अधिकतम क्षमता 8,250 किग्रा; सीमेंट + स्टील के बाद कुछ जगह बाकी है।', 'મહત્તમ ક્ષમતા 8,250 કિગ્રા; સિમેન્ટ + સ્ટીલ પછી જગ્યા બાકી છે.')
                : s6AllRight
                  ? tr('Total loaded = 6,525 kg; empty capacity left = 1,725 kg!', 'कुल लदा वज़न = 6,525 किग्रा; बाकी जगह = 1,725 किग्रा!', 'કુલ ભરેલું = 6,525 કિગ્રા; બાકી જગ્યા = 1,725 કિગ્રા!')
                  : tr('Add Cement + Steel first, then subtract from 8,250 kg.', 'पहले सीमेंट + स्टील जोड़ें, फिर 8,250 से घटाएँ।', 'પહેલાં સિમેન્ટ + સ્ટીલ ઉમેરો, પછી 8,250 માંથી બાદ કરો.');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={tr('Let Us Solve', 'आओ हल करें', 'ચાલો ઉકેલીએ')}
        partLabel={partLabel}
        subtitle={tr('Book p. 51', 'पृष्ठ 51', 'પાનું 51')}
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
          headline={tr('Meet Mary! Train Journey, School Council & Factory Truck', 'मिलो मैरी से! रेल यात्रा, स्कूल परिषद और ट्रक के सवाल', 'મળો મેરીને! ટ્રેનની સફર, શાળા ખરીદી અને ફેક્ટરી ટ્રક')}
          body={tr(
            'Mary starts her train journey from Kolkata to Delhi with ₹12,540. Follow her expenses, then help the school council and a factory truck driver!',
            'मैरी ₹12,540 लेकर कोलकाता से दिल्ली की रेल यात्रा पर चलती है। आइए उसका हिसाब लगाएँ और स्कूल व ट्रक के सवाल हल करें!',
            'મેરી ₹12,540 લઈને કોલકાતાથી દિલ્હી જાય છે. ચાલો તેનો હિસાબ કરીએ અને શાળા તથા ટ્રકના કોયડા ઉકેલીએ!'
          )}
          visual={
            <img
              src={`${import.meta.env.BASE_URL}images/mary-hero.jpg`}
              alt="Mary at the railway station ready for her journey"
              className="w-76 h-52 object-cover rounded-2xl border border-white/80 shadow-md"
            />
          }
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              'Q2: Mary starts from Kolkata to Delhi with ₹12,540. She spends ₹3,275 on food, receives ₹4,900 from her uncle in Varanasi, and spends ₹2,645 on a ticket and ₹1,275 on gifts. How much money does she have left at the end of her trip?',
              'प्र.2: मैरी ₹12,540 लेकर कोलकाता से दिल्ली जाती है। खाने पर ₹3,275 खर्च, वाराणसी में चाचा से ₹4,900 मिले, और टिकट व उपहार पर ₹2,645 व ₹1,275 खर्च हुए। यात्रा के अंत में उसके पास कुल कितने रुपये बचे?',
              'પ્ર.2: મેરી ₹12,540 લઈ કોલકાતાથી દિલ્હી જાય છે. જમવા પર ₹3,275 ખર્ચ, વારાણસીમાં કાકા તરફથી ₹4,900 મળ્યા, અને ટિકિટ ₹2,645 તથા ભેટ ₹1,275 ખર્ચ્યા. મુસાફરીના અંતે તેની પાસે કેટલા રૂપિયા બાકી રહે?'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-4">
            {/* Top Progress + Live Wallet Row */}
            <div className="w-full max-w-5xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <StepDots total={5} current={tripStep} onSelect={setTripStep} />
                <span className="text-base font-semibold text-slate-700 tabular-nums">
                  {[
                    tr('Stop 1: Starts from Kolkata', 'पड़ाव 1: कोलकाता से शुरुआत', 'તબક્કો 1: કોલકાતાથી શરૂઆત'),
                    tr('Stop 2: Buys food on the train', 'पड़ाव 2: यात्रा में खाने पर खर्च', 'તબક્કો 2: મુસાફરીમાં જમવાનો ખર્ચ'),
                    tr('Stop 3: Uncle gift in Varanasi', 'पड़ाव 3: वाराणसी में चाचा का उपहार', 'તબક્કો 3: વારાણસીમાં કાકાની ભેટ'),
                    tr('Stop 4: Buys Delhi train ticket', 'पड़ाव 4: दिल्ली ट्रेन का टिकट', 'તબક્કો 4: દિલ્હીની ટ્રેનની ટિકિટ'),
                    tr('Stop 5: Buys souvenirs in Delhi', 'पड़ाव 5: दिल्ली में उपहार की खरीदारी', 'તબક્કો 5: દિલ્હીમાં ભેટની ખરીદી'),
                  ][tripStep]}
                </span>
              </div>

              <div className="inline-flex items-center gap-3 px-5 py-2 rounded-2xl bg-white/95 border-2 border-blue-200 shadow-xs shrink-0">
                <Wallet size={20} className="text-blue-600" />
                <span className="text-base font-semibold text-slate-600">
                  {tr('Mary’s Wallet Now:', 'मैरी के पास बचे पैसे:', 'મેરીના પાકીટમાં અત્યારે:')}
                </span>
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  ₹{curWallet.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Full-Width Express Railway Diorama */}
            <TrainRouteGraphic tripStep={tripStep} />

            {/* 5 Interactive Station Cards with Running Balance */}
            <div className="grid grid-cols-5 gap-3 w-full max-w-5xl text-center">
              {[
                { icon: <Wallet size={17} />, label: tr('Kolkata', 'कोलकाता', 'કોલકાતા'), val: '₹12,540', plus: true, bal: 12540 },
                { icon: <Utensils size={17} />, label: tr('Food', 'खाना', 'જમવાનું'), val: '−₹3,275', plus: false, bal: 9265 },
                { icon: <Gift size={17} />, label: tr('Uncle Gift', 'उपहार', 'ભેટ'), val: '+₹4,900', plus: true, bal: 14165 },
                { icon: <Train size={17} />, label: tr('Ticket', 'टिकट', 'ટિકિટ'), val: '−₹2,645', plus: false, bal: 11520 },
                { icon: <ShoppingBag size={17} />, label: tr('Delhi', 'दिल्ली', 'દિલ્હી'), val: '−₹1,275', plus: false, bal: 10245 },
              ].map((st, idx) => {
                const isCur = tripStep === idx;
                const reached = tripStep >= idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTripStep(idx)}
                    className={`flex flex-col items-center gap-1.5 px-3 py-3 rounded-2xl border-2 cursor-pointer transition-colors ${
                      isCur
                        ? 'bg-blue-50 border-blue-500 shadow-xs'
                        : reached
                          ? 'bg-white border-slate-200 hover:border-blue-300'
                          : 'bg-white/60 border-slate-200 opacity-55 hover:opacity-85'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isCur
                            ? 'bg-blue-600 text-white'
                            : st.plus
                              ? 'bg-emerald-500 text-white'
                              : 'bg-rose-500 text-white'
                        }`}
                      >
                        {st.icon}
                      </span>
                      <span className="text-base font-bold text-slate-900">{st.label}</span>
                    </div>
                    <span className={`text-lg font-bold tabular-nums ${st.plus ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {st.val}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      {reached ? `${tr('Wallet:', 'कुल:', 'બાકી:')} ₹${st.bal.toLocaleString()}` : tr('Tap to visit', 'देखने टैप करें', 'જોવા ટેપ કરો')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr('How much money does Mary have left at the end of her trip?', 'यात्रा के अंत में मैरी के पास कितने पैसे बचे हैं?', 'મુસાફરીના અંતે મેરી પાસે કેટલા પૈસા બચ્યા?')}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <div className="flex-1 max-w-xl space-y-3">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-2.5">
                <span className="text-lg font-bold text-emerald-800 tabular-nums">
                  1. {tr('Total IN:', 'कुल आया:', 'કુલ આવક:')} 12,540 + 4,900 =
                </span>
                {renderMultiBox('q2-in', s2InOk, Boolean(checkedStages[2]))}
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-2.5">
                <span className="text-lg font-bold text-rose-800 tabular-nums">
                  2. {tr('Total SPENT:', 'कुल खर्च:', 'કુલ ખર્ચ:')} 3,275 + 2,645 + 1,275 =
                </span>
                {renderMultiBox('q2-out', s2OutOk, Boolean(checkedStages[2]))}
              </div>
              <div className="flex items-center justify-between gap-3 pb-1">
                <span className="text-lg font-bold text-blue-900 tabular-nums">
                  3. {tr('Money LEFT (IN − SPENT):', 'बचे पैसे (आया − खर्च):', 'બાકી પૈસા (આવક − ખર્ચ):')}
                </span>
                {renderMultiBox('q2-left', s2LeftOk, Boolean(checkedStages[2]))}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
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
                {((boxDigits['q2-in']?.length ?? 0) > 0 || (boxDigits['q2-out']?.length ?? 0) > 0 || (boxDigits['q2-left']?.length ?? 0) > 0) && !s2AllRight && (
                  <button
                    type="button"
                    onClick={() => setCheckedStages((p) => ({ ...p, 2: true }))}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold cursor-pointer"
                  >
                    <Check size={17} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                  </button>
                )}
                {((boxDigits['q2-in']?.length ?? 0) > 0 || (boxDigits['q2-out']?.length ?? 0) > 0 || (boxDigits['q2-left']?.length ?? 0) > 0 || checkedStages[2]) && (
                  <button
                    type="button"
                    onClick={() => resetCurrentStage(2)}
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

      {stage === 3 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              'Q3: The school council raised ₹70,500. They want to buy Maths Lab games (₹39,785), books (₹9,545), and sports equipment (₹19,548). How much will these items cost in total, and is ₹70,500 enough?',
              'प्र.3: स्कूल परिषद ने ₹70,500 इकट्ठा किए। वे गणित खेल (₹39,785), किताबें (₹9,545) और खेल सामान (₹19,548) खरीदना चाहते हैं। कुल कितना खर्च होगा और क्या ₹70,500 पर्याप्त हैं?',
              'પ્ર.3: શાળા પરિષદે ₹70,500 ભેગા કર્યા. ગણિત રમતો (₹39,785), પુસ્તકો (₹9,545) અને રમત સાધનો (₹19,548) ખરીદવા છે. કુલ કેટલો ખર્ચ થશે અને શું ₹70,500 પૂરતા છે?'
            )}
          </QuestionHeader>

          <StepDots total={3} current={schoolStoryStep} onSelect={setSchoolStoryStep} />

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <img
              src={`${import.meta.env.BASE_URL}images/school-council.jpg`}
              alt="School students buying maths lab games, books and sports gear"
              className="w-76 h-56 object-cover rounded-2xl border border-white/80 shadow-sm shrink-0"
            />

            <div className="max-w-lg space-y-3 tabular-nums">
              <div className="flex items-center gap-3 text-xl font-bold text-slate-800">
                <span className="px-3.5 py-1 rounded-full bg-sky-100 text-sky-900 text-base font-semibold w-36 text-center">{tr('Maths Games', 'मैथ्स खेल', 'ગણિત રમતો')}</span>
                <span>₹39,785</span>
                {schoolStoryStep >= 1 && <span className="text-amber-700 font-semibold">→ ≈ ₹40,000</span>}
              </div>
              <div className="flex items-center gap-3 text-xl font-bold text-slate-800">
                <span className="px-3.5 py-1 rounded-full bg-violet-100 text-violet-900 text-base font-semibold w-36 text-center">{tr('Books', 'किताबें', 'પુસ્તકો')}</span>
                <span>₹9,545</span>
                {schoolStoryStep >= 1 && <span className="text-amber-700 font-semibold">→ ≈ ₹10,000</span>}
              </div>
              <div className="flex items-center gap-3 text-xl font-bold text-slate-800">
                <span className="px-3.5 py-1 rounded-full bg-rose-100 text-rose-900 text-base font-semibold w-36 text-center">{tr('Sports Kit', 'खेल सामान', 'રમતગમત')}</span>
                <span>₹19,548</span>
                {schoolStoryStep >= 1 && <span className="text-amber-700 font-semibold">→ ≈ ₹20,000</span>}
              </div>

              {schoolStoryStep >= 2 && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 font-semibold text-lg">
                  40,000 + 10,000 + 20,000 = ₹70,000 (&lt; ₹70,500)
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              'Q3: Is ₹70,500 enough to buy all three items, and how much money will the school council spend in total?',
              'प्र.3: क्या तीनों वस्तुएँ खरीदने के लिए ₹70,500 पर्याप्त हैं, और स्कूल परिषद कुल कितने रुपये खर्च करेगी?',
              'પ્ર.3: શું ત્રણેય વસ્તુઓ ખરીદવા ₹70,500 પૂરતા છે, અને શાળા પરિષદ કુલ કેટલા રૂપિયા ખર્ચશે?'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <div className="flex-1 max-w-xl space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <span className="text-lg font-bold text-slate-900">
                  (a) {tr('Is ₹70,500 enough?', 'क्या ₹70,500 पर्याप्त हैं?', 'શું ₹70,500 પૂરતા છે?')}
                </span>
                <div className="flex gap-2">
                  {(['yes', 'no'] as const).map((ans) => {
                    const sel = q3Estimate === ans;
                    const cls = !sel
                      ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      : !checkedStages[4]
                        ? 'bg-blue-600 border-blue-600 text-white'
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
                        className={`px-5 py-2 rounded-full border-2 text-base font-bold cursor-pointer transition-colors ${cls}`}
                      >
                        {ans === 'yes' ? tr('Yes!', 'हाँ!', 'હા!') : tr('No', 'नहीं', 'ના')}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pb-1">
                <span className="text-lg font-bold text-blue-900 tabular-nums">
                  (b) ₹39,785 + ₹9,545 + ₹19,548 =
                </span>
                {renderMultiBox('q3-sum', s4SumOk, Boolean(checkedStages[4]))}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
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
                {(boxDigits['q3-sum']?.length ?? 0) > 0 && q3Estimate !== null && !s4AllRight && (
                  <button
                    type="button"
                    onClick={() => setCheckedStages((p) => ({ ...p, 4: true }))}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold cursor-pointer"
                  >
                    <Check size={17} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                  </button>
                )}
                {((boxDigits['q3-sum']?.length ?? 0) > 0 || q3Estimate !== null || checkedStages[4]) && (
                  <button
                    type="button"
                    onClick={() => resetCurrentStage(4)}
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

      {stage === 5 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              'Q4: A factory truck can carry up to 8,250 kg of goods. Workers load 3,675 kg of cement and 2,850 kg of steel. How much total weight is loaded, and how much more weight can it carry?',
              'प्र.4: एक फ़ैक्ट्री ट्रक अधिकतम 8,250 किग्रा वज़न ले जा सकता है। इसमें 3,675 किग्रा सीमेंट और 2,850 किग्रा स्टील लादा गया है। कुल कितना वज़न लदा है और कितना और लादा जा सकता है?',
              'પ્ર.4: ફેક્ટરીની ટ્રક મહત્તમ 8,250 કિગ્રા વજન લઈ જઈ શકે છે. તેમાં 3,675 કિગ્રા સિમેન્ટ અને 2,850 કિગ્રા સ્ટીલ ભરેલ છે. કુલ કેટલું વજન ભરાયું અને હજુ કેટલું વધુ ભરી શકાય?'
            )}
          </QuestionHeader>

          <StepDots total={3} current={truckStoryStep} onSelect={setTruckStoryStep} />

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <img
              src={`${import.meta.env.BASE_URL}images/factory-truck.jpg`}
              alt="Cargo truck loaded with cement and steel at factory"
              className="w-76 h-56 object-cover rounded-2xl border border-white/80 shadow-sm shrink-0"
            />

            <div className="flex-1 max-w-md space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-base font-semibold">
                <Truck size={16} /> {tr('Max Capacity: 8,250 kg', 'अधिकतम क्षमता: 8,250 किग्रा', 'મહત્તમ ક્ષમતા: 8,250 કિગ્રા')}
              </div>

              <div className="text-xl font-bold text-slate-900 leading-snug">
                {truckStoryStep === 0
                  ? tr('This big truck can carry 8,250 kg total weight.', 'यह बड़ा ट्रक कुल 8,250 किग्रा वज़न उठा सकता है।', 'આ મોટી ટ્રક કુલ 8,250 કિગ્રા વજન ઉપાડી શકે છે.')
                  : truckStoryStep === 1
                    ? tr('First, workers load 3,675 kg Cement + 2,850 kg Steel.', 'पहले इसमें 3,675 किग्रा सीमेंट और 2,850 किग्रा स्टील लादा गया।', 'પહેલાં તેમાં 3,675 કિગ્રા સિમેન્ટ અને 2,850 કિગ્રા સ્ટીલ ભર્યા.')
                    : tr('There is still empty capacity left at the back! Let us calculate both parts.', 'ट्रक में अभी भी खाली जगह बाकी है! आइए दोनों भाग हल करें।', 'ટ્રકમાં હજુ ખાલી જગ્યા બાકી છે! ચાલો બંને ભાગ ઉકેલીએ.')}
              </div>

              <div className="w-full space-y-1.5">
                <div className="w-full h-8 rounded-full bg-slate-200 overflow-hidden flex">
                  <motion.div
                    animate={{ width: truckStoryStep >= 1 ? '44.5%' : '0%' }}
                    transition={{ duration: 0.5 }}
                    className="h-full bg-amber-400 flex items-center justify-center text-sm font-bold text-amber-950 overflow-hidden tabular-nums"
                  >
                    {truckStoryStep >= 1 && '3,675 kg'}
                  </motion.div>
                  <motion.div
                    animate={{ width: truckStoryStep >= 1 ? '34.5%' : '0%' }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="h-full bg-sky-500 flex items-center justify-center text-sm font-bold text-white overflow-hidden tabular-nums"
                  >
                    {truckStoryStep >= 1 && '2,850 kg'}
                  </motion.div>
                  {truckStoryStep >= 2 && (
                    <div className="flex-1 h-full bg-emerald-100 flex items-center justify-center text-sm font-bold text-emerald-800">
                      ? kg
                    </div>
                  )}
                </div>
                <div className="flex justify-between text-sm font-semibold text-slate-600 tabular-nums">
                  <span>0 kg</span>
                  <span>8,250 kg</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {stage === 6 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              '(a) What is the total weight loaded onto the truck? (b) How much more weight can be loaded?',
              '(a) ट्रक में कुल कितना वज़न लादा गया? (b) इसमें कितना और वज़न लादा जा सकता है?',
              '(a) ટ્રકમાં કુલ કેટલું વજન ભરેલ છે? (b) હજુ કેટલું વધુ વજન ભરી શકાય?'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <div className="flex-1 max-w-xl space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <span className="text-lg font-bold text-sky-900 tabular-nums">
                  (a) {tr('Total Loaded (3,675 + 2,850):', 'कुल लदा वज़न (3,675 + 2,850):', 'કુલ ભરેલું વજન:')}
                </span>
                {renderMultiBox('q4-loaded', s6LoadOk, Boolean(checkedStages[6]))}
              </div>

              <div className="flex items-center justify-between gap-3 pb-1">
                <span className="text-lg font-bold text-emerald-900 tabular-nums">
                  (b) {tr('More Weight (8,250 − Loaded):', 'और वज़न (8,250 − लदा वज़न):', 'વધુ જગ્યા (8,250 − ભરેલું):')}
                </span>
                {renderMultiBox('q4-left', s6LeftOk, Boolean(checkedStages[6]))}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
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
                {((boxDigits['q4-loaded']?.length ?? 0) > 0 || (boxDigits['q4-left']?.length ?? 0) > 0) && !s6AllRight && (
                  <button
                    type="button"
                    onClick={() => setCheckedStages((p) => ({ ...p, 6: true }))}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold cursor-pointer"
                  >
                    <Check size={17} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                  </button>
                )}
                {((boxDigits['q4-loaded']?.length ?? 0) > 0 || (boxDigits['q4-left']?.length ?? 0) > 0 || checkedStages[6]) && (
                  <button
                    type="button"
                    onClick={() => resetCurrentStage(6)}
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
