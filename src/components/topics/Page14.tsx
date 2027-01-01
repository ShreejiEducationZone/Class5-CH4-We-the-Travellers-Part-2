import React, { useEffect, useMemo, useRef, useState } from 'react';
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

const PLACE_LABELS_R2L = ['O', 'T', 'H', 'Th', 'TTh', 'L'] as const;
const PLACE_NAMES_R2L = [
  { en: 'Ones (O)', hi: 'इकाई (O)', gu: 'એકમ (O)' },
  { en: 'Tens (T)', hi: 'दहाई (T)', gu: 'દશક (T)' },
  { en: 'Hundreds (H)', hi: 'सैकड़ा (H)', gu: 'સો (H)' },
  { en: 'Thousands (Th)', hi: 'हज़ार (Th)', gu: 'હજાર (Th)' },
  { en: 'Ten Thousands (TTh)', hi: 'दस हज़ार (TTh)', gu: 'દસ હજાર (TTh)' },
  { en: 'Lakhs (L)', hi: 'लाख (L)', gu: 'લાખ (L)' },
] as const;

interface CalcMicroStep {
  activeCol: number | null;
  topNotes: (number | null)[];
  crossedCols: boolean[];
  ansDigits: (number | null)[];
  bottomCarries: (number | null)[];
  rawColSum: { col: number; value: number } | null;
  highlightNoteCol: number | null;
  en: string;
  hi: string;
  gu: string;
  exprBadge: string;
}

