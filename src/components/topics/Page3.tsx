import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Delete, X } from 'lucide-react';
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
  { id: 'a', tag: '(a)', given: '46 + 21 = 67', eq1Before: '67 − 21 =', eq1After: '', ans1: 46, eq2Before: '67 − 46 =', eq2After: '', ans2: 21, tray: [21, 46, 67, 25, 45, 88] },
  { id: 'b', tag: '(b)', given: '198 − 98 = 100', eq1Before: '100 +', eq1After: '= 198', ans1: 98, eq2Before: '198 −', eq2After: '= 98', ans2: 100, tray: [98, 100, 198, 102, 296, 89] },
  { id: 'c', tag: '(c)', given: '189 + 98 = 287', eq1Before: '287 − 98 =', eq1After: '', ans1: 189, eq2Before: '287 − 189 =', eq2After: '', ans2: 98, tray: [98, 189, 287, 91, 179, 277] },
  { id: 'd', tag: '(d)', given: '872 − 672 = 200', eq1Before: '200 +', eq1After: '= 872', ans1: 672, eq2Before: '872 −', eq2After: '= 672', ans2: 200, tray: [200, 672, 872, 472, 600, 772] },
  { id: 'e', tag: '(e)', isExtra: true, given: '52 + 34 = 86', eq1Before: '86 − 34 =', eq1After: '', ans1: 52, eq2Before: '86 − 52 =', eq2After: '', ans2: 34, tray: [34, 52, 86, 18, 42, 120] },
  { id: 'f', tag: '(f)', isExtra: true, given: '245 − 45 = 200', eq1Before: '200 +', eq1After: '= 245', ans1: 45, eq2Before: '245 −', eq2After: '= 45', ans2: 200, tray: [45, 200, 245, 155, 290, 54] },
  { id: 'g', tag: '(g)', isExtra: true, given: '310 + 125 = 435', eq1Before: '435 − 125 =', eq1After: '', ans1: 310, eq2Before: '435 − 310 =', eq2After: '', ans2: 125, tray: [125, 310, 435, 185, 325, 445] },
  { id: 'h', tag: '(h)', isExtra: true, given: '650 − 250 = 400', eq1Before: '400 +', eq1After: '= 650', ans1: 250, eq2Before: '650 −', eq2After: '= 250', ans2: 400, tray: [250, 400, 650, 150, 450, 900] },
];

interface Q2SentenceTask {
  id: string;
  tag: string;
  given: string;
  whole: number;
  p1: number;
  p2: number;
  ops: ['−', '−'] | ['+', '−'];
  tray: number[];
}

