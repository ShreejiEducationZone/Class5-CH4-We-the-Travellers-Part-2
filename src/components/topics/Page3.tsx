import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Delete, RotateCcw, Sparkles, X } from 'lucide-react';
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

// Book p.44 Q1 (a..d) + 4 Extra Practice Problems (e..h)
interface Q1BlankTask {
  id: string;
  tag: string;
  isExtra?: boolean;
  given: string;
  eq1Before: string;
  eq1After: string;
  ans1: number;
  eq2Before: string;
  eq2After: string;
  ans2: number;
  tray: number[];
}

const Q1_AND_EXTRA: Q1BlankTask[] = [
  {
    id: 'a',
    tag: '(a)',
    given: '46 + 21 = 67',
    eq1Before: '67 − 21 =',
    eq1After: '',
    ans1: 46,
    eq2Before: '67 − 46 =',
    eq2After: '',
    ans2: 21,
    tray: [21, 46, 67, 25, 45, 88],
  },
  {
    id: 'b',
    tag: '(b)',
    given: '198 − 98 = 100',
    eq1Before: '100 +',
    eq1After: '= 198',
    ans1: 98,
    eq2Before: '198 −',
    eq2After: '= 98',
    ans2: 100,
    tray: [98, 100, 198, 90, 108, 296],
  },
  {
    id: 'c',
    tag: '(c)',
    given: '189 + 98 = 287',
    eq1Before: '287 − 98 =',
    eq1After: '',
    ans1: 189,
    eq2Before: '287 − 189 =',
    eq2After: '',
    ans2: 98,
    tray: [98, 189, 287, 91, 191, 385],
  },
  {
    id: 'd',
    tag: '(d)',
    given: '872 − 672 = 200',
    eq1Before: '200 +',
    eq1After: '= 872',
    ans1: 672,
    eq2Before: '872 −',
    eq2After: '= 672',
    ans2: 200,
    tray: [200, 672, 872, 272, 472, 600],
  },
  {
    id: 'e',
    tag: '(e)',
    isExtra: true,
    given: '54 + 35 = 89',
    eq1Before: '89 − 35 =',
    eq1After: '',
    ans1: 54,
    eq2Before: '89 − 54 =',
    eq2After: '',
    ans2: 35,
    tray: [35, 54, 89, 25, 44, 99],
  },
  {
    id: 'f',
    tag: '(f)',
    isExtra: true,
    given: '350 − 125 = 225',
    eq1Before: '225 +',
    eq1After: '= 350',
    ans1: 125,
    eq2Before: '350 −',
    eq2After: '= 125',
    ans2: 225,
    tray: [125, 225, 350, 115, 250, 475],
  },
  {
    id: 'g',
    tag: '(g)',
    isExtra: true,
    given: '240 + 160 = 400',
    eq1Before: '400 − 160 =',
    eq1After: '',
    ans1: 240,
    eq2Before: '400 − 240 =',
    eq2After: '',
    ans2: 160,
    tray: [160, 240, 400, 140, 260, 560],
  },
  {
    id: 'h',
    tag: '(h)',
    isExtra: true,
    given: '645 − 215 = 430',
    eq1Before: '430 +',
    eq1After: '= 645',
    ans1: 215,
    eq2Before: '645 −',
    eq2After: '= 215',
    ans2: 430,
    tray: [215, 430, 645, 225, 415, 860],
  },
];

// Book p.44 Q2 (a..d): Write the subtraction & addition sentences that follow
interface Q2SentenceTask {
  id: string;
  tag: string;
  given: string;
  whole: number;
  p1: number;
  p2: number;
  ops: ['+' | '−', '+' | '−'];
  tray: number[];
}

const Q2_TASKS: Q2SentenceTask[] = [
  {
    id: 'q2a',
    tag: '(a)',
    given: '78 + 164 = 242',
    whole: 242,
    p1: 78,
    p2: 164,
    ops: ['−', '−'],
    tray: [78, 164, 242, 86, 178, 320],
  },
  {
    id: 'q2b',
    tag: '(b)',
    given: '462 + 839 = 1301',
    whole: 1301,
    p1: 462,
    p2: 839,
    ops: ['−', '−'],
    tray: [462, 839, 1301, 377, 862, 1201],
  },
  {
    id: 'q2c',
    tag: '(c)',
    given: '921 − 137 = 784',
    whole: 921,
    p1: 784,
    p2: 137,
    ops: ['+', '−'],
    tray: [137, 784, 921, 647, 884, 1058],
  },
  {
    id: 'q2d',
    tag: '(d)',
    given: '824 − 234 = 590',
    whole: 824,
    p1: 590,
    p2: 234,
    ops: ['+', '−'],
    tray: [234, 590, 824, 356, 690, 1058],
  },
];