function buildCalcMicroSteps(p: CalcProblem): {
  headers: string[];
  rowA: (number | null)[];
  rowB: (number | null)[];
  steps: CalcMicroStep[];
} {
  const numCols = Math.max(String(p.a).length, String(p.b).length, String(p.ans).length);
  const headers = [...PLACE_LABELS_R2L.slice(0, numCols)].reverse();

  const toCols = (n: number): (number | null)[] => {
    const s = String(n);
    const arr: (number | null)[] = Array(numCols).fill(null);
    for (let i = 0; i < s.length; i++) {
      arr[numCols - s.length + i] = Number(s[i]);
    }
    return arr;
  };

  const rowA = toCols(p.a);
  const rowB = toCols(p.b);
  const placeAt = (col: number) => PLACE_NAMES_R2L[numCols - 1 - col];

  const steps: CalcMicroStep[] = [
    {
      activeCol: null,
      topNotes: Array(numCols).fill(null),
      crossedCols: Array(numCols).fill(false),
      ansDigits: Array(numCols).fill(null),
      bottomCarries: Array(numCols).fill(null),
      rawColSum: null,
      highlightNoteCol: null,
      en: 'Start from the Ones (O) column on the right.',
      hi: 'दाईं ओर इकाई (O) स्तंभ से शुरू करें।',
      gu: 'જમણી બાજુ એકમ (O) થી શરૂ કરો.',
      exprBadge: `${p.a.toLocaleString()} ${p.op} ${p.b.toLocaleString()}`,
    },
  ];

  if (p.op === '+') {
    const carries: (number | null)[] = Array(numCols).fill(null);
    const ans: (number | null)[] = Array(numCols).fill(null);
    const botCarries: (number | null)[] = Array(numCols).fill(null);
    let carryIn = 0;

    for (let col = numCols - 1; col >= 0; col--) {
      const dA = rowA[col] ?? 0;
      const dB = rowB[col] ?? 0;
      const sum = carryIn + dA + dB;
      const pl = placeAt(col);

      const terms: string[] = [];
      if (carryIn > 0) terms.push(`${carryIn}`);
      if (rowA[col] !== null) terms.push(`${dA}`);
      if (rowB[col] !== null) terms.push(`${dB}`);
      const exprStr = terms.join(' + ');

      if (terms.length <= 1) {
        ans[col] = sum;
        const single = terms[0] ?? String(sum);
        steps.push({
          activeCol: col,
          topNotes: [...carries],
          crossedCols: Array(numCols).fill(false),
          ansDigits: [...ans],
          bottomCarries: [...botCarries],
          rawColSum: null,
          highlightNoteCol: null,
          en: `${pl.en}: Bring down ${single} = ${sum}`,
          hi: `${pl.hi}: ${single} नीचे लिखें = ${sum}`,
          gu: `${pl.gu}: ${single} નીચે લખો = ${sum}`,
          exprBadge: `${single} = ${sum}`,
        });
        carryIn = 0;
      } else if (sum >= 10) {
        const ones = sum % 10;
        const nextCarry = Math.floor(sum / 10);
        steps.push({
          activeCol: col,
          topNotes: [...carries],
          crossedCols: Array(numCols).fill(false),
          ansDigits: [...ans],
          bottomCarries: [...botCarries],
          rawColSum: { col, value: sum },
          highlightNoteCol: null,
          en: `${pl.en}: ${exprStr} = ${sum}`,
          hi: `${pl.hi}: ${exprStr} = ${sum}`,
          gu: `${pl.gu}: ${exprStr} = ${sum}`,
          exprBadge: `${exprStr} = ${sum}`,
        });

        ans[col] = ones;
        if (col > 0) {
          carries[col - 1] = nextCarry;
          botCarries[col] = nextCarry;
        }
        const nextPl = col > 0 ? placeAt(col - 1) : pl;
        steps.push({
          activeCol: col,
          topNotes: [...carries],
          crossedCols: Array(numCols).fill(false),
          ansDigits: [...ans],
          bottomCarries: [...botCarries],
          rawColSum: null,
          highlightNoteCol: col > 0 ? col - 1 : null,
          en: `Keep ${ones} in ${pl.en}, cut & carry ${nextCarry} to ${nextPl.en}`,
          hi: `${pl.hi} में ${ones} लिखें, ${nextCarry} काटकर ${nextPl.hi} में ले जाएँ`,
          gu: `${pl.gu} માં ${ones} લખો, ${nextCarry} કાપીને ${nextPl.gu} માં લઈ જાઓ`,
          exprBadge: `${ones} ↓ · +${nextCarry} ↖`,
        });
        carryIn = nextCarry;
      } else {
        ans[col] = sum;
        steps.push({
          activeCol: col,
          topNotes: [...carries],
          crossedCols: Array(numCols).fill(false),
          ansDigits: [...ans],
          bottomCarries: [...botCarries],
          rawColSum: null,
          highlightNoteCol: null,
          en: `${pl.en}: ${exprStr} = ${sum}`,
          hi: `${pl.hi}: ${exprStr} = ${sum}`,
          gu: `${pl.gu}: ${exprStr} = ${sum}`,
          exprBadge: `${exprStr} = ${sum}`,
        });
        carryIn = 0;
      }
    }
  } else {
    const curTop = rowA.map((v) => v ?? 0);
    const topNotes: (number | null)[] = Array(numCols).fill(null);
    const crossed: boolean[] = Array(numCols).fill(false);
    const ans: (number | null)[] = Array(numCols).fill(null);
    const emptyBot: (number | null)[] = Array(numCols).fill(null);

    for (let col = numCols - 1; col >= 0; col--) {
      const dB = rowB[col] ?? 0;
      const pl = placeAt(col);

      if (curTop[col] < dB) {
        let src = col - 1;
        while (src >= 0 && curTop[src] === 0) src--;
        for (let k = Math.max(0, src); k < col; k++) {
          const oldFrom = curTop[k];
          const oldTo = curTop[k + 1];
          curTop[k] -= 1;
          curTop[k + 1] += 10;
          crossed[k] = true;
          crossed[k + 1] = true;
          topNotes[k] = curTop[k];
          topNotes[k + 1] = curTop[k + 1];
          const fromPl = placeAt(k);
          const toPl = placeAt(k + 1);
          steps.push({
            activeCol: col,
            topNotes: [...topNotes],
            crossedCols: [...crossed],
            ansDigits: [...ans],
            bottomCarries: emptyBot,
            rawColSum: null,
            highlightNoteCol: k + 1,
            en: `${toPl.en}: ${oldTo} < ${dB}, borrow 1 from ${fromPl.en} (${oldFrom}→${curTop[k]}, ${oldTo}→${curTop[k + 1]})`,
            hi: `${toPl.hi}: ${oldTo} < ${dB}, ${fromPl.hi} से 1 उधार (${oldFrom}→${curTop[k]}, ${oldTo}→${curTop[k + 1]})`,
            gu: `${toPl.gu}: ${oldTo} < ${dB}, ${fromPl.gu} માંથી 1 દસકો (${oldFrom}→${curTop[k]}, ${oldTo}→${curTop[k + 1]})`,
            exprBadge: `${oldTo} → ${curTop[k + 1]}`,
          });
        }
      }

      const diff = curTop[col] - dB;
      ans[col] = diff;
      if (rowB[col] === null) {
        steps.push({
          activeCol: col,
          topNotes: [...topNotes],
          crossedCols: [...crossed],
          ansDigits: [...ans],
          bottomCarries: emptyBot,
          rawColSum: null,
          highlightNoteCol: null,
          en: `${pl.en}: Bring down ${curTop[col]} = ${diff}`,
          hi: `${pl.hi}: ${curTop[col]} नीचे लिखें = ${diff}`,
          gu: `${pl.gu}: ${curTop[col]} નીચે લખો = ${diff}`,
          exprBadge: `${curTop[col]} = ${diff}`,
        });
      } else {
        steps.push({
          activeCol: col,
          topNotes: [...topNotes],
          crossedCols: [...crossed],
          ansDigits: [...ans],
          bottomCarries: emptyBot,
          rawColSum: null,
          highlightNoteCol: null,
          en: `${pl.en}: ${curTop[col]} − ${dB} = ${diff}`,
          hi: `${pl.hi}: ${curTop[col]} − ${dB} = ${diff}`,
          gu: `${pl.gu}: ${curTop[col]} − ${dB} = ${diff}`,
          exprBadge: `${curTop[col]} − ${dB} = ${diff}`,
        });
      }
    }
  }

  return { headers, rowA, rowB, steps };
}

function buildCalcMcqOptions(ans: number, seed: number): number[] {
  const candidates =
    seed % 2 === 0
      ? [ans - 10, ans + 100, ans - 100, ans + 10, ans + 20, ans - 20, ans + 2]
      : [ans + 10, ans - 100, ans + 100, ans - 10, ans - 20, ans + 20, ans - 2];
  const opts = new Set<number>([ans]);
  for (const c of candidates) {
    if (c > 0 && !opts.has(c)) {
      opts.add(c);
      if (opts.size === 4) break;
    }
  }
  let bump = 3;
  while (opts.size < 4) {
    opts.add(ans + bump);
    bump += 5;
  }
  return Array.from(opts).sort((x, y) => x - y);
}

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

const TOTAL_SLIDES = 5;