const Q2_TASKS: Q2SentenceTask[] = [
  { id: '2a', tag: '(a)', given: '78 + 164 = 242', whole: 242, p1: 78, p2: 164, ops: ['−', '−'], tray: [78, 164, 242] },
  { id: '2b', tag: '(b)', given: '462 + 839 = 1,301', whole: 1301, p1: 462, p2: 839, ops: ['−', '−'], tray: [462, 839, 1301] },
  { id: '2c', tag: '(c)', given: '921 − 137 = 784', whole: 921, p1: 137, p2: 784, ops: ['+', '−'], tray: [137, 784, 921] },
  { id: '2d', tag: '(d)', given: '824 − 234 = 590', whole: 824, p1: 234, p2: 590, ops: ['+', '−'], tray: [234, 590, 824] },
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

const TOTAL_SLIDES = 2 + Q1_AND_EXTRA.length + 1; // 11

export const Page3: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [exStep, setExStep] = useState(0);

  const [blankFills, setBlankFills] = useState<Record<string, { b1: number | null; b2: number | null }>>({});
  const [q1Checked1, setQ1Checked1] = useState<Record<string, boolean>>({});
  const [q1Checked2, setQ1Checked2] = useState<Record<string, boolean>>({});
  const [q1Step, setQ1Step] = useState<0 | 1>(0);

  const [q2Idx, setQ2Idx] = useState(0);
  const [q2State, setQ2State] = useState<Record<string, { s1: (number | null)[]; s2: (number | null)[] }>>({});
  const [q2Checked, setQ2Checked] = useState<Record<string, boolean>>({});
  const [q2Cursor, setQ2Cursor] = useState<{ sent: 1 | 2; pos: 0 | 1 | 2 }>({ sent: 1, pos: 0 });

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

  const slotRef = useRef<HTMLButtonElement | null>(null);
  const q2SlotRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    setQ1Step(0);
    if (nextStage === 10) setQ2Idx(0);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

  const q1Idx = stage >= 2 && stage <= 9 ? stage - 2 : -1;
  const curQ1 = q1Idx >= 0 ? Q1_AND_EXTRA[q1Idx] : null;
  const curFill = curQ1 ? (blankFills[curQ1.id] ?? { b1: null, b2: null }) : { b1: null, b2: null };
  const curQ1SlotKey: 'b1' | 'b2' = q1Step === 0 ? 'b1' : 'b2';
  const curQ1Val = q1Step === 0 ? curFill.b1 : curFill.b2;
  const curQ1Ans = curQ1 ? (q1Step === 0 ? curQ1.ans1 : curQ1.ans2) : 0;
  const isCurQ1StepChecked = Boolean(curQ1 && (q1Step === 0 ? q1Checked1[curQ1.id] : q1Checked2[curQ1.id]));
  const curQ1StepRight = Boolean(curQ1 && isCurQ1StepChecked && curQ1Val === curQ1Ans);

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
    setQ2Cursor({ sent: 1, pos: 0 });
    setDragItem(null);
  }, [stage, q1Step, q2Idx]);

  useEffect(() => {
    if (stage === TOTAL_SLIDES - 1 && curQ2AllRight) {
      markCompleted('page-3');
    }
  }, [stage, curQ2AllRight, markCompleted]);

  const setQ1Slot = (taskId: string, slot: 'b1' | 'b2', val: number | null) => {
    if (slot === 'b1') setQ1Checked1((p) => ({ ...p, [taskId]: false }));
    else setQ1Checked2((p) => ({ ...p, [taskId]: false }));
    setBlankFills((prev) => {
      const cur = prev[taskId] ?? { b1: null, b2: null };
      return { ...prev, [taskId]: { ...cur, [slot]: val } };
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

  const startDrag = (val: number, origin: DragOrigin, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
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

  const handlerRef = useRef({
    curQ1,
    q1Step,
    stage,
    q2Cursor,
    curQ2Id: curQ2.id,
    setQ1Slot,
    setQ2SlotVal,
  });
  handlerRef.current = {
    curQ1,
    q1Step,
    stage,
    q2Cursor,
    curQ2Id: curQ2.id,
    setQ1Slot,
    setQ2SlotVal,
  };

  const isDragging = Boolean(dragItem);

  useEffect(() => {
    if (!isDragging) return;

    const isHit = (el: HTMLButtonElement | null, cx: number, cy: number) => {
      const r = el?.getBoundingClientRect();
      if (!r) return false;
      const pad = 8;
      return cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad;
    };

    const detectHoverTarget = (cx: number, cy: number): string | null => {
      const { curQ1: q1Now, q1Step: stepNow, stage: stNow } = handlerRef.current;
      if (q1Now) {
        if (isHit(slotRef.current, cx, cy)) return stepNow === 0 ? 'b1' : 'b2';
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
      const hover = detectHoverTarget(e.clientX, e.clientY);
      const nextPayload: DragPayload = { ...dragRef.current, x: e.clientX, y: e.clientY, hoverTarget: hover };
      dragRef.current = nextPayload;
      setDragItem(nextPayload);
    };

    const onUp = (e: PointerEvent) => {
      const d = dragRef.current;
      dragRef.current = null;
      setDragItem(null);
      if (!d) return;

      const { curQ1: q1Now, q1Step: stepNow, stage: stNow, q2Cursor: curNow, curQ2Id, setQ1Slot: putQ1, setQ2SlotVal: putQ2 } = handlerRef.current;
      const movedDist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      const hit = detectHoverTarget(e.clientX, e.clientY);

      if (q1Now) {
        const slotNow: 'b1' | 'b2' = stepNow === 0 ? 'b1' : 'b2';
        if (movedDist < 7) {
          if (d.origin === 'tray') {
            putQ1(q1Now.id, slotNow, d.val);
          } else if (d.origin === 'b1' || d.origin === 'b2') {
            putQ1(q1Now.id, d.origin, null);
          }
        } else {
          if (hit === 'b1' || hit === 'b2') {
            putQ1(q1Now.id, hit, d.val);
          } else if (d.origin === 'b1' || d.origin === 'b2') {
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
                  getArr(srcS)[srcP] = existingAtDst;
                  return { ...prev, [curQ2Id]: { s1: nextS1, s2: nextS2 } };
                });
              }
            } else putQ2(dstS, dstP, d.val);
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

  const clueText =
    stage === 1
      ? tr('The total 67 is made of 46 and 21. Subtracting either part gives the other part!', 'कुल 67, 46 और 21 से बना है। किसी एक भाग को घटाने पर दूसरा भाग मिलता है!', 'કુલ 67 એ 46 અને 21 થી બને છે. એક ભાગ બાદ કરતાં બીજો ભાગ મળે છે!')
      : curQ1
        ? tr(`Look at the 3 numbers in "${curQ1.given}" — the answer is always right there!`, `"${curQ1.given}" की 3 संख्याओं में ही उत्तर छिपा है!`, `"${curQ1.given}" ની 3 સંખ્યાઓમાં જ જવાબ છુપાયેલો છે!`)
        : stage === 10
          ? tr(`Use the 3 numbers ${curQ2.p1}, ${curQ2.p2}, and ${curQ2.whole} — put ${curQ2.whole} first when subtracting!`, `${curQ2.p1}, ${curQ2.p2} और ${curQ2.whole} का उपयोग करें — घटाते समय ${curQ2.whole} आगे रखें!`, `${curQ2.p1}, ${curQ2.p2} અને ${curQ2.whole} વાપરો — બાદબાકીમાં ${curQ2.whole} આગળ મૂકો!`)
          : '';

  const answerText =
    stage === 1
      ? '46 + 21 = 67 → 67 − 21 = 46 and 67 − 46 = 21'
      : curQ1
        ? `${curQ1Ans}`
        : stage === 10
          ? curQ2.ops[0] === '−'
            ? `${curQ2.whole} − ${curQ2.p1} = ${curQ2.p2}  |  ${curQ2.whole} − ${curQ2.p2} = ${curQ2.p1}`
            : `${curQ2.p1} + ${curQ2.p2} = ${curQ2.whole}  |  ${curQ2.whole} − ${curQ2.p1} = ${curQ2.p2}`
          : '';

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-3');
      nextTopic();
    }
  };

  const backSlide = () => {
    if (curQ1 && q1Step === 1) {
      setQ1Step(0);
      return;
    }
    if (stage === 10 && q2Idx > 0) {
      setQ2Idx((i) => i - 1);
      return;
    }
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const canCheckQ1 = Boolean(curQ1 && curQ1Val !== null && !isCurQ1StepChecked);
  const canCheckQ2 = Boolean(
    stage === 10 &&
      curQ2Data.s1.every((v) => v !== null) &&
      curQ2Data.s2.every((v) => v !== null) &&
      !isCurQ2Checked
  );

  const handleDockAction = () => {
    if (stage === 1 && exStep < 3) {
      setExStep((s) => s + 1);
      return;
    }
    if (curQ1) {
      if (canCheckQ1) {
        if (q1Step === 0) setQ1Checked1((p) => ({ ...p, [curQ1.id]: true }));
        else setQ1Checked2((p) => ({ ...p, [curQ1.id]: true }));
        return;
      }
      if (q1Step === 0) {
        setQ1Step(1);
        return;
      }
    }
    if (stage === 10) {
      if (canCheckQ2) {
        setQ2Checked((p) => ({ ...p, [curQ2.id]: true }));
        return;
      }
      if (q2Idx < Q2_TASKS.length - 1) {
        setQ2Idx((i) => i + 1);
        return;
      }
    }
    nextSlide();
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 0) {
      setExStep(0);
      setBlankFills({});
      setQ1Checked1({});
      setQ1Checked2({});
      setQ1Step(0);
      setQ2State({});
      setQ2Checked({});
      setQ2Idx(0);
      setVisitedSlides([1]);
    } else if (stage === 1) {
      setExStep(0);
    } else if (curQ1) {
      setQ1Step(0);
      setQ1Checked1((p) => ({ ...p, [curQ1.id]: false }));
      setQ1Checked2((p) => ({ ...p, [curQ1.id]: false }));
      setBlankFills((p) => ({ ...p, [curQ1.id]: { b1: null, b2: null } }));
    } else if (stage === 10) {
      setQ2Checked((p) => ({ ...p, [curQ2.id]: false }));
      setQ2State((p) => ({ ...p, [curQ2.id]: { s1: [null, null, null], s2: [null, null, null] } }));
      setQ2Cursor({ sent: 1, pos: 0 });
    }
  };

  const partLabel =
    stage === 0
      ? 'Intro'
      : stage === 1
        ? 'Concept'
        : curQ1
          ? curQ1.isExtra
            ? `Extra ${curQ1.tag} · ${q1Step + 1}/2`
            : `Q1 ${curQ1.tag} · ${q1Step + 1}/2`
          : `Q2 ${curQ2.tag}`;

  const actionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : canCheckQ1 || canCheckQ2
        ? tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')
        : curQ1 && q1Step === 0
          ? tr('Next Question', 'अगला प्रश्न', 'આગળનો પ્રશ્ન')
          : (stage === 1 && exStep < 3) || (stage === 10 && q2Idx < Q2_TASKS.length - 1)
            ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
            : stage === TOTAL_SLIDES - 1
              ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
              : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const isSuccess =
    (stage === 1 && exStep === 3) || curQ1StepRight || (stage === 10 && curQ2AllRight);

  const feedbackText =
    stage === 0
      ? tr('Tap Start Activity to explore how addition and subtraction are connected.', 'जोड़ और घटाव का संबंध देखने के लिए Start Activity दबाएँ।', 'સરવાળા અને બાદબાકીનો સંબંધ જોવા Start Activity દબાવો.')
      : stage === 1
        ? exStep === 3
          ? tr('Every addition fact gives two subtraction facts!', 'हर जोड़ से दो घटाव वाक्य बनते हैं!', 'દરેક સરવાળાથી બે બાદબાકીનાં વાક્યો બને છે!')
          : tr('Tap Next Step to reveal the related subtraction sentences.', 'संबंधित घटाव वाक्य देखने के लिए Next Step दबाएँ।', 'સંબંધિત બાદબાકીનાં વાક્યો જોવા Next Step દબાવો.')
        : curQ1
          ? curQ1StepRight
            ? q1Step === 0
              ? tr('Correct! Click Next Question for the second blank.', 'सही उत्तर! दूसरे प्रश्न के लिए Next Question दबाएँ।', 'સાચો જવાબ! બીજા પ્રશ્ન માટે Next Question દબાવો.')
              : tr('Correct! Continue to the next slide.', 'सही उत्तर! अगली स्लाइड पर जाएँ।', 'સાચો જવાબ! આગળની સ્લાઇડ પર જાઓ.')
            : isCurQ1StepChecked
              ? tr('Not quite — tap or drag another number into the box.', 'यह सही नहीं है — बॉक्स में कोई और संख्या डालें।', 'ખોટો જવાબ — બોક્સમાં બીજી સંખ્યા મૂકો.')
              : tr('Tap or drag a number into the blank, then click Check Answer.', 'खाली जगह में नंबर डालें, फिर Check Answer दबाएँ।', 'ખાલી જગ્યામાં નંબર મૂકો, પછી Check Answer દબાવો.')
          : curQ2AllRight
            ? tr('Both sentences are verified!', 'दोनों वाक्य सही हैं!', 'બંને વાક્યો સાચાં છે!')
            : isCurQ2Checked
              ? tr('Not quite — check both equations and try another arrangement.', 'यह सही नहीं है — दोनों वाक्य जाँचें और फिर से कोशिश करें।', 'બરાબર નથી — બંને સમીકરણ તપાસો અને ફરી પ્રયાસ કરો.')
              : tr('Fill both sentences from the number tray, then click Check Answer.', 'दोनों वाक्य भरें, फिर Check Answer दबाएँ।', 'બંને વાક્યો ભરો, પછી Check Answer દબાવો.');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel="Relationship"
        partLabel={partLabel}
        subtitle="Book p. 44"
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
          headline={tr(
            'Relationship Between Addition and Subtraction',
            'जोड़ और घटाव का संबंध',
            'સરવાળા અને બાદબાકીનો સંબંધ'
          )}
          body={tr(
            'Addition and subtraction are closely linked! From one addition sentence like 46 + 21 = 67, you can immediately write two subtraction sentences.',
            'जोड़ और घटाव आपस में जुड़े हैं! 46 + 21 = 67 जैसे एक जोड़ वाक्य से आप तुरंत दो घटाव वाक्य लिख सकते हैं।',
            'સરવાળો અને બાદબાકી એકબીજા સાથે જોડાયેલાં છે! 46 + 21 = 67 જેવા એક સરવાળા પરથી તમે તરત બે બાદબાકીનાં વાક્યો લખી શકો.'
          )}
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tr(
              'Notice how 46 + 21 = 67 gives two subtraction sentences: 67 − 21 = 46 and 67 − 46 = 21.',
              'देखिए 46 + 21 = 67 से दो घटाव वाक्य कैसे बनते हैं: 67 − 21 = 46 और 67 − 46 = 21।',
              'જુઓ કે 46 + 21 = 67 પરથી બે બાદબાકીનાં વાક્યો કેવી રીતે બને છે: 67 − 21 = 46 અને 67 − 46 = 21.'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6">
            <StepDots total={4} current={exStep} onSelect={setExStep} />

            <div className="flex items-center justify-center gap-4 text-4xl font-bold tabular-nums">
              <div className="px-6 py-3.5 rounded-2xl bg-blue-600 text-white shadow-sm">46</div>
              <span className="text-slate-700">+</span>
              <div className="px-6 py-3.5 rounded-2xl bg-amber-400 text-amber-950 shadow-sm">21</div>
              <span className="text-slate-700">=</span>
              <div className={`px-6 py-3.5 rounded-2xl shadow-sm min-w-[92px] text-center ${exStep >= 1 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                {exStep >= 1 ? '67' : '?'}
              </div>
            </div>

            <div className="min-h-[156px] flex flex-col items-center justify-center gap-4">
              {exStep >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: -16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-center gap-3 text-3xl font-bold tabular-nums"
                >
                  <span className="px-5 py-2 rounded-2xl bg-emerald-600 text-white">67</span>
                  <span className="text-slate-700">−</span>
                  <span className="px-5 py-2 rounded-2xl bg-amber-400 text-amber-950">21</span>
                  <span className="text-slate-700">=</span>
                  <span className="px-5 py-2 rounded-2xl bg-blue-600 text-white">46</span>
                </motion.div>
              )}
              {exStep >= 3 && (
                <motion.div
                  initial={{ opacity: 0, y: -16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-center gap-3 text-3xl font-bold tabular-nums"
                >
                  <span className="px-5 py-2 rounded-2xl bg-emerald-600 text-white">67</span>
                  <span className="text-slate-700">−</span>
                  <span className="px-5 py-2 rounded-2xl bg-blue-600 text-white">46</span>
                  <span className="text-slate-700">=</span>
                  <span className="px-5 py-2 rounded-2xl bg-amber-400 text-amber-950">21</span>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      )}

      {curQ1 && (() => {
        const before = q1Step === 0 ? curQ1.eq1Before : curQ1.eq2Before;
        const after = q1Step === 0 ? curQ1.eq1After : curQ1.eq2After;
        const boxCls =
          dragItem?.hoverTarget === curQ1SlotKey
            ? 'bg-blue-100 border-blue-600 text-blue-800 ring-4 ring-blue-200'
            : curQ1Val === null
              ? 'bg-blue-50 border-blue-600 text-blue-600 ring-2 ring-blue-200'
              : isCurQ1StepChecked
                ? curQ1StepRight
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700 cursor-grab'
                  : 'bg-rose-50 border-rose-500 text-rose-700 cursor-grab'
                : 'bg-sky-50 border-sky-500 text-slate-900 cursor-grab';

        return (
          <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
            <QuestionHeader>
              {tr(
                `1. Find the relationship between the numbers in the given statements and fill in the blank. ${curQ1.tag} If ${curQ1.given}, then:`,
                `1. दिए गए कथन में संख्याओं के बीच संबंध खोजें और रिक्त स्थान भरें। ${curQ1.tag} यदि ${curQ1.given}, तो:`,
                `1. આપેલા વિધાનમાં સંખ્યાઓ વચ્ચેનો સંબંધ શોધો અને ખાલી જગ્યા પૂરો. ${curQ1.tag} જો ${curQ1.given}, તો:`
              )}
            </QuestionHeader>

            <div className="flex-1 min-h-0 flex items-center justify-between gap-10 px-4">
              <div className="flex-1 max-w-2xl flex flex-col gap-6">
                <div className="flex items-center gap-3 text-4xl font-bold tabular-nums">
                  <span>{before}</span>
                  <button
                    ref={slotRef}
                    type="button"
                    onPointerDown={(e) => {
                      if (curQ1Val !== null) startDrag(curQ1Val, curQ1SlotKey, e);
                    }}
                    style={{ touchAction: 'none' }}
                    className={`min-w-[116px] h-14 px-5 rounded-2xl border-2 flex items-center justify-center gap-2 cursor-pointer transition-colors ${boxCls}`}
                  >
                    <span>{curQ1Val ?? '?'}</span>
                    {isCurQ1StepChecked && curQ1Val !== null && (curQ1StepRight ? <Check size={20} /> : <X size={20} />)}
                  </button>
                  {after && <span>{after}</span>}
                </div>

                <div className="flex flex-wrap gap-2.5 p-3.5 rounded-2xl bg-white/80 border border-slate-200 min-h-[70px]">
                  {curQ1.tray.map((num) => {
                    const alreadyPlaced = curQ1Val === num;
                    if (alreadyPlaced) {
                      return (
                        <span
                          key={num}
                          className="px-4 py-2 rounded-xl border-2 border-dashed border-slate-300 text-xl font-bold text-slate-300 tabular-nums select-none"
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
                        className="px-4 py-2 rounded-xl bg-white border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50 text-xl font-bold text-blue-900 cursor-grab active:cursor-grabbing tabular-nums transition-colors"
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>

              <CartoonCalculator />
            </div>
          </div>
        );
      })()}

      {stage === 10 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {tr(
              `2. In each of the following, write the subtraction and addition sentences that follow from the given sentence. ${curQ2.tag} If ${curQ2.given}:`,
              `2. निम्नलिखित में दिए गए वाक्य से बनने वाले घटाव और जोड़ के वाक्य लिखें। ${curQ2.tag} यदि ${curQ2.given}:`,
              `2. નીચેનામાં આપેલા વાક્ય પરથી બનતાં બાદબાકી અને સરવાળાનાં વાક્યો લખો. ${curQ2.tag} જો ${curQ2.given}:`
            )}
          </QuestionHeader>

          <div className="flex items-center justify-center gap-2 pt-1">
            <StepDots total={Q2_TASKS.length} current={q2Idx} onSelect={setQ2Idx} />
            <div className="flex items-center gap-1.5 ml-3">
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
                    className={`px-3 py-1 rounded-full text-sm font-semibold border cursor-pointer inline-flex items-center gap-1 transition-colors ${
                      idx === q2Idx
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : ok
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    2{item.tag} {ok && <Check size={13} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-between gap-10 px-4">
            <div className="flex-1 max-w-2xl flex flex-col gap-3.5">
              <div className="space-y-2.5">
                {([1, 2] as const).map((sNum) => {
                  const arr = sNum === 1 ? curQ2Data.s1 : curQ2Data.s2;
                  const op = curQ2.ops[sNum - 1];
                  const rowOk = sNum === 1 ? s1Valid : s2Valid && s2Distinct;
                  const rowCls = !isCurQ2Checked
                    ? 'bg-white/80 border-slate-200'
                    : rowOk
                      ? 'bg-emerald-50/80 border-emerald-400'
                      : 'bg-rose-50/80 border-rose-400';

                  return (
                    <div key={sNum} className={`flex items-center gap-2 p-2.5 rounded-2xl border-2 transition-colors ${rowCls}`}>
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
                                if (val !== null) startDrag(val, `q2-${sNum}-${pos}`, e);
                                else setQ2Cursor({ sent: sNum, pos });
                              }}
                              style={{ touchAction: 'none' }}
                              className={`min-w-[88px] h-11 px-3 rounded-xl border-2 text-xl font-bold tabular-nums cursor-pointer transition-colors ${
                                isHovered
                                  ? 'bg-blue-100 border-blue-600 text-blue-800 ring-2 ring-blue-200'
                                  : q2Cursor.sent === sNum && q2Cursor.pos === pos && val === null
                                    ? 'bg-blue-50 border-blue-600 text-blue-800'
                                    : val !== null
                                      ? 'bg-white border-sky-400 text-slate-900 cursor-grab'
                                      : 'bg-white border-dashed border-slate-300 text-slate-400'
                              }`}
                            >
                              {val ?? '?'}
                            </button>
                            {pos === 0 && <span className="text-2xl font-bold text-slate-700 px-1">{op}</span>}
                            {pos === 1 && <span className="text-2xl font-bold text-slate-700 px-1">=</span>}
                          </React.Fragment>
                        );
                      })}
                      {isCurQ2Checked && (rowOk ? <Check size={20} className="text-emerald-600 ml-1" /> : <X size={20} className="text-rose-600 ml-1" />)}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/80 border border-slate-200">
                {curQ2.tray.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onPointerDown={(e) => startDrag(num, 'tray', e)}
                    style={{ touchAction: 'none' }}
                    className="px-4 py-2 rounded-xl bg-white border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50 text-lg font-bold text-blue-900 cursor-grab active:cursor-grabbing tabular-nums transition-colors"
                  >
                    {num}
                  </button>
                ))}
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
            className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xl font-bold shadow-xl tabular-nums"
          >
            {dragItem.val}
          </div>
        </DragGhostPortal>
      )}

      <BottomActionDock
        showMiniMascot={stage > 0}
        mascotMood={isSuccess ? 'dance' : isCurQ1StepChecked || isCurQ2Checked ? 'thinking' : 'curious'}
        status={
          isSuccess
            ? 'success'
            : (isCurQ1StepChecked && !curQ1StepRight) || (stage === 10 && isCurQ2Checked && !curQ2AllRight)
              ? 'warning'
              : 'info'
        }
        feedbackText={feedbackText}
        onPrevious={stage > 0 ? backSlide : undefined}
        actionLabel={actionLabel}
        onAction={handleDockAction}
      />
    </LessonStage>
  );
};