/** Chunky Playful Cartoon Calculator (+, -, =) with cute face & candy keys */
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
    <div data-no-tap="true" className="relative flex flex-col items-center select-none shrink-0 pt-4">
      {/* Cute Cartoon Cat Ears / Knobs on top */}
      <div className="flex items-center justify-between w-40 -mb-2.5 z-0 pointer-events-none">
        <div className="w-9 h-7 rounded-t-full bg-amber-300 border-4 border-amber-600 rotate-[-14deg]" />
        <div className="w-9 h-7 rounded-t-full bg-amber-300 border-4 border-amber-600 rotate-[14deg]" />
      </div>

      {/* Chunky Sunny Yellow-Cream Cartoon Body */}
      <div className="relative z-10 w-[252px] p-4 rounded-[34px] bg-[#FFE680] border-4 border-amber-600 border-b-[10px] shadow-xl">
        {/* Cute Cheek Blush & Smile Eyes Header */}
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

        {/* Mint-Green Cartoon LCD Screen */}
        <div className="w-full px-3.5 py-2.5 rounded-2xl bg-[#E8F8E5] border-[3px] border-amber-700/70 text-right font-mono text-2xl font-black text-slate-900 tabular-nums mb-3 shadow-inner overflow-hidden">
          {display}
        </div>

        {/* Candy Tactile Keypad */}
        <div className="grid grid-cols-4 gap-2 text-lg font-black">
          {['7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => pressDigit(d)}
              className="h-10 rounded-2xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer active:translate-y-0.5 transition"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => pressOp('+')}
            className={`h-10 rounded-2xl border-2 border-b-4 text-xl font-black cursor-pointer active:translate-y-0.5 transition ${
              pendingOp === '+'
                ? 'bg-amber-500 border-amber-700 text-white'
                : 'bg-sky-400 hover:bg-sky-500 border-sky-600 text-white'
            }`}
          >
            +
          </button>

          {['4', '5', '6'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => pressDigit(d)}
              className="h-10 rounded-2xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer active:translate-y-0.5 transition"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => pressOp('−')}
            className={`h-10 rounded-2xl border-2 border-b-4 text-xl font-black cursor-pointer active:translate-y-0.5 transition ${
              pendingOp === '−'
                ? 'bg-amber-500 border-amber-700 text-white'
                : 'bg-rose-400 hover:bg-rose-500 border-rose-600 text-white'
            }`}
          >
            −
          </button>

          {['1', '2', '3'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => pressDigit(d)}
              className="h-10 rounded-2xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer active:translate-y-0.5 transition"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setDisplay((d) => (d.length > 1 ? d.slice(0, -1) : '0'))}
            className="h-10 rounded-2xl bg-orange-200 hover:bg-orange-300 border-2 border-orange-400 border-b-4 text-orange-950 flex items-center justify-center cursor-pointer active:translate-y-0.5 transition"
            aria-label="Backspace"
          >
            <Delete size={16} />
          </button>

          <button
            type="button"
            onClick={() => pressDigit('0')}
            className="col-span-2 h-10 rounded-2xl bg-white hover:bg-sky-50 border-2 border-amber-500/50 border-b-4 text-slate-800 cursor-pointer active:translate-y-0.5 transition"
          >
            0
          </button>
          <button
            type="button"
            onClick={pressEq}
            className="col-span-2 h-10 rounded-2xl bg-emerald-400 hover:bg-emerald-500 border-2 border-emerald-600 border-b-4 text-emerald-950 text-xl font-black cursor-pointer active:translate-y-0.5 transition"
          >
            =
          </button>
        </div>
      </div>
    </div>
  );
};

// Stages:
// 0: Big Mascot + "Let's learn Relationship Between Addition and Subtraction"
// 1: Simple Animated Concept Lesson (46+21=? -> 67 -> 67-21=46 -> 67-46=21)
// 2..9: Q1 (a..d) + Extra (e..h) Reversible Drag-and-Drop Blanks + Check + Cartoon Calculator
// 10: Q2 (a..d) Reversible Sentence Builder + Check + Cartoon Calculator
const TOTAL_STEPS = 2 + Q1_AND_EXTRA.length + 1; // 11