export const Page14: React.FC = () => {
  const { prevTopic, markCompleted, completeChapter } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [distIdx, setDistIdx] = useState(0);
  const [distStatusPick, setDistStatusPick] = useState<Record<string, 'extra' | 'short' | null>>({});

  const [calcMode, setCalcMode] = useState<'add' | 'sub'>('add');
  const [calcIdx, setCalcIdx] = useState(0);
  const [calcStep, setCalcStep] = useState(0);
  const [calcMcqPick, setCalcMcqPick] = useState<Record<string, number | null>>({});

  const [storyTab, setStoryTab] = useState<'q3' | 'q4'>('q3');
  const [ambrishEnough, setAmbrishEnough] = useState<'yes' | 'no' | null>(null);

  const [boxDigits, setBoxDigits] = useState<Record<string, number[]>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [activeBox, setActiveBox] = useState<string>('chittoor');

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

  const curDist = MELA_DISTRICTS[distIdx];
  const distStatusOk = distStatusPick[curDist.id] === curDist.status;
  const distDiffOk = getNum(curDist.id) === curDist.diff;
  const distChecked = Boolean(checkedMap[curDist.id]);
  const distRight = distChecked && distStatusOk && distDiffOk;

  const calcList = calcMode === 'add' ? ADD_PROBLEMS : SUB_PROBLEMS;
  const curCalc = calcList[calcIdx];
  const calcGlobalIdx = (calcMode === 'add' ? 0 : ADD_PROBLEMS.length) + calcIdx;
  const calcData = useMemo(() => buildCalcMicroSteps(curCalc), [curCalc]);
  const calcMcqOptions = useMemo(
    () => buildCalcMcqOptions(curCalc.ans, calcGlobalIdx),
    [curCalc.ans, calcGlobalIdx],
  );
  const totalCalcSteps = calcData.steps.length - 1;
  const clampedCalcStep = Math.min(calcStep, totalCalcSteps);
  const curMicro = calcData.steps[clampedCalcStep];
  const isCalcSolvedAllSteps = clampedCalcStep >= totalCalcSteps;
  const curMcqChoice = calcMcqPick[curCalc.id] ?? null;
  const calcChecked = Boolean(checkedMap[curCalc.id]);
  const calcRight = calcChecked && curMcqChoice === curCalc.ans;

  const q3CostOk = getNum('q3-cost') === 62873;
  const q3LeftOk = getNum('q3-left') === 29502;
  const q3Checked = Boolean(checkedMap['q3']);
  const q3Right = q3Checked && ambrishEnough === 'yes' && q3CostOk && q3LeftOk;

  const q4Checked = Boolean(checkedMap['q4']);
  const q4Right = q4Checked && getNum('q4-more') === 31300;

  const q5Checked = Boolean(checkedMap['q5']);
  const q5Right = q5Checked && getNum('q5-sachin') === 34357;

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    dragRef.current = null;
    setDragDigit(null);
    if (stage === 1) setActiveBox(curDist.id);
    else if (stage === 3) setActiveBox(storyTab === 'q3' ? 'q3-cost' : 'q4-more');
    else if (stage === 4) setActiveBox('q5-sachin');
  }, [stage, curDist.id, curCalc.id, storyTab]);

  useEffect(() => {
    if (stage === 4 && q5Right) {
      markCompleted('page-14');
    }
  }, [stage, q5Right, markCompleted]);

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

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-14');
      completeChapter();
    }
  };

  const backSlide = () => {
    if (stage === 1 && distIdx > 0) {
      setDistIdx((i) => i - 1);
      return;
    }
    if (stage === 2) {
      if (clampedCalcStep > 0) {
        setCalcStep((s) => Math.max(0, s - 1));
        return;
      }
      if (calcIdx > 0) {
        setCalcIdx((i) => i - 1);
        setCalcStep(0);
        return;
      }
      if (calcMode === 'sub') {
        setCalcMode('add');
        setCalcIdx(ADD_PROBLEMS.length - 1);
        setCalcStep(0);
        return;
      }
    }
    if (stage === 3 && storyTab === 'q4') {
      setStoryTab('q3');
      return;
    }
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const distHasInput = Boolean(distStatusPick[curDist.id]) || (boxDigits[curDist.id]?.length ?? 0) > 0;
  const q3HasInput =
    Boolean(ambrishEnough) ||
    (boxDigits['q3-cost']?.length ?? 0) > 0 ||
    (boxDigits['q3-left']?.length ?? 0) > 0;
  const q4HasInput = (boxDigits['q4-more']?.length ?? 0) > 0;
  const q5HasInput = (boxDigits['q5-sachin']?.length ?? 0) > 0;

  const canCheckNow =
    (stage === 1 && distHasInput && !distChecked) ||
    (stage === 2 && isCalcSolvedAllSteps && curMcqChoice !== null && !calcChecked) ||
    (stage === 3 && storyTab === 'q3' && q3HasInput && !q3Checked) ||
    (stage === 3 && storyTab === 'q4' && q4HasInput && !q4Checked) ||
    (stage === 4 && q5HasInput && !q5Checked);

  const handleDockAction = () => {
    if (stage === 1) {
      if (distHasInput && !distChecked) {
        setCheckedMap((p) => ({ ...p, [curDist.id]: true }));
        return;
      }
      if (distIdx < MELA_DISTRICTS.length - 1) {
        setDistIdx((i) => i + 1);
        return;
      }
    }
    if (stage === 2) {
      if (!isCalcSolvedAllSteps) {
        setCalcStep((s) => Math.min(totalCalcSteps, s + 1));
        return;
      }
      if (curMcqChoice !== null && !calcChecked) {
        setCheckedMap((p) => ({ ...p, [curCalc.id]: true }));
        return;
      }
      if (calcIdx < calcList.length - 1) {
        setCalcIdx((i) => i + 1);
        setCalcStep(0);
        return;
      }
      if (calcMode === 'add') {
        setCalcMode('sub');
        setCalcIdx(0);
        setCalcStep(0);
        return;
      }
    }
    if (stage === 3) {
      if (storyTab === 'q3') {
        if (q3HasInput && !q3Checked) {
          setCheckedMap((p) => ({ ...p, q3: true }));
          return;
        }
        setStoryTab('q4');
        return;
      }
      if (q4HasInput && !q4Checked) {
        setCheckedMap((p) => ({ ...p, q4: true }));
        return;
      }
    }
    if (stage === 4 && q5HasInput && !q5Checked) {
      setCheckedMap((p) => ({ ...p, q5: true }));
      return;
    }
    nextSlide();
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 0) {
      setDistIdx(0);
      setDistStatusPick({});
      setCalcMode('add');
      setCalcIdx(0);
      setCalcStep(0);
      setCalcMcqPick({});
      setStoryTab('q3');
      setAmbrishEnough(null);
      setBoxDigits({});
      setCheckedMap({});
      setVisitedSlides([1]);
    } else if (stage === 1) {
      setCheckedMap((p) => ({ ...p, [curDist.id]: false }));
      setDistStatusPick((p) => ({ ...p, [curDist.id]: null }));
      setBoxDigits((p) => ({ ...p, [curDist.id]: [] }));
    } else if (stage === 2) {
      setCalcStep(0);
      setCalcMcqPick((p) => ({ ...p, [curCalc.id]: null }));
      setCheckedMap((p) => ({ ...p, [curCalc.id]: false }));
    } else if (stage === 3) {
      if (storyTab === 'q3') {
        setCheckedMap((p) => ({ ...p, q3: false }));
        setAmbrishEnough(null);
        setBoxDigits((p) => ({ ...p, 'q3-cost': [], 'q3-left': [] }));
      } else {
        setCheckedMap((p) => ({ ...p, q4: false }));
        setBoxDigits((p) => ({ ...p, 'q4-more': [] }));
      }
    } else {
      setCheckedMap((p) => ({ ...p, q5: false }));
      setBoxDigits((p) => ({ ...p, 'q5-sachin': [] }));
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
        className={`min-w-[144px] h-12 px-2.5 rounded-xl border-2 flex items-center justify-center gap-1 cursor-pointer transition-colors ${cls}`}
      >
        {arr.length === 0 ? (
          <span className="text-lg font-bold">{placeholder}</span>
        ) : (
          arr.map((d, dIdx) => (
            <button
              key={dIdx}
              type="button"
              onPointerDown={(e) => startDigitDrag(d, boxKey, e, dIdx)}
              style={{ touchAction: 'none' }}
              className="w-8 h-8 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 text-xl font-bold text-slate-900 flex items-center justify-center cursor-grab active:cursor-grabbing tabular-nums"
            >
              {d}
            </button>
          ))
        )}
        {isCheckedNow && arr.length > 0 && (isCorrect ? <Check size={16} className="ml-1 shrink-0" /> : <X size={16} className="ml-1 shrink-0" />)}
      </div>
    );
  };

  const sectionLabel = stage <= 1
    ? tr('Math Metric Mela', 'गणित मेला', 'ગણિત મેળો')
    : tr('Let Us Do', 'आओ करें', 'ચાલો કરીએ');

  const partLabel =
    stage === 0
      ? tr('Grand Finale', 'अंतिम अभ्यास', 'અંતિમ મહાવરો')
      : stage === 1
        ? `${lang === 'hi' ? curDist.hi : lang === 'gu' ? curDist.gu : curDist.name} (${distIdx + 1}/${MELA_DISTRICTS.length})`
        : stage === 2
          ? `${curCalc.tag} (${calcGlobalIdx + 1}/${ADD_PROBLEMS.length + SUB_PROBLEMS.length})`
          : stage === 3
            ? storyTab === 'q3' ? 'Q3' : 'Q4'
            : 'Q5';

  const dockActionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : stage === 2 && !isCalcSolvedAllSteps
        ? tr('Next Step', 'अगला चरण', 'આગળનું પગલું')
        : canCheckNow
          ? tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')
          : stage === 1 && distIdx < MELA_DISTRICTS.length - 1
            ? tr('Next District', 'अगला ज़िला', 'આગળનો જિલ્લો')
            : stage === 2 && (calcIdx < calcList.length - 1 || calcMode === 'add')
              ? tr('Next Sum', 'अगला प्रश्न', 'આગળનો દાખલો')
              : stage === 3 && storyTab === 'q3'
                ? tr('Next Question', 'अगला प्रश्न', 'આગળનો પ્રશ્ન')
                : stage === TOTAL_SLIDES - 1
                  ? tr('Finish Chapter', 'अध्याय समाप्त करें', 'પ્રકરણ પૂર્ણ કરો')
                  : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const dockStatus: 'ready' | 'success' | 'info' | 'warning' =
    (stage === 1 && distRight) ||
    (stage === 2 && calcRight) ||
    (stage === 3 && ((storyTab === 'q3' && q3Right) || (storyTab === 'q4' && q4Right))) ||
    (stage === 4 && q5Right)
      ? 'success'
      : (stage === 1 && distChecked && !distRight) ||
          (stage === 2 && calcChecked && !calcRight) ||
          (stage === 3 && ((storyTab === 'q3' && q3Checked && !q3Right) || (storyTab === 'q4' && q4Checked && !q4Right))) ||
          (stage === 4 && q5Checked && !q5Right)
        ? 'warning'
        : 'info';

  const dockFeedback =
    stage === 0
      ? tr('Review certificates, solve rapid sums, and complete Chapter 4!', 'प्रमाणपत्र गिनें, जोड़-घटाव हल करें और अध्याय 4 पूरा करें!', 'પ્રમાણપત્રો ગણો, દાખલા ઉકેલો અને પ્રકરણ 4 પૂર્ણ કરો!')
      : stage === 1
        ? distRight
          ? tr(`${curDist.diff} certificates ${curDist.status === 'extra' ? 'extra' : 'short'} in ${curDist.name}!`, `${curDist.diff} प्रमाणपत्र सही!`, `${curDist.diff} પ્રમાણપત્ર સાચા!`)
          : tr('Compare Printed vs Attended certificates and find the exact difference.', 'छपे प्रमाणपत्र और आए छात्रों की तुलना करें और अंतर निकालें।', 'છપાયેલા અને હાજર વિદ્યાર્થીઓનો તફાવત શોધો.')
        : stage === 2
          ? !isCalcSolvedAllSteps
            ? lang === 'hi'
              ? curMicro.hi
              : lang === 'gu'
                ? curMicro.gu
                : curMicro.en
            : calcRight
              ? tr(`Correct! ${curCalc.a.toLocaleString()} ${curCalc.op} ${curCalc.b.toLocaleString()} = ${curCalc.ans.toLocaleString()}.`, `सही उत्तर = ${curCalc.ans.toLocaleString()}!`, `સાચો જવાબ = ${curCalc.ans.toLocaleString()}!`)
              : calcChecked
                ? tr('Not quite — check the bottom answer digits carefully and pick again!', 'नीचे बने उत्तर के अंक ध्यान से देखें और फिर से चुनें!', 'નીચે બનેલો જવાબ ધ્યાનથી જુઓ અને ફરી પસંદ કરો!')
                : tr('All steps complete! Now choose the correct final answer below.', 'सभी चरण पूरे हुए! अब नीचे सही अंतिम उत्तर चुनें।', 'બધા પગલાં પૂરા થયા! હવે નીચે સાચો અંતિમ જવાબ પસંદ કરો.')
          : stage === 3
            ? storyTab === 'q3'
              ? q3Right
                ? tr('Cost ₹62,873, yes enough, and ₹29,502 left!', 'खर्च ₹62,873 और ₹29,502 बचे!', 'ખર્ચ ₹62,873 અને ₹29,502 બાકી!')
                : tr('Add Cow + Goat + Machine, then subtract from ₹92,375.', 'तीनों खर्च जोड़ें, फिर ₹92,375 में से घटाएँ।', 'ત્રણેય ખર્ચ ઉમેરી ₹92,375 માંથી બાદ કરો.')
              : q4Right
                ? tr('31,300 more nuts & bolts needed!', '31,300 और नट-बोल्ट चाहिए!', '31,300 વધુ નટ-बોલ્ટ જોઈએ!')
                : tr('Subtract 54,000 made today from the 85,300 order.', '85,300 में से 54,000 घटाएँ।', '85,300 માંથી 54,000 બાદ કરો.')
            : q5Right
              ? tr('Sachin scored 34,357 runs! Click Finish Chapter to celebrate!', 'सचिन के 34,357 रन! अध्याय समाप्त करें!', 'સચિનના 34,357 રન! પ્રકરણ પૂર્ણ કરો!')
              : tr('Virat scored 6,758 LESS than Sachin — so add 27,599 + 6,758!', 'विराट के रन सचिन से कम हैं — इसलिए 27,599 + 6,758 जोड़ें!', 'વિરાટના રન સચિનથી ઓછા છે — એટલે 27,599 + 6,758 ઉમેરો!');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={sectionLabel}
        partLabel={partLabel}
        subtitle={tr('Book p. 56', 'पृष्ठ 56', 'પાનું 56')}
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
          headline={tr('Math Metric Mela — Grand Finale!', 'गणित मेला — अंतिम और शानदार अभ्यास!', 'ગણિત મેળો — અંતિમ મહાવરો!')}
          body={tr(
            'Check Math Metric Mela certificates across three districts, practise rapid addition and subtraction, and solve real-life word problems to finish Chapter 4!',
            'तीन जिलों के गणित मेला प्रमाणपत्र जाँचें, जोड़-घटाव का अभ्यास करें और अंतिम जीवन-कहानियाँ हल करके अध्याय 4 पूरा करें!',
            'ત્રણ જિલ્લાના ગણિત મેળાના પ્રમાણપત્રો તપાસો, સરવાળા-બાદબાકી કરો અને પ્રકરણ 4 પૂર્ણ કરો!'
          )}
          visual={
            <img
              src={`${import.meta.env.BASE_URL}images/math-mela-finale.jpg`}
              alt="Math Metric Mela festive school celebration"
              className="w-76 h-52 object-cover rounded-2xl border border-white/80 shadow-md"
            />
          }
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              `(${curDist.name}) Certificates were printed for the Math Metric Mela. Were they sufficient, and how many extra or short?`,
              `(${curDist.hi}) गणित मेले के लिए प्रमाणपत्र छपे। क्या वे पर्याप्त थे, और कितने अधिक या कम थे?`,
              `(${curDist.gu}) ગણિત મેળા માટે છપાયેલા પ્રમાણપત્રો પૂરતા હતા કે નહીં, અને કેટલા વધુ કે ઓછા હતા?`
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <div className="flex-1 max-w-xl flex flex-col items-start gap-3.5">
              <div className="w-full space-y-2">
                <div className="flex items-center justify-between text-lg font-bold">
                  <span className="text-sky-900">{tr('Certificates Printed:', 'छपे प्रमाणपत्र:', 'છપાયેલા પ્રમાણપત્ર:')}</span>
                  <span className="px-3.5 py-0.5 rounded-full bg-sky-100 text-sky-950 tabular-nums">{curDist.printed.toLocaleString()}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
                  <div style={{ width: `${(curDist.printed / 22000) * 100}%` }} className="h-full bg-sky-500 rounded-full" />
                </div>

                <div className="flex items-center justify-between text-lg font-bold pt-1">
                  <span className="text-amber-900">{tr('Students Attended:', 'आए हुए छात्र:', 'હાજર વિદ્યાર્થીઓ:')}</span>
                  <span className="px-3.5 py-0.5 rounded-full bg-amber-100 text-amber-950 tabular-nums">{curDist.attended.toLocaleString()}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
                  <div style={{ width: `${(curDist.attended / 22000) * 100}%` }} className="h-full bg-amber-500 rounded-full" />
                </div>
              </div>

              <div className="w-full flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                <span className="text-lg font-semibold text-slate-800">{tr('1. Were certificates enough?', '1. क्या प्रमाणपत्र पर्याप्त थे?', '1. શું પ્રમાણપત્ર પૂરતા હતા?')}</span>
                <div className="flex gap-2">
                  {(['extra', 'short'] as const).map((opt) => {
                    const sel = distStatusPick[curDist.id] === opt;
                    const cls = !sel
                      ? 'bg-white border-slate-300 text-slate-700'
                      : !distChecked
                        ? 'bg-blue-600 border-blue-600 text-white'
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
                        className={`px-4 py-1.5 rounded-full border-2 text-sm font-bold cursor-pointer ${cls}`}
                      >
                        {opt === 'extra' ? tr('Yes (Extra)', 'हाँ (अतिरिक्त)', 'હા (વધારાના)') : tr('No (Short)', 'नहीं (कम पड़े)', 'ના (ઓછા પડ્યા)')}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="w-full flex items-center justify-between gap-2">
                <span className="text-lg font-semibold text-slate-800">{tr('2. How many Extra / Short?', '2. कितने कम या ज़्यादा?', '2. કેટલા વધારાના / ઓછા?')}</span>
                {renderMultiBox(curDist.id, distDiffOk, distChecked)}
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
            </div>

            <CartoonCalculator />
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {calcMode === 'add'
                ? tr(`Let Us Do Q1 ${curCalc.tag}: Add ${curCalc.a.toLocaleString()} + ${curCalc.b.toLocaleString()}`, `आओ करें प्र.1 ${curCalc.tag}: जोड़ें ${curCalc.a.toLocaleString()} + ${curCalc.b.toLocaleString()}`, `ચાલો કરીએ પ્ર.1 ${curCalc.tag}: ઉમેરો ${curCalc.a.toLocaleString()} + ${curCalc.b.toLocaleString()}`)
                : tr(`Let Us Do Q2 ${curCalc.tag}: Subtract ${curCalc.a.toLocaleString()} − ${curCalc.b.toLocaleString()}`, `आओ करें प्र.2 ${curCalc.tag}: घटाएँ ${curCalc.a.toLocaleString()} − ${curCalc.b.toLocaleString()}`, `ચાલો કરીએ પ્ર.2 ${curCalc.tag}: બાદ કરો ${curCalc.a.toLocaleString()} − ${curCalc.b.toLocaleString()}`)}
            </QuestionHeader>
            <span className="text-sm font-semibold text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
              {tr(`Step ${clampedCalcStep} of ${totalCalcSteps}`, `चरण ${clampedCalcStep} / ${totalCalcSteps}`, `પગલું ${clampedCalcStep} / ${totalCalcSteps}`)}
            </span>
          </div>

          <StepDots
            total={ADD_PROBLEMS.length + SUB_PROBLEMS.length}
            current={calcGlobalIdx}
            onSelect={(idx) => {
              if (idx < ADD_PROBLEMS.length) {
                setCalcMode('add');
                setCalcIdx(idx);
              } else {
                setCalcMode('sub');
                setCalcIdx(idx - ADD_PROBLEMS.length);
              }
              setCalcStep(0);
            }}
          />

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
            {/* Big Centered Column Calculation Grid */}
            <div className="flex items-center justify-center select-none tabular-nums">
              <span
                className={`text-5xl font-bold mr-4 mt-14 ${
                  curCalc.op === '+' ? 'text-blue-600' : 'text-rose-600'
                }`}
              >
                {curCalc.op}
              </span>

              <div
                className={`rounded-2xl border-2 border-slate-800 shadow-sm overflow-hidden ${
                  curCalc.op === '+' ? 'bg-violet-50/90' : 'bg-sky-50/90'
                }`}
              >
                <div
                  style={{ gridTemplateColumns: `repeat(${calcData.headers.length}, minmax(68px, 82px))` }}
                  className="grid text-center"
                >
                  {/* Place Headers + Carry / Regroup Row */}
                  {calcData.headers.map((h, col) => {
                    const note = curMicro.topNotes[col];
                    const isHighlighted = curMicro.highlightNoteCol === col;
                    const isActiveCol = curMicro.activeCol === col;
                    return (
                      <div
                        key={h}
                        className={`${
                          col < calcData.headers.length - 1 ? 'border-r border-slate-300' : ''
                        } border-b-2 border-slate-800 py-2 px-1 flex flex-col items-center gap-1.5 transition-colors ${
                          isActiveCol ? 'bg-amber-100/75' : ''
                        }`}
                      >
                        <span className="text-sm font-bold text-slate-600">{h}</span>
                        <div
                          className={`min-w-[44px] h-8 px-1.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                            note !== null
                              ? isHighlighted
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-fuchsia-600 bg-white text-slate-900'
                              : 'border-dashed border-slate-300 bg-white/50 text-transparent'
                          }`}
                        >
                          {note !== null && (
                            <motion.span
                              key={`note-${curCalc.id}-${col}-${note}`}
                              initial={{ scale: 0.7, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ duration: 0.16 }}
                              className="text-lg font-bold leading-none"
                            >
                              {note}
                            </motion.span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Row A */}
                  {calcData.rowA.map((d, col) => {
                    const isCrossed = curMicro.crossedCols[col];
                    const isActiveCol = curMicro.activeCol === col;
                    return (
                      <div
                        key={`a-${col}`}
                        className={`${
                          col < calcData.headers.length - 1 ? 'border-r border-slate-300' : ''
                        } h-14 flex items-center justify-center text-4xl font-bold transition-colors ${
                          isActiveCol ? 'bg-amber-100/75' : ''
                        } ${isCrossed ? 'text-slate-400' : 'text-slate-900'}`}
                      >
                        {d !== null && (
                          <span className="relative inline-flex items-center justify-center px-1">
                            {d}
                            {isCrossed && (
                              <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <span className="w-9 h-[3px] bg-rose-600 -rotate-45 block rounded-full" />
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {/* Row B */}
                  {calcData.rowB.map((d, col) => {
                    const isActiveCol = curMicro.activeCol === col;
                    return (
                      <div
                        key={`b-${col}`}
                        className={`${
                          col < calcData.headers.length - 1 ? 'border-r border-slate-300' : ''
                        } border-b-[2.5px] border-slate-800 h-14 flex items-center justify-center text-4xl font-bold text-slate-900 transition-colors ${
                          isActiveCol ? 'bg-amber-100/75' : ''
                        }`}
                      >
                        {d !== null ? d : ''}
                      </div>
                    );
                  })}

                  {/* Answer Row */}
                  {curMicro.ansDigits.map((d, col) => {
                    const isActiveCol = curMicro.activeCol === col;
                    const rawSumHere = curMicro.rawColSum?.col === col ? curMicro.rawColSum.value : null;
                    const botCarryHere = curMicro.bottomCarries[col];
                    return (
                      <div
                        key={`ans-${col}`}
                        className={`${
                          col < calcData.headers.length - 1 ? 'border-r border-slate-300' : ''
                        } border-b-[5px] border-double border-slate-800 h-16 flex items-center justify-center text-4xl font-bold transition-colors ${
                          isActiveCol ? 'bg-amber-100/90' : 'bg-white/75'
                        }`}
                      >
                        {rawSumHere !== null ? (
                          <motion.span
                            key={`raw-${curCalc.id}-${col}`}
                            initial={{ scale: 0.75, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.16 }}
                            className="px-2 py-0.5 rounded-lg bg-amber-300 text-slate-950 text-2xl font-bold"
                          >
                            {rawSumHere}
                          </motion.span>
                        ) : d !== null ? (
                          <motion.span
                            key={`dig-${curCalc.id}-${col}-${d}`}
                            initial={{ scale: 0.75, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.16 }}
                            className="inline-flex items-center justify-center gap-1"
                          >
                            {botCarryHere !== null && (
                              <span className="relative inline-flex items-center justify-center w-6 h-7 border-2 border-rose-500 text-base font-bold text-slate-700 bg-rose-50/70">
                                {botCarryHere}
                                <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                  <span className="w-7 h-[2px] bg-rose-600 -rotate-45 block" />
                                </span>
                              </span>
                            )}
                            <span className={isCalcSolvedAllSteps ? 'text-emerald-700' : 'text-blue-700'}>
                              {d}
                            </span>
                          </motion.span>
                        ) : (
                          <span className="text-slate-300">·</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Micro-Step Callout OR Final Answer MCQ */}
            {!isCalcSolvedAllSteps ? (
              <div className="w-full max-w-xl bg-white/95 border border-slate-200 rounded-2xl px-5 py-3.5 shadow-xs flex items-center justify-between gap-4">
                <span className="text-lg font-semibold text-slate-900">
                  {lang === 'hi' ? curMicro.hi : lang === 'gu' ? curMicro.gu : curMicro.en}
                </span>
                <span className="px-3.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-lg font-bold whitespace-nowrap shrink-0 tabular-nums">
                  {curMicro.exprBadge}
                </span>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="w-full max-w-xl bg-white/95 border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2.5"
              >
                <div className="text-base font-bold text-slate-900">
                  {tr('Choose the final answer:', 'अंतिम सही उत्तर चुनें:', 'અંતિમ સાચો જવાબ પસંદ કરો:')}
                </div>
                <div className="grid grid-cols-4 gap-2.5 tabular-nums">
                  {calcMcqOptions.map((opt) => {
                    const sel = curMcqChoice === opt;
                    const cls = !sel
                      ? 'bg-white border-slate-300 text-slate-900 hover:border-blue-500 hover:bg-blue-50/50'
                      : !calcChecked
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : opt === curCalc.ans
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-rose-500 border-rose-500 text-white';
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setCheckedMap((p) => ({ ...p, [curCalc.id]: false }));
                          setCalcMcqPick((p) => ({ ...p, [curCalc.id]: opt }));
                        }}
                        className={`h-12 px-3 rounded-xl border-2 text-lg font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors ${cls}`}
                      >
                        <span>{opt.toLocaleString()}</span>
                        {calcChecked && sel && (opt === curCalc.ans ? <Check size={16} /> : <X size={16} />)}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {storyTab === 'q3'
              ? tr(
                  'Q3. Ambrish saved ₹92,375. He buys a cow (₹26,000), goat (₹17,000), and milking machine (₹19,873). Does he have enough money, and how much is left?',
                  'प्र.3 अंबरीश ने ₹92,375 बचाए। गाय (₹26,000), बकरी (₹17,000) और मशीन (₹19,873) खरीदी। क्या पैसे पर्याप्त हैं और कितने बचे?',
                  'પ્ર.3 અમરીશે ₹92,375 બચાવ્યા. ગાય ₹26,000, બકરી ₹17,000 અને મશીન ₹19,873 માં લીધું. કેટલા પૈસા બચ્યા?'
                )
              : tr(
                  'Q4. A factory makes 54,000 nuts and bolts per day. An order for 85,300 nuts and bolts was placed. How many more are needed?',
                  'प्र.4 फ़ैक्ट्री एक दिन में 54,000 नट-बोल्ट बनाती है। ऑर्डर 85,300 का है। कितने और बनाने होंगे?',
                  'પ્ર.4 ફેક્ટરી રોજ 54,000 નટ-બોલ્ટ બનાવે છે. ઓર્ડર 85,300 નો છે. કેટલા વધુ જોઈએ?'
                )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <div className="flex-1 max-w-xl flex flex-col items-start gap-4">
              {storyTab === 'q3' ? (
                <div className="w-full space-y-2.5">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <span className="text-lg font-semibold text-slate-800">{tr('1. Total Spent (₹):', '1. कुल खर्च (₹):', '1. કુલ ખર્ચ (₹):')}</span>
                    {renderMultiBox('q3-cost', q3CostOk, q3Checked)}
                  </div>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <span className="text-lg font-semibold text-slate-800">{tr('2. Enough money?', '2. क्या पैसे पर्याप्त हैं?', '2. શું પૈસા પૂરતા છે?')}</span>
                    <div className="flex gap-2">
                      {(['yes', 'no'] as const).map((ans) => (
                        <button
                          key={ans}
                          type="button"
                          onClick={() => {
                            setCheckedMap((p) => ({ ...p, q3: false }));
                            setAmbrishEnough(ans);
                          }}
                          className={`px-5 py-1.5 rounded-full border-2 text-base font-bold cursor-pointer ${
                            ambrishEnough !== ans
                              ? 'bg-white border-slate-300 text-slate-700'
                              : !q3Checked
                                ? 'bg-blue-600 border-blue-600 text-white'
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
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-lg font-semibold text-slate-800">{tr('3. Money Left (₹92,375 − Cost):', '3. बचे पैसे (₹92,375 − खर्च):', '3. બચેલા પૈસા:')}</span>
                    {renderMultiBox('q3-left', q3LeftOk, q3Checked)}
                  </div>
                </div>
              ) : (
                <div className="w-full space-y-4">
                  <div className="w-full h-5 rounded-full bg-slate-200 overflow-hidden">
                    <div style={{ width: '63%' }} className="h-full bg-sky-500" />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-2xl font-bold text-blue-900 tabular-nums">85,300 − 54,000 =</span>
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
                    className="w-10 h-10 rounded-xl bg-white border border-blue-200 hover:border-blue-500 hover:bg-blue-50 text-lg font-bold text-blue-900 cursor-grab active:cursor-grabbing tabular-nums"
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <CartoonCalculator />
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              'Q5. Virat scored 27,599 runs in international cricket, which is 6,758 runs less than Sachin. How many runs did Sachin score?',
              'प्र.5 विराट ने 27,599 रन बनाए, जो सचिन से 6,758 रन कम हैं। सचिन ने कितने रन बनाए?',
              'પ્ર.5 વિરાટે 27,599 રન કર્યા, જે સચિન કરતાં 6,758 રન ઓછા છે. સચિને કેટલા રન કર્યા?'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            <div className="flex-1 max-w-xl flex flex-col items-start gap-4">
              <div className="w-full space-y-2.5">
                <div className="flex items-center gap-2 text-base font-bold">
                  <span className="w-20 text-sky-900">Virat:</span>
                  <div style={{ width: '68%' }} className="h-9 rounded-xl bg-sky-500 text-white px-3 flex items-center justify-end tabular-nums">
                    27,599
                  </div>
                </div>
                <div className="flex items-center gap-2 text-base font-bold">
                  <span className="w-20 text-emerald-900">Sachin:</span>
                  <div style={{ width: '68%' }} className="h-9 rounded-l-xl bg-sky-500 text-white px-3 flex items-center justify-end tabular-nums">
                    27,599
                  </div>
                  <div style={{ width: '22%' }} className="h-9 rounded-r-xl bg-amber-400 text-amber-950 px-2 flex items-center justify-center tabular-nums">
                    + 6,758
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-blue-900">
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
                    className="w-10 h-10 rounded-xl bg-white border border-blue-200 hover:border-blue-500 hover:bg-blue-50 text-lg font-bold text-blue-900 cursor-grab active:cursor-grabbing tabular-nums"
                  >
                    {d}
                  </button>
                ))}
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