export const Page3: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 1: 0 = 46+21=?, 1 = 46+21=67, 2 = 67-21=46, 3 = 67-46=21
  const [exStep, setExStep] = useState(0);

  // Stages 2..9: Q1 + Extra blanks (ANY number accepted neutrally; evaluated on Check click!)
  const [blankFills, setBlankFills] = useState<Record<string, { b1: number | null; b2: number | null }>>({});
  const [q1Checked, setQ1Checked] = useState<Record<string, boolean>>({});
  const [activeBlank, setActiveBlank] = useState<1 | 2>(1);

  // Stage 10: Q2 (a..d) Sentence Builder + Check
  const [q2Idx, setQ2Idx] = useState(0);
  const [q2State, setQ2State] = useState<
    Record<string, { s1: (number | null)[]; s2: (number | null)[] }>
  >({});
  const [q2Checked, setQ2Checked] = useState<Record<string, boolean>>({});
  const [q2Cursor, setQ2Cursor] = useState<{ sent: 1 | 2; pos: 0 | 1 | 2 }>({ sent: 1, pos: 0 });

  // Unified Pointer Drag-and-Drop (Tray -> Blank, Blank -> Blank, OR Blank -> Outside to Return to Tray!)
  type DragOrigin = 'tray' | 'b1' | 'b2' | `q2-${1 | 2}-${0 | 1 | 2}`;
  interface DragPayload {
    val: number;
    origin: DragOrigin;
    x: number;
    y: number;
    startX: number;
    startY: number;
    hoverTarget: string | null;
  }
  const [dragItem, setDragItem] = useState<DragPayload | null>(null);
  const dragRef = useRef<DragPayload | null>(null);
  const suppressTapUntilRef = useRef<number>(0);

  const b1Ref = useRef<HTMLButtonElement | null>(null);
  const b2Ref = useRef<HTMLButtonElement | null>(null);
  const q2SlotRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const q1Idx = stage >= 2 && stage <= 9 ? stage - 2 : -1;
  const curQ1 = q1Idx >= 0 ? Q1_AND_EXTRA[q1Idx] : null;
  const curFill = curQ1 ? (blankFills[curQ1.id] ?? { b1: null, b2: null }) : { b1: null, b2: null };
  const isCurQ1Checked = Boolean(curQ1 && q1Checked[curQ1.id]);
  const b1Correct = Boolean(curQ1 && curFill.b1 === curQ1.ans1);
  const b2Correct = Boolean(curQ1 && curFill.b2 === curQ1.ans2);
  const curQ1AllRight = isCurQ1Checked && b1Correct && b2Correct;

  const curQ2 = Q2_TASKS[q2Idx];
  const curQ2Data = q2State[curQ2.id] ?? { s1: [null, null, null], s2: [null, null, null] };
  const isCurQ2Checked = Boolean(q2Checked[curQ2.id]);

  const isEqValid = (op: '+' | '−', vals: (number | null)[]): boolean => {
    if (vals.some((v) => v === null)) return false;
    const [x, y, z] = vals as [number, number, number];
    const used = [x, y, z].slice().sort((m, n) => m - n);
    const fam = [curQ2.whole, curQ2.p1, curQ2.p2].slice().sort((m, n) => m - n);
    if (used[0] !== fam[0] || used[1] !== fam[1] || used[2] !== fam[2]) return false;
    return op === '+' ? x + y === z : x - y === z;
  };

  const s1Valid = isEqValid(curQ2.ops[0], curQ2Data.s1);
  const s2Valid = isEqValid(curQ2.ops[1], curQ2Data.s2);
  const s2Distinct = curQ2.ops[0] !== curQ2.ops[1] || curQ2Data.s1[1] !== curQ2Data.s2[1];
  const curQ2AllRight = isCurQ2Checked && s1Valid && s2Valid && s2Distinct;

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    setActiveBlank(1);
    setQ2Cursor({ sent: 1, pos: 0 });
    setDragItem(null);
  }, [stage, q2Idx]);

  useEffect(() => {
    stopTimer();
    if (stage <= 1) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (curQ1) {
      if (isCurQ1Checked) {
        setMascot(
          curQ1AllRight ? 'dance' : 'thinking',
          curQ1AllRight
            ? tr('Both blanks are right! Tap anywhere for the next question!', 'दोनों जवाब बिल्कुल सही हैं! आगे जाने के लिए कहीं भी टैप करें!', 'બંને જવાબ સાચા છે! આગળ જવા ગમે ત્યાં ટેપ કરો!')
            : tr('Check the red blank — drag it back out and pick another number from the tray!', 'लाल बॉक्स को बाहर खींचकर दूसरी संख्या लगाएँ और फिर Check दबाएँ!', 'લાલ બોક્સ બહાર ખેંચી બીજી સંખ્યા મૂકો અને ફરી Check દબાવો!')
        );
      } else {
        setMascot(
          'curious',
          tr('Drag numbers into both blanks (drag back out anytime!), then tap Check!', 'दोनों खाली जगहों में नंबर डालें (गलत हो तो वापस खींच लें), फिर Check दबाएँ!', 'બંને ખાલી જગ્યામાં નંબર મૂકો (ખોટો હોય તો પાછો ખેંચી લો), પછી Check દબાવો!')
        );
      }
    } else if (stage === 10) {
      setMascot(
        curQ2AllRight ? 'dance' : 'curious',
        curQ2AllRight
          ? tr('Awesome! Both sentences are verified!', 'शानदार! दोनों वाक्य बिल्कुल सही हैं!', 'અદ્ભુત! બંને વાક્યો સાચાં છે!')
          : tr('Fill both sentences with numbers from the tray, then tap Check!', 'ट्रे से नंबर रखकर दोनों वाक्य भरें, फिर Check दबाएँ!', 'ટ્રેમાંથી નંબર મૂકી બંને વાક્યો પૂરો, પછી Check દબાવો!')
      );
    }
  }, [stage, curQ1, isCurQ1Checked, curQ1AllRight, curQ2AllRight, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === TOTAL_STEPS - 1 && curQ2AllRight) {
      markCompleted('page-3');
    }
  }, [stage, curQ2AllRight, markCompleted]);

  const setQ1Slot = (taskId: string, slot: 'b1' | 'b2', val: number | null) => {
    setQ1Checked((p) => ({ ...p, [taskId]: false }));
    setBlankFills((prev) => {
      const cur = prev[taskId] ?? { b1: null, b2: null };
      const updated = { ...cur, [slot]: val };
      if (val !== null) {
        if (slot === 'b1' && updated.b2 === null) setActiveBlank(2);
        else if (slot === 'b2' && updated.b1 === null) setActiveBlank(1);
      } else {
        setActiveBlank(slot === 'b1' ? 1 : 2);
      }
      return { ...prev, [taskId]: updated };
    });
  };

  const setQ2SlotVal = (sent: 1 | 2, pos: 0 | 1 | 2, val: number | null) => {
    setQ2Checked((p) => ({ ...p, [curQ2.id]: false }));
    setQ2State((prev) => {
      const cur = prev[curQ2.id] ?? { s1: [null, null, null], s2: [null, null, null] };
      const key = sent === 1 ? 's1' : 's2';
      const nextArr = [...cur[key]];
      nextArr[pos] = val;
      return { ...prev, [curQ2.id]: { ...cur, [key]: nextArr } };
    });
  };

  const resetCurQ1 = (taskId: string) => {
    suppressTapUntilRef.current = Date.now() + 300;
    setQ1Checked((p) => ({ ...p, [taskId]: false }));
    setBlankFills((p) => ({ ...p, [taskId]: { b1: null, b2: null } }));
    setActiveBlank(1);
  };

  const resetCurQ2 = (taskId: string) => {
    suppressTapUntilRef.current = Date.now() + 300;
    setQ2Checked((p) => ({ ...p, [taskId]: false }));
    setQ2State((p) => ({ ...p, [taskId]: { s1: [null, null, null], s2: [null, null, null] } }));
    setQ2Cursor({ sent: 1, pos: 0 });
  };

  const startDrag = (val: number, origin: DragOrigin, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    suppressTapUntilRef.current = Date.now() + 700;
    const payload: DragPayload = {
      val,
      origin,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      hoverTarget: null,
    };
    dragRef.current = payload;
    setDragItem(payload);
  };

  // Ref holds latest callbacks so pointermove NEVER detaches/re-attaches window pointerup!
  const handlerRef = useRef({
    curQ1,
    activeBlank,
    stage,
    q2Cursor,
    curQ2Id: curQ2.id,
    setQ1Slot,
    setQ2SlotVal,
  });
  handlerRef.current = {
    curQ1,
    activeBlank,
    stage,
    q2Cursor,
    curQ2Id: curQ2.id,
    setQ1Slot,
    setQ2SlotVal,
  };

  const isDragging = Boolean(dragItem);

  // Global Pointer Drag Handler: attached ONCE per drag gesture (zero dropped pointerup!)
  useEffect(() => {
    if (!isDragging) return;

    const isHit = (el: HTMLButtonElement | null, cx: number, cy: number) => {
      const r = el?.getBoundingClientRect();
      if (!r) return false;
      const pad = 8;
      return cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad;
    };

    const detectHoverTarget = (cx: number, cy: number): string | null => {
      const { curQ1: q1Now, stage: stNow } = handlerRef.current;
      if (q1Now) {
        if (isHit(b1Ref.current, cx, cy)) return 'b1';
        if (isHit(b2Ref.current, cx, cy)) return 'b2';
        return null;
      }
      if (stNow === 10) {
        for (const s of [1, 2] as const) {
          for (const p of [0, 1, 2] as const) {
            if (isHit(q2SlotRefs.current[`${s}-${p}`] ?? null, cx, cy)) {
              return `q2-${s}-${p}`;
            }
          }
        }
      }
      return null;
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      suppressTapUntilRef.current = Date.now() + 500;
      const hover = detectHoverTarget(e.clientX, e.clientY);
      const nextPayload: DragPayload = {
        ...dragRef.current,
        x: e.clientX,
        y: e.clientY,
        hoverTarget: hover,
      };
      dragRef.current = nextPayload;
      setDragItem(nextPayload);
    };

    const onUp = (e: PointerEvent) => {
      suppressTapUntilRef.current = Date.now() + 500;
      const d = dragRef.current;
      dragRef.current = null;
      setDragItem(null);
      if (!d) return;

      const { curQ1: q1Now, activeBlank: actNow, stage: stNow, q2Cursor: curNow, curQ2Id, setQ1Slot: putQ1, setQ2SlotVal: putQ2 } =
        handlerRef.current;
      const movedDist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      const hit = detectHoverTarget(e.clientX, e.clientY);

      if (q1Now) {
        if (movedDist < 7) {
          // Pure tap!
          if (d.origin === 'tray') {
            putQ1(q1Now.id, actNow === 1 ? 'b1' : 'b2', d.val);
          } else if (d.origin === 'b1' || d.origin === 'b2') {
            putQ1(q1Now.id, d.origin, null);
          }
        } else {
          // Real Drag!
          if (hit === 'b1') {
            if (d.origin === 'b2') {
              setQ1Checked((p) => ({ ...p, [q1Now.id]: false }));
              setBlankFills((prev) => {
                const cur = prev[q1Now.id] ?? { b1: null, b2: null };
                return { ...prev, [q1Now.id]: { b1: d.val, b2: cur.b1 } };
              });
            } else {
              putQ1(q1Now.id, 'b1', d.val);
            }
          } else if (hit === 'b2') {
            if (d.origin === 'b1') {
              setQ1Checked((p) => ({ ...p, [q1Now.id]: false }));
              setBlankFills((prev) => {
                const cur = prev[q1Now.id] ?? { b1: null, b2: null };
                return { ...prev, [q1Now.id]: { b1: cur.b2, b2: d.val } };
              });
            } else {
              putQ1(q1Now.id, 'b2', d.val);
            }
          } else if (d.origin === 'b1' || d.origin === 'b2') {
            // Dragged OUT of its blank -> return cleanly to tray!
            putQ1(q1Now.id, d.origin, null);
          }
        }
      } else if (stNow === 10) {
        if (movedDist < 7) {
          if (d.origin === 'tray') {
            putQ2(curNow.sent, curNow.pos, d.val);
            if (curNow.pos < 2) setQ2Cursor((c) => ({ ...c, pos: (c.pos + 1) as 0 | 1 | 2 }));
            else if (curNow.sent === 1) setQ2Cursor({ sent: 2, pos: 0 });
          } else if (d.origin.startsWith('q2-')) {
            const [, sStr, pStr] = d.origin.split('-');
            putQ2(Number(sStr) as 1 | 2, Number(pStr) as 0 | 1 | 2, null);
            setQ2Cursor({ sent: Number(sStr) as 1 | 2, pos: Number(pStr) as 0 | 1 | 2 });
          }
        } else {
          if (hit && hit.startsWith('q2-')) {
            const [, hS, hP] = hit.split('-');
            const dstS = Number(hS) as 1 | 2;
            const dstP = Number(hP) as 0 | 1 | 2;

            if (d.origin.startsWith('q2-')) {
              const [, sStr, pStr] = d.origin.split('-');
              const srcS = Number(sStr) as 1 | 2;
              const srcP = Number(pStr) as 0 | 1 | 2;
              if (srcS !== dstS || srcP !== dstP) {
                setQ2Checked((p) => ({ ...p, [curQ2Id]: false }));
                setQ2State((prev) => {
                  const cur = prev[curQ2Id] ?? { s1: [null, null, null], s2: [null, null, null] };
                  const nextS1 = [...cur.s1];
                  const nextS2 = [...cur.s2];
                  const getArr = (s: 1 | 2) => (s === 1 ? nextS1 : nextS2);
                  const existingAtDst = getArr(dstS)[dstP];
                  getArr(dstS)[dstP] = d.val;
                  getArr(srcS)[srcP] = existingAtDst; // Clean swap if target had a value!
                  return { ...prev, [curQ2Id]: { s1: nextS1, s2: nextS2 } };
                });
              }
            } else {
              putQ2(dstS, dstP, d.val);
            }
          } else if (d.origin.startsWith('q2-')) {
            const [, sStr, pStr] = d.origin.split('-');
            putQ2(Number(sStr) as 1 | 2, Number(pStr) as 0 | 1 | 2, null);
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

  const clueText = curQ1
    ? tr(`Look at the 3 numbers in "${curQ1.given}" — the answer is always right there!`, `"${curQ1.given}" की 3 संख्याओं में ही उत्तर छिपा है!`, `"${curQ1.given}" ની 3 સંખ્યાઓમાં જ જવાબ છુપાયેલો છે!`)
    : stage === 10
      ? tr(`Use the 3 numbers ${curQ2.p1}, ${curQ2.p2}, and ${curQ2.whole} — put ${curQ2.whole} first when subtracting!`, `${curQ2.p1}, ${curQ2.p2} और ${curQ2.whole} का उपयोग करें — घटाते समय सबसे बड़ी संख्या ${curQ2.whole} आगे रखें!`, `${curQ2.p1}, ${curQ2.p2} અને ${curQ2.whole} વાપરો — બાદબાકીમાં મોટી સંખ્યા ${curQ2.whole} આગળ મૂકો!`)
      : '';

  const answerText = curQ1
    ? `${curQ1.ans1}, ${curQ1.ans2}`
    : stage === 10
      ? curQ2.ops[0] === '−'
        ? `${curQ2.whole} − ${curQ2.p1} = ${curQ2.p2}  |  ${curQ2.whole} − ${curQ2.p2} = ${curQ2.p1}`
        : `${curQ2.p1} + ${curQ2.p2} = ${curQ2.whole}  |  ${curQ2.whole} − ${curQ2.p1} = ${curQ2.p2}`
      : '';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-3');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  // Single tap -> next (step or next sum); Double tap -> back (step or previous sum)!
  const handleSingleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 1) {
      if (exStep < 3) setExStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 10) {
      if (q2Idx < Q2_TASKS.length - 1) setQ2Idx((i) => i + 1);
      else next();
      return;
    }
    next();
  };

  const handleDoubleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 1 && exStep > 0) {
      setExStep((s) => s - 1);
      return;
    }
    if (stage === 10 && q2Idx > 0) {
      setQ2Idx((i) => i - 1);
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
          key={`p3-s${stage}`}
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
            hideHelpers={stage <= 1}
          />

          {/* STAGE 0: Big Mascot + Title Hook ONLY */}
          {stage === 0 && (
            <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 pb-10">
              <div className="shrink-0">
                <Mascot3D mood="wave" width={285} height={300} />
              </div>
              <div className="max-w-2xl text-center md:text-left space-y-4">
                <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-800 text-sm font-extrabold">
                  {tr('Let’s Learn', 'आओ सीखें', 'ચાલો શીખીએ')}
                </span>
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {tr(
                    'Relationship Between Addition and Subtraction',
                    'जोड़ और घटाव का संबंध',
                    'સરવાળા અને બાદબાકીનો સંબંધ'
                  )}
                </h1>
              </div>
            </div>
          )}

          {/* STAGE 1: Simple Animated Example (46+21=? -> 67 -> Flying 67-21=46 & 67-46=21) */}
          {stage === 1 && (
            <div className="flex-1 w-full max-w-4xl mx-auto flex flex-col items-center justify-center gap-7 pb-8">
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 text-center">
                {exStep <= 1
                  ? tr('First, look at this simple addition example:', 'सबसे पहले एक आसान जोड़ का उदाहरण समझो:', 'સૌથી પહેલાં એક સરળ સરવાળાનું ઉદાહરણ સમજો:')
                  : tr('Now from this SAME equation, we can also subtract!', 'अब इसी जोड़ से हम घटाव भी बना सकते हैं!', 'હવે આ જ સમીકરણમાંથી આપણે બાદબાકી પણ કરી શકીએ!')}
              </h2>

              <div className="flex items-center justify-center gap-3 sm:gap-5 text-3xl sm:text-5xl font-black tabular-nums">
                <div className="px-6 py-4 rounded-3xl bg-blue-600 text-white shadow-md">46</div>
                <span className="text-slate-700">+</span>
                <div className="px-6 py-4 rounded-3xl bg-amber-400 text-amber-950 shadow-md">21</div>
                <span className="text-slate-700">=</span>
                <motion.div
                  key={exStep >= 1 ? '67' : 'q'}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`px-6 py-4 rounded-3xl shadow-md min-w-[96px] text-center ${
                    exStep >= 1 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {exStep >= 1 ? '67' : '?'}
                </motion.div>
              </div>

              <div className="w-full flex flex-col items-center gap-4 min-h-[175px]">
                {exStep >= 2 && (
                  <motion.div
                    initial={{ opacity: 0, y: -28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 180, damping: 16 }}
                    className="flex items-center justify-center gap-3 sm:gap-4 text-2xl sm:text-4xl font-black tabular-nums"
                  >
                    <motion.span
                      initial={{ x: 90, scale: 1.15 }}
                      animate={{ x: 0, scale: 1 }}
                      transition={{ duration: 0.55 }}
                      className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white shadow-sm"
                    >
                      67
                    </motion.span>
                    <span className="text-slate-700">−</span>
                    <motion.span
                      initial={{ x: -30, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ duration: 0.45, delay: 0.12 }}
                      className="px-5 py-2.5 rounded-2xl bg-amber-400 text-amber-950 shadow-sm"
                    >
                      21
                    </motion.span>
                    <span className="text-slate-700">=</span>
                    <motion.span
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.4, delay: 0.25 }}
                      className="px-5 py-2.5 rounded-2xl bg-blue-600 text-white shadow-sm"
                    >
                      46
                    </motion.span>
                  </motion.div>
                )}

                {exStep >= 3 && (
                  <motion.div
                    initial={{ opacity: 0, y: -28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 180, damping: 16 }}
                    className="flex flex-col items-center gap-2"
                  >
                    <span className="text-lg font-extrabold text-slate-500">
                      {tr('And also:', 'और इसी तरह:', 'અને એ જ રીતે:')}
                    </span>
                    <div className="flex items-center justify-center gap-3 sm:gap-4 text-2xl sm:text-4xl font-black tabular-nums">
                      <motion.span
                        initial={{ x: 90, scale: 1.15 }}
                        animate={{ x: 0, scale: 1 }}
                        transition={{ duration: 0.55 }}
                        className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white shadow-sm"
                      >
                        67
                      </motion.span>
                      <span className="text-slate-700">−</span>
                      <motion.span
                        initial={{ x: -60, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.45, delay: 0.12 }}
                        className="px-5 py-2.5 rounded-2xl bg-blue-600 text-white shadow-sm"
                      >
                        46
                      </motion.span>
                      <span className="text-slate-700">=</span>
                      <motion.span
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.4, delay: 0.25 }}
                        className="px-5 py-2.5 rounded-2xl bg-amber-400 text-amber-950 shadow-sm"
                      >
                        21
                      </motion.span>
                    </div>
                  </motion.div>
                )}
              </div>

              {exStep === 3 && (
                <p className="text-lg sm:text-xl font-bold text-indigo-800 text-center">
                  {tr(
                    'Notice! The big total (67) comes first when subtracting — and the other number pops right out!',
                    'देखिए! घटाते समय बड़ी संख्या (67) आगे आ जाती है — और दूसरी संख्या अपने आप उत्तर बन जाती है!',
                    'જુઓ! બાદબાકી કરતી વખતે મોટી સંખ્યા (67) આગળ આવે છે — અને બીજી સંખ્યા તરત જવાબ બની જાય છે!'
                  )}
                </p>
              )}
            </div>
          )}

          {/* STAGES 2..9: Q1 (a..d) + Extra (e..h) Reversible Drag Blanks + Check + Reset + Cartoon Calculator */}
          {curQ1 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 pb-6">
              <div data-no-tap="true" className="flex-1 max-w-2xl flex flex-col gap-5 text-left">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`px-3.5 py-1 rounded-full text-sm font-extrabold ${
                      curQ1.isExtra
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-indigo-100 text-indigo-800'
                    }`}
                  >
                    {curQ1.isExtra
                      ? tr(`Extra · ${curQ1.tag}`, `अतिरिक्त · ${curQ1.tag}`, `વધારાનો · ${curQ1.tag}`)
                      : tr(`Question 1 · ${curQ1.tag}`, `प्रश्न 1 · ${curQ1.tag}`, `પ્રશ્ન 1 · ${curQ1.tag}`)}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
                  {tr('If', 'यदि', 'જો')} <span className="text-indigo-700">{curQ1.given}</span>,{' '}
                  {tr('then:', 'तो:', 'તો:')}
                </h2>

                {/* Blank Equations (Neutral until Check; Drag filled chip back out anytime!) */}
                <div className="space-y-4 text-2xl sm:text-4xl font-black tabular-nums">
                  {([1, 2] as const).map((bNum) => {
                    const val = bNum === 1 ? curFill.b1 : curFill.b2;
                    const before = bNum === 1 ? curQ1.eq1Before : curQ1.eq2Before;
                    const after = bNum === 1 ? curQ1.eq1After : curQ1.eq2After;
                    const ok = bNum === 1 ? b1Correct : b2Correct;
                    const boxCls =
                      dragItem?.hoverTarget === (bNum === 1 ? 'b1' : 'b2')
                        ? 'bg-indigo-100 border-indigo-600 text-indigo-800 ring-4 ring-indigo-200 scale-105'
                        : val === null
                          ? activeBlank === bNum
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-600 ring-4 ring-indigo-100'
                            : 'bg-white border-dashed border-slate-400 text-slate-400'
                          : isCurQ1Checked
                            ? ok
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-700 cursor-grab active:cursor-grabbing'
                              : 'bg-rose-50 border-rose-500 text-rose-700 cursor-grab active:cursor-grabbing'
                            : 'bg-sky-50 border-sky-500 text-slate-900 cursor-grab active:cursor-grabbing';

                    return (
                      <div key={bNum} className="flex flex-wrap items-center gap-3">
                        <span>{before}</span>
                        <button
                          ref={bNum === 1 ? b1Ref : b2Ref}
                          type="button"
                          data-no-tap="true"
                          onPointerDown={(e) => {
                            if (val !== null) {
                              startDrag(val, bNum === 1 ? 'b1' : 'b2', e);
                            } else {
                              setActiveBlank(bNum);
                            }
                          }}
                          style={{ touchAction: 'none' }}
                          className={`min-w-[96px] h-14 px-4 rounded-2xl border-2 flex items-center justify-center gap-1.5 cursor-pointer transition ${boxCls}`}
                        >
                          <span>{val ?? '?'}</span>
                          {isCurQ1Checked && val !== null && (ok ? <Check size={18} /> : <X size={18} />)}
                        </button>
                        {after && <span>{after}</span>}
                      </div>
                    );
                  })}
                </div>

                {/* Number Answer Tray (Neutral pills — used ones disappear when placed in blanks) */}
                <div className="pt-1 space-y-2">
                  <div className="text-xs sm:text-sm font-bold text-slate-500">
                    {tr('Drag or tap numbers (drag a placed number out to return it):', 'नंबर खींचकर भरें (हटाने के लिए बॉक्स से बाहर खींचें या टैप करें):', 'નંબર ખેંચીને મૂકો (પાછા લેવા બોક્સમાંથી બહાર ખેંચો કે ટેપ કરો):')}
                  </div>
                  <div
                    data-no-tap="true"
                    className="flex flex-wrap gap-2.5 p-4 rounded-3xl bg-slate-100/90 border border-slate-200 min-h-[76px]"
                  >
                    {curQ1.tray.map((num) => {
                      const alreadyPlaced = curFill.b1 === num || curFill.b2 === num;
                      if (alreadyPlaced) {
                        return (
                          <span
                            key={num}
                            className="px-5 py-2.5 rounded-2xl border-2 border-dashed border-slate-300 text-xl font-black text-slate-300 tabular-nums select-none"
                          >
                            {num}
                          </span>
                        );
                      }
                      return (
                        <button
                          key={num}
                          type="button"
                          onPointerDown={(e) => startDrag(num, 'tray', e)}
                          style={{ touchAction: 'none' }}
                          className="px-5 py-2.5 rounded-2xl bg-white border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-xl font-black text-indigo-900 shadow-xs cursor-grab active:cursor-grabbing tabular-nums transition"
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Check + Reset Buttons -> Reveals Result -> Then Next */}
                <div className="flex flex-wrap items-center gap-3 pt-1" data-no-tap="true">
                  {curFill.b1 !== null && curFill.b2 !== null && !curQ1AllRight && (
                    <button
                      type="button"
                      onClick={() => setQ1Checked((p) => ({ ...p, [curQ1.id]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {(curFill.b1 !== null || curFill.b2 !== null || isCurQ1Checked) && (
                    <button
                      type="button"
                      onClick={() => resetCurQ1(curQ1.id)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {curQ1AllRight && (
                    <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base">
                        <Sparkles size={16} /> {tr('Correct!', 'बिल्कुल सही!', 'બિલકુલ સાચું!')}
                      </span>
                      <button
                        type="button"
                        onClick={next}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                      >
                        {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Right: Cute Cartoony Side Calculator */}
              <div className="flex flex-col items-center">
                <CartoonCalculator />
              </div>
            </div>
          )}

          {/* STAGE 10: Q2 (a..d) Sentence Builder + Check + Reset + Cartoon Calculator */}
          {stage === 10 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 pb-6">
              <div data-no-tap="true" className="flex-1 max-w-2xl flex flex-col gap-4 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2" data-no-tap="true">
                  <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 text-sm font-extrabold">
                    {tr(`Write Related Sentences · Q2 ${curQ2.tag}`, `संबंधित वाक्य लिखें · प्र.2 ${curQ2.tag}`, `સંબંધિત વાક્યો લખો · પ્ર.2 ${curQ2.tag}`)}
                  </span>

                  <div className="flex gap-1.5">
                    {Q2_TASKS.map((item, idx) => {
                      const st = q2State[item.id];
                      const ok =
                        q2Checked[item.id] &&
                        st &&
                        isEqValid(item.ops[0], st.s1) &&
                        isEqValid(item.ops[1], st.s2) &&
                        (item.ops[0] !== item.ops[1] || st.s1[1] !== st.s2[1]);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setQ2Idx(idx)}
                          className={`px-3 py-1 rounded-full text-xs font-extrabold border cursor-pointer inline-flex items-center gap-1 transition ${
                            idx === q2Idx
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : ok
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          2{item.tag} {ok && <Check size={12} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr('If', 'यदि', 'જો')} <span className="text-indigo-700">{curQ2.given}</span>,{' '}
                  {tr('then write 2 true sentences:', 'तो 2 सही वाक्य बनाएँ:', 'તો 2 સાચાં વાક્યો લખો:')}
                </h2>

                <div className="space-y-3" data-no-tap="true">
                  {([1, 2] as const).map((sNum) => {
                    const arr = sNum === 1 ? curQ2Data.s1 : curQ2Data.s2;
                    const op = curQ2.ops[sNum - 1];
                    const rowOk = sNum === 1 ? s1Valid : s2Valid && s2Distinct;
                    const rowCls = !isCurQ2Checked
                      ? 'bg-slate-50 border-slate-200'
                      : rowOk
                        ? 'bg-emerald-50/75 border-emerald-400'
                        : 'bg-rose-50/75 border-rose-400';

                    return (
                      <div key={sNum} className={`flex flex-wrap items-center gap-2 p-3 rounded-2xl border-2 transition ${rowCls}`}>
                        {([0, 1, 2] as const).map((pos) => {
                          const val = arr[pos];
                          const slotKey = `q2-${sNum}-${pos}`;
                          const isHovered = dragItem?.hoverTarget === slotKey;
                          return (
                            <React.Fragment key={pos}>
                              <button
                                ref={(el) => {
                                  q2SlotRefs.current[`${sNum}-${pos}`] = el;
                                }}
                                type="button"
                                onPointerDown={(e) => {
                                  if (val !== null) {
                                    startDrag(val, `q2-${sNum}-${pos}`, e);
                                  } else {
                                    setQ2Cursor({ sent: sNum, pos });
                                  }
                                }}
                                style={{ touchAction: 'none' }}
                                className={`min-w-[82px] h-12 px-3 rounded-xl border-2 text-xl font-black tabular-nums cursor-pointer transition ${
                                  isHovered
                                    ? 'bg-indigo-100 border-indigo-600 text-indigo-800 ring-4 ring-indigo-200 scale-105'
                                    : q2Cursor.sent === sNum && q2Cursor.pos === pos && val === null
                                      ? 'bg-indigo-100 border-indigo-600 text-indigo-800 ring-3 ring-indigo-100'
                                      : val !== null
                                        ? 'bg-white border-sky-400 text-slate-900 cursor-grab'
                                        : 'bg-white border-dashed border-slate-300 text-slate-400'
                                }`}
                              >
                                {val ?? '?'}
                              </button>
                              {pos === 0 && <span className="text-2xl font-black text-slate-700 px-1">{op}</span>}
                              {pos === 1 && <span className="text-2xl font-black text-slate-700 px-1">=</span>}
                            </React.Fragment>
                          );
                        })}
                        {isCurQ2Checked && (rowOk ? <Check size={20} className="text-emerald-600 ml-1" /> : <X size={20} className="text-rose-600 ml-1" />)}
                      </div>
                    );
                  })}
                </div>

                {/* Number Tray for Q2 */}
                <div
                  data-no-tap="true"
                  className="flex flex-wrap items-center gap-2.5 p-4 rounded-3xl bg-slate-100/90 border border-slate-200"
                >
                  {curQ2.tray.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onPointerDown={(e) => startDrag(num, 'tray', e)}
                      style={{ touchAction: 'none' }}
                      className="px-4 py-2 rounded-2xl bg-white border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-lg font-black text-indigo-900 cursor-grab active:cursor-grabbing tabular-nums transition"
                    >
                      {num}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1" data-no-tap="true">
                  {curQ2Data.s1.every((v) => v !== null) &&
                    curQ2Data.s2.every((v) => v !== null) &&
                    !curQ2AllRight && (
                      <button
                        type="button"
                        onClick={() => setQ2Checked((p) => ({ ...p, [curQ2.id]: true }))}
                        className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                      >
                        <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                      </button>
                    )}

                  {(curQ2Data.s1.some((v) => v !== null) || curQ2Data.s2.some((v) => v !== null) || isCurQ2Checked) && (
                    <button
                      type="button"
                      onClick={() => resetCurQ2(curQ2.id)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {curQ2AllRight && (
                    <button
                      type="button"
                      onClick={() => (q2Idx < Q2_TASKS.length - 1 ? setQ2Idx((i) => i + 1) : next())}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={18} />
                    </button>
                  )}
                </div>
              </div>

              {/* Right: Cute Cartoony Side Calculator */}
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
                transform: 'translate(-50%, -50%) scale(1.1)',
                pointerEvents: 'none',
                zIndex: 9999,
              }}
              className="px-5 py-2.5 rounded-2xl bg-indigo-600 text-white text-xl font-black shadow-2xl tabular-nums"
            >
              {dragItem.val}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
