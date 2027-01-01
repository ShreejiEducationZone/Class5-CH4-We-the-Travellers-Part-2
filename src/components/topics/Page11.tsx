import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  FlipHorizontal2,
  RotateCcw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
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

const isPal = (n: number) => {
  const s = String(n);
  return s === s.split('').reverse().join('');
};

interface PalRangeTask {
  id: string;
  title: string;
  hint: string;
  candidates: number[];
  fullList: number[];
}

const PAL_RANGES: PalRangeTask[] = [
  {
    id: 'r1',
    title: '100 – 200',
    hint: 'Starts with 1 and ends with 1',
    candidates: [101, 120, 141, 181, 112, 191],
    fullList: [101, 111, 121, 131, 141, 151, 161, 171, 181, 191],
  },
  {
    id: 'r2',
    title: '900 – 1,200',
    hint: '9 _ 9  or  1 _ _ 1',
    candidates: [909, 990, 969, 1001, 1111, 1221],
    fullList: [909, 919, 929, 939, 949, 959, 969, 979, 989, 999, 1001, 1111],
  },
  {
    id: 'r3',
    title: '25,000 – 27,000',
    hint: 'Starts 25 → ends 52  |  Starts 26 → ends 62',
    candidates: [25052, 25025, 25752, 26362, 26266, 26962],
    fullList: [
      25052, 25152, 25252, 25352, 25452, 25552, 25652, 25752, 25852, 25952,
      26062, 26162, 26262, 26362, 26462, 26562, 26662, 26762, 26862, 26962,
    ],
  },
];

type OrderDir = 'inc' | 'dec';

interface GridPuzzle {
  id: string;
  label: string;
  rows: [OrderDir, OrderDir, OrderDir];
  cols: [OrderDir, OrderDir, OrderDir];
  sampleSolution: number[];
}

const GRID_PUZZLES: GridPuzzle[] = [
  { id: 'g1', label: 'Grid 1', rows: ['inc', 'inc', 'inc'], cols: ['inc', 'inc', 'inc'], sampleSolution: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
  { id: 'g2', label: 'Grid 2', rows: ['dec', 'dec', 'dec'], cols: ['dec', 'dec', 'dec'], sampleSolution: [9, 8, 7, 6, 5, 4, 3, 2, 1] },
  { id: 'g3', label: 'Grid 3', rows: ['dec', 'dec', 'dec'], cols: ['inc', 'inc', 'inc'], sampleSolution: [3, 2, 1, 6, 5, 4, 9, 8, 7] },
  { id: 'g4', label: 'Grid 4', rows: ['dec', 'dec', 'inc'], cols: ['dec', 'dec', 'inc'], sampleSolution: [9, 8, 3, 7, 6, 4, 1, 2, 5] },
  { id: 'g5', label: 'Grid 5', rows: ['inc', 'inc', 'dec'], cols: ['inc', 'dec', 'dec'], sampleSolution: [3, 7, 8, 4, 5, 6, 9, 2, 1] },
];

const checkLine = (vals: (number | null)[], dir: OrderDir): boolean => {
  if (vals.some((v) => v === null)) return false;
  const [a, b, c] = vals as [number, number, number];
  return dir === 'inc' ? a < b && b < c : a > b && b > c;
};

const TOTAL_SLIDES = 5;

export const Page11: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Slide 2 interactive teaching states (5 dots: 0..4, with 4 sequential mirror examples in step 0)
  const DEMO_SAMPLES = [
    { n: 363, good: true },
    { n: 121, good: true },
    { n: 145, good: false },
    { n: 8558, good: true },
  ];
  const [palLessonStep, setPalLessonStep] = useState(0);
  const [demoSampleIdx, setDemoSampleIdx] = useState(0);
  const demoSample = DEMO_SAMPLES[demoSampleIdx].n;
  const [midDigit100, setMidDigit100] = useState<number>(4);
  const [midDigit900, setMidDigit900] = useState<number>(5);
  const [fourDigitChoice, setFourDigitChoice] = useState<'0' | '1'>('0');
  const [fivePrefix, setFivePrefix] = useState<'25' | '26'>('25');
  const [fiveMidDigit, setFiveMidDigit] = useState<number>(3);

  // Slide 3 interactive range practice states
  const [palRangeIdx, setPalRangeIdx] = useState(0);
  const [pickedMap, setPickedMap] = useState<Record<string, number[]>>({});
  const [palCheckedMap, setPalCheckedMap] = useState<Record<string, boolean>>({});
  const [showFullListMap, setShowFullListMap] = useState<Record<string, boolean>>({});
  const [flippedPreview, setFlippedPreview] = useState<number | null>(null);

  // Slide 4 interactive inc/dec teaching states (4 steps: 0..3)
  const [orderStep, setOrderStep] = useState(0);
  const [demoLineFocus, setDemoLineFocus] = useState<{ kind: 'row' | 'col'; idx: number }>({
    kind: 'row',
    idx: 0,
  });
  const [mixedLineFocus, setMixedLineFocus] = useState<{ kind: 'row' | 'col'; idx: number }>({
    kind: 'row',
    idx: 0,
  });

  // Slide 5 interactive 3x3 grid puzzle states
  const [gridIdx, setGridIdx] = useState(0);
  const [gridCellsMap, setGridCellsMap] = useState<Record<string, (number | null)[]>>({});
  const [gridCheckedMap, setGridCheckedMap] = useState<Record<string, boolean>>({});
  const [activeCell, setActiveCell] = useState<number>(0);

  interface TileDrag {
    val: number;
    origin: 'tray' | number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    hoverCell: number | null;
  }
  const [dragTile, setDragTile] = useState<TileDrag | null>(null);
  const dragRef = useRef<TileDrag | null>(null);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

  const curPal = PAL_RANGES[palRangeIdx];
  const curPicked = pickedMap[curPal.id] ?? [];
  const isPalChecked = Boolean(palCheckedMap[curPal.id]);
  const trueInCandidates = curPal.candidates.filter(isPal);
  const curPalSolved =
    isPalChecked &&
    curPicked.length === trueInCandidates.length &&
    trueInCandidates.every((n) => curPicked.includes(n));

  const curGridPuzzle = GRID_PUZZLES[gridIdx];
  const curGridCells = gridCellsMap[curGridPuzzle.id] ?? Array(9).fill(null);
  const isGridChecked = Boolean(gridCheckedMap[curGridPuzzle.id]);

  const validateGridPuzzle = (puzzle: GridPuzzle, cells: (number | null)[]) => {
    const rowOk = [0, 1, 2].map((r) =>
      checkLine([cells[r * 3], cells[r * 3 + 1], cells[r * 3 + 2]], puzzle.rows[r])
    );
    const colOk = [0, 1, 2].map((c) =>
      checkLine([cells[c], cells[c + 3], cells[c + 6]], puzzle.cols[c])
    );
    const allFilledUnique =
      cells.every((v) => v !== null) && new Set(cells as number[]).size === 9;
    return { rowOk, colOk, allOk: allFilledUnique && rowOk.every(Boolean) && colOk.every(Boolean) };
  };

  const gridEval = validateGridPuzzle(curGridPuzzle, curGridCells);
  const curGridSolved = isGridChecked && gridEval.allOk;
  const allGridsSolved = GRID_PUZZLES.every(
    (g) => gridCheckedMap[g.id] && validateGridPuzzle(g, gridCellsMap[g.id] ?? Array(9).fill(null)).allOk
  );
  const solvedGridCount = GRID_PUZZLES.filter(
    (g) => gridCheckedMap[g.id] && validateGridPuzzle(g, gridCellsMap[g.id] ?? Array(9).fill(null)).allOk
  ).length;

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    setFlippedPreview(curPal.candidates[0]);
    setActiveCell(0);
    dragRef.current = null;
    setDragTile(null);
  }, [stage, palRangeIdx, gridIdx, curPal.candidates]);

  useEffect(() => {
    if (stage === 4 && (curGridSolved || allGridsSolved)) {
      markCompleted('page-11');
    }
  }, [stage, curGridSolved, allGridsSolved, markCompleted]);

  const setCellValue = (gridId: string, cellIdx: number, val: number | null) => {
    setGridCheckedMap((p) => ({ ...p, [gridId]: false }));
    setGridCellsMap((prev) => {
      const cur = [...(prev[gridId] ?? Array(9).fill(null))];
      if (val !== null) {
        const existingIdx = cur.indexOf(val);
        if (existingIdx !== -1 && existingIdx !== cellIdx) cur[existingIdx] = null;
      }
      cur[cellIdx] = val;
      if (val !== null) {
        const nextEmpty = cur.findIndex((x, i) => i > cellIdx && x === null);
        if (nextEmpty !== -1) setActiveCell(nextEmpty);
        else {
          const anyEmpty = cur.indexOf(null);
          if (anyEmpty !== -1) setActiveCell(anyEmpty);
        }
      } else {
        setActiveCell(cellIdx);
      }
      return { ...prev, [gridId]: cur };
    });
  };

  const handlerRef = useRef({ gridId: curGridPuzzle.id, activeCell, setCellValue });
  handlerRef.current = { gridId: curGridPuzzle.id, activeCell, setCellValue };

  const startTileDrag = (val: number, origin: 'tray' | number, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const p: TileDrag = {
      val,
      origin,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      hoverCell: null,
    };
    dragRef.current = p;
    setDragTile(p);
  };

  const isDragging = Boolean(dragTile);

  useEffect(() => {
    if (!isDragging) return;

    const detectCell = (cx: number, cy: number): number | null => {
      const pad = 6;
      for (let i = 0; i < 9; i++) {
        const r = cellRefs.current[i]?.getBoundingClientRect();
        if (r && cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad) {
          return i;
        }
      }
      return null;
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const nextP: TileDrag = {
        ...dragRef.current,
        x: e.clientX,
        y: e.clientY,
        hoverCell: detectCell(e.clientX, e.clientY),
      };
      dragRef.current = nextP;
      setDragTile(nextP);
    };

    const onUp = (e: PointerEvent) => {
      const d = dragRef.current;
      dragRef.current = null;
      setDragTile(null);
      if (!d) return;

      const { gridId, activeCell: actNow, setCellValue: putCell } = handlerRef.current;
      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      const hit = detectCell(e.clientX, e.clientY);

      if (dist < 7) {
        if (d.origin === 'tray') putCell(gridId, actNow, d.val);
        else putCell(gridId, d.origin, null);
      } else {
        if (hit !== null) {
          if (typeof d.origin === 'number' && d.origin !== hit) {
            const srcIdx = d.origin;
            setGridCheckedMap((p) => ({ ...p, [gridId]: false }));
            setGridCellsMap((prev) => {
              const cur = [...(prev[gridId] ?? Array(9).fill(null))];
              const dstVal = cur[hit];
              cur[hit] = d.val;
              cur[srcIdx] = dstVal;
              return { ...prev, [gridId]: cur };
            });
          } else {
            putCell(gridId, hit, d.val);
          }
        } else if (typeof d.origin === 'number') {
          putCell(gridId, d.origin, null);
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
      ? tr(
          `Look at the first and last digits of ${curPal.title} — if you flip the number backwards, every digit should stay in the same spot!`,
          `${curPal.title} के पहले और आखिरी अंकों को देखें — उल्टा पढ़ने पर हर अंक वही होना चाहिए!`,
          `${curPal.title} ના પહેલા અને છેલ્લા અંકો જુઓ — ઉલટાવતા દરેક અંક સરખો હોવો જોઈએ!`
        )
      : stage === 4
        ? tr(
            'Tip: Put 1 at the start of an "inc" row/column and 9 at the start of a "dec" row/column!',
            'सुझाव: "inc" की शुरुआत में 1 और "dec" की शुरुआत में 9 रखकर शुरू करें!',
            'ટિપ: "inc" ની શરૂઆતમાં 1 અને "dec" ની શરૂઆતમાં 9 મૂકો!'
          )
        : tr(
            'A mirror number reads identically from left to right and right to left — like 121, 363, or 25,352.',
            'आईने जैसी संख्या दोनों तरफ़ से एक जैसी पढ़ी जाती है — जैसे 121, 363, या 25,352।',
            'અરીસા જેવી સંખ્યા આગળ અને પાછળથી સરખી વંચાય છે — જેમ કે 121, 363, અથવા 25,352.'
          );

  const answerText =
    stage === 2
      ? `${curPal.fullList.length} palindromes (${curPal.fullList.slice(0, 4).join(', ')}…)`
      : stage === 4
        ? `Sample: ${curGridPuzzle.sampleSolution.slice(0, 3).join(' ')} / ${curGridPuzzle.sampleSolution.slice(3, 6).join(' ')} / ${curGridPuzzle.sampleSolution.slice(6, 9).join(' ')}`
        : '101..191 | 909..999, 1001, 1111';

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-11');
      nextTopic();
    }
  };

  const backSlide = () => {
    if (stage === 1) {
      if (palLessonStep === 0 && demoSampleIdx > 0) {
        setDemoSampleIdx((i) => i - 1);
        return;
      }
      if (palLessonStep > 0) {
        if (palLessonStep === 1) setDemoSampleIdx(DEMO_SAMPLES.length - 1);
        setPalLessonStep((s) => s - 1);
        return;
      }
    }
    if (stage === 2 && palRangeIdx > 0) {
      setPalRangeIdx((i) => i - 1);
      return;
    }
    if (stage === 3 && orderStep > 0) {
      setOrderStep((s) => s - 1);
      return;
    }
    if (stage === 4 && gridIdx > 0) {
      setGridIdx((i) => i - 1);
      return;
    }
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const canCheckPal = stage === 2 && curPicked.length > 0 && !isPalChecked;
  const canCheckGrid = stage === 4 && curGridCells.every((v) => v !== null) && !isGridChecked;

  const handleDockAction = () => {
    if (stage === 1) {
      if (palLessonStep === 0 && demoSampleIdx < DEMO_SAMPLES.length - 1) {
        setDemoSampleIdx((i) => i + 1);
        return;
      }
      if (palLessonStep < 4) {
        setPalLessonStep((s) => s + 1);
        return;
      }
    }
    if (stage === 2) {
      if (canCheckPal) {
        setPalCheckedMap((p) => ({ ...p, [curPal.id]: true }));
        return;
      }
      if (palRangeIdx < PAL_RANGES.length - 1) {
        setPalRangeIdx((i) => i + 1);
        return;
      }
    }
    if (stage === 3 && orderStep < 3) {
      setOrderStep((s) => s + 1);
      return;
    }
    if (stage === 4) {
      if (canCheckGrid) {
        setGridCheckedMap((p) => ({ ...p, [curGridPuzzle.id]: true }));
        return;
      }
      if (gridIdx < GRID_PUZZLES.length - 1) {
        setGridIdx((i) => i + 1);
        return;
      }
    }
    nextSlide();
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 0) {
      setPalLessonStep(0);
      setDemoSampleIdx(0);
      setOrderStep(0);
      setPalRangeIdx(0);
      setPickedMap({});
      setPalCheckedMap({});
      setShowFullListMap({});
      setFlippedPreview(null);
      setGridIdx(0);
      setGridCellsMap({});
      setGridCheckedMap({});
      setVisitedSlides([1]);
    } else if (stage === 1) {
      setPalLessonStep(0);
      setDemoSampleIdx(0);
      setMidDigit100(4);
      setMidDigit900(5);
      setFourDigitChoice('0');
      setFivePrefix('25');
      setFiveMidDigit(3);
    } else if (stage === 2) {
      setPalCheckedMap((p) => ({ ...p, [curPal.id]: false }));
      setPickedMap((p) => ({ ...p, [curPal.id]: [] }));
      setShowFullListMap((p) => ({ ...p, [curPal.id]: false }));
      setFlippedPreview(curPal.candidates[0]);
    } else if (stage === 3) {
      setOrderStep(0);
      setDemoLineFocus({ kind: 'row', idx: 0 });
      setMixedLineFocus({ kind: 'row', idx: 0 });
    } else {
      setGridCheckedMap((p) => ({ ...p, [curGridPuzzle.id]: false }));
      setGridCellsMap((p) => ({ ...p, [curGridPuzzle.id]: Array(9).fill(null) }));
      setActiveCell(0);
    }
  };

  const partLabel =
    stage === 0
      ? tr('Introduction', 'परिचय', 'પરિચય')
      : stage === 1
        ? 'Q1 · Learn Trick'
        : stage === 2
          ? `Q1 · Practice (${palRangeIdx + 1}/3)`
          : stage === 3
            ? 'Q2 · inc / dec Rules'
            : `Q2 · ${curGridPuzzle.label}`;

  const dockActionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : (stage === 1 && (palLessonStep < 4 || demoSampleIdx < DEMO_SAMPLES.length - 1)) ||
          (stage === 3 && orderStep < 3)
        ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
        : canCheckPal || canCheckGrid
          ? tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')
          : stage === 2 && palRangeIdx < PAL_RANGES.length - 1
            ? tr('Next Range', 'अगला समूह', 'આગળનું જૂથ')
            : stage === 4 && gridIdx < GRID_PUZZLES.length - 1
              ? tr('Next Grid', 'अगली पहेली', 'આગળની ગ્રીડ')
              : stage === TOTAL_SLIDES - 1
                ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
                : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const dockStatus: 'ready' | 'success' | 'info' | 'warning' =
    (stage === 1 && palLessonStep === 4) ||
    (stage === 2 && curPalSolved) ||
    (stage === 3 && orderStep === 3) ||
    (stage === 4 && curGridSolved)
      ? 'success'
      : (stage === 2 && isPalChecked && !curPalSolved) || (stage === 4 && isGridChecked && !curGridSolved)
        ? 'warning'
        : 'info';

  const dockFeedback =
    stage === 0
      ? tr('Explore mirror palindrome numbers and 3×3 increasing/decreasing grids.', 'आईने जैसी पैलिंड्रोम संख्याएँ और 3×3 पहेलियाँ हल करें।', 'અરીસા જેવી પેલિન્ડ્રોમ સંખ્યા અને 3×3 ગ્રીડ ઉકેલો.')
      : stage === 1
        ? palLessonStep === 0
          ? demoSampleIdx < DEMO_SAMPLES.length - 1
            ? tr(`Checking ${demoSample} (${demoSampleIdx + 1}/4) — click Next Step to see the next example!`, `अभी ${demoSample} (${demoSampleIdx + 1}/4) देख रहे हैं — अगला उदाहरण देखने Next Step दबाएँ!`, `અત્યારે ${demoSample} (${demoSampleIdx + 1}/4) જુઓ — આગળ વધવા Next Step દબાવો!`)
            : tr('All 4 examples checked! Click Next Step to learn the 100 – 200 trick.', 'चारों उदाहरण हो गए! अब 100 – 200 का नियम सीखने Next Step दबाएँ।', 'ચારેય ઉદાહરણ પૂરા! હવે 100 – 200 ની રીત જોવા Next Step દબાવો.')
          : palLessonStep === 1
            ? tr('100 – 200: Both ends are 1 (1 _ 1). Try changing the middle digit (0–9)!', '100 – 200: दोनों सिरों पर 1 (1 _ 1) रखें और बीच का अंक बदलें!', '100 – 200: બંને છેડે 1 (1 _ 1) રાખી વચ્ચેનો અંક બદલો!')
            : palLessonStep === 2
              ? tr('900 – 999: Put 9 at both ends (9 _ 9) to make 909 to 999.', '900 – 999: दोनों सिरों पर 9 (9 _ 9) रखकर 909 से 999 बनाएँ।', '900 – 999: બંને છેડે 9 (9 _ 9) મૂકી 909 થી 999 બનાવો.')
              : palLessonStep === 3
                ? tr('1,000 – 1,200: After 1,000 both middle digits must also match — only 1001 and 1111!', '1,000 – 1,200: यहाँ बीच के दोनों अंक भी समान चाहिए — सिर्फ़ 1001 और 1111!', '1,000 – 1,200: વચ્ચેના બંને અંક સરખા જોઈએ — ફક્ત 1001 અને 1111!')
                : tr('25,000 – 27,000: Flip the first 2 digits at the back (25 → 52, 26 → 62)!', '25,000 – 27,000: पहले 2 अंकों को उलटकर पीछे लिखें (25 → 52, 26 → 62)!', '25,000 – 27,000: પહેલા 2 અંક ઉલટાવી પાછળ મૂકો (25 → 52, 26 → 62)!')
        : stage === 2
          ? curPalSolved
            ? tr(`Awesome! You found all mirror palindromes in ${curPal.title}.`, `बहुत बढ़िया! आपने ${curPal.title} के सभी सही पैलिंड्रोम पहचान लिए।`, `ખૂબ સરસ! તમે ${curPal.title} ના બધા સાચા પેલિન્ડ્રોમ શોધી લીધા.`)
            : isPalChecked
              ? tr('Red means NOT a palindrome, yellow means you missed one! Look at the Mirror Check below and try again.', 'लाल यानी गलत और पीला यानी छूट गया! नीचे Mirror Check देखकर फिर चुनें।', 'લાલ એટલે ખોટું અને પીળું એટલે બાકી રહ્યું! નીચે Mirror Check જોઈ ફરી પ્રયાસ કરો.')
              : tr('Step 1: Tap numbers to test them in Mirror Check below. Step 2: Keep only the palindromes selected, then press Check Answer.', 'चरण 1: किसी संख्या पर टैप करके नीचे Mirror Check देखें। चरण 2: सही पैलिंड्रोम चुनकर Check Answer दबाएँ।', 'પગલું 1: નીચે Mirror Check જોવા સંખ્યા દબાવો. પગલું 2: સાચી સંખ્યા પસંદ કરી Check Answer દબાવો.')
          : stage === 3
            ? orderStep === 0
              ? tr('inc climbs UP from small to big (2 < 5 < 8).', 'inc छोटे से बड़े की ओर बढ़ता है (2 < 5 < 8)।', 'inc નાના થી મોટા તરફ જાય છે (2 < 5 < 8).')
              : orderStep === 1
                ? tr('dec steps DOWN from big to small (9 > 6 > 1).', 'dec बड़े से छोटे की ओर घटता है (9 > 6 > 1)।', 'dec મોટા થી નાના તરફ જાય છે (9 > 6 > 1).')
                : orderStep === 2
                  ? tr('Tap any Row or Column button to check all 3 numbers follow inc (<)!', 'किसी भी पंक्ति या कॉलम को दबाकर जाँचें कि तीनों संख्याएँ बढ़ रही हैं!', 'કોઈ પણ હાર કે સ્તંભ દબાવી તપાસો!')
                  : tr('Rows go DOWN (dec) while Columns go UP (inc) — tap any arrow to inspect!', 'पंक्तियाँ घट रही हैं (dec) और कॉलम बढ़ रहे हैं (inc) — तीर दबाकर देखें!', 'હાર ઘટે છે (dec) અને સ્તંભ વધે છે (inc) — તીર દબાવી જુઓ!')
            : curGridSolved
              ? tr(`Every row and column in ${curGridPuzzle.label} follows the rule!`, `${curGridPuzzle.label} की सभी पंक्तियाँ और कॉलम सही हैं!`, `${curGridPuzzle.label} ની બધી હાર અને સ્તંભ સાચા છે!`)
              : tr('Tap a box on the board, then tap or drag digits 1–9 into place.', 'बोर्ड के किसी खाने को दबाएँ और 1 से 9 तक अंक रखें।', 'બોર્ડના ખાનાને દબાવો અને 1 થી 9 અંક મૂકો.');

  // Helper data for Slide 2 Step 0
  const demoStr = String(demoSample);
  const demoRev = demoStr.split('').reverse().join('');
  const demoIsPal = demoStr === demoRev;

  // Helper data for Slide 2 Step 4
  const fiveBack = fivePrefix === '25' ? '52' : '62';
  const fiveFull = `${fivePrefix}${fiveMidDigit}${fiveBack}`;

  // Helper data for Slide 3 live mirror strip
  const previewNum = flippedPreview ?? curPal.candidates[0];
  const previewStr = String(previewNum);
  const previewRev = previewStr.split('').reverse().join('');
  const previewIsPal = previewStr === previewRev;

  // Helper data for Slide 4 Step 2 (All-inc) and Step 3 (Mixed dec rows, inc cols)
  const demoSampleGrid = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const demoFocusDigits =
    demoLineFocus.kind === 'row'
      ? [
          demoSampleGrid[demoLineFocus.idx * 3],
          demoSampleGrid[demoLineFocus.idx * 3 + 1],
          demoSampleGrid[demoLineFocus.idx * 3 + 2],
        ]
      : [
          demoSampleGrid[demoLineFocus.idx],
          demoSampleGrid[demoLineFocus.idx + 3],
          demoSampleGrid[demoLineFocus.idx + 6],
        ];

  const mixedSampleGrid = [3, 2, 1, 6, 5, 4, 9, 8, 7];
  const mixedFocusDigits =
    mixedLineFocus.kind === 'row'
      ? [
          mixedSampleGrid[mixedLineFocus.idx * 3],
          mixedSampleGrid[mixedLineFocus.idx * 3 + 1],
          mixedSampleGrid[mixedLineFocus.idx * 3 + 2],
        ]
      : [
          mixedSampleGrid[mixedLineFocus.idx],
          mixedSampleGrid[mixedLineFocus.idx + 3],
          mixedSampleGrid[mixedLineFocus.idx + 6],
        ];

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={tr('Let Us Think and Solve', 'आओ सोचें और हल करें', 'ચાલો વિચારીએ અને ઉકેલીએ')}
        partLabel={partLabel}
        subtitle={tr('Book p. 53', 'पृष्ठ 53', 'પાનું 53')}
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

      {/* SLIDE 1: INTRO */}
      {stage === 0 && (
        <OpenIntroCanvas
          mood="wave"
          headline={tr('Mirror Palindromes & 3×3 Grids!', 'आईने जैसी संख्याएँ और 3×3 पहेली!', 'અરીસા જેવી સંખ્યા અને 3×3 ગ્રીડ!')}
          body={tr(
            'Discover palindrome numbers that read the same forwards and backwards, then arrange digits 1 to 9 into clever 3×3 increasing and decreasing grids!',
            'ऐसी पैलिंड्रोम संख्याएँ खोजें जो दोनों तरफ़ से एक जैसी दिखती हैं, और 1 से 9 तक के अंकों से 3×3 पहेलियाँ हल करें!',
            'બંને બાજુથી સરખી વંચાતી પેલિન્ડ્રોમ સંખ્યા શોધો, અને 1 થી 9 અંકોથી 3×3 ગ્રીડ ઉકેલો!'
          )}
        />
      )}

      {/* SLIDE 2: CLEAN SINGLE-FOCUS STEP-BY-STEP PALINDROME LESSON (5 DOTS, WALKING THROUGH ALL 4 EXAMPLES) */}
      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 py-1">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {palLessonStep === 0
                ? tr(
                    'What is a Palindrome? A mirror number reads the exact same forward (→) and backward (←)!',
                    'पैलिंड्रोम क्या है? आईने जैसी संख्या आगे (→) और पीछे (←) दोनों तरफ़ से बिल्कुल एक जैसी पढ़ी जाती है!',
                    'પેલિન્ડ્રોમ શું છે? અરીસા જેવી સંખ્યા આગળ (→) અને પાછળ (←) બંને બાજુથી સરખી વંચાય છે!'
                  )
                : palLessonStep === 1
                  ? tr(
                      'Trick 1 (100 – 200): Keep 1 at both ends (1 _ 1) and change only the middle digit!',
                      'तरीका 1 (100 – 200): दोनों सिरों पर 1 रखें (1 _ 1) और बस बीच का अंक बदलें!',
                      'રીત 1 (100 – 200): બંને છેડે 1 રાખો (1 _ 1) અને વચ્ચેનો અંક બદલો!'
                    )
                  : palLessonStep === 2
                    ? tr(
                        'Trick 2 (900 – 999): Keep 9 at both ends (9 _ 9) and change the middle digit!',
                        'तरीका 2 (900 – 999): दोनों सिरों पर 9 रखें (9 _ 9) और बीच का अंक बदलें!',
                        'રીત 2 (900 – 999): બંને છેડે 9 રાખો (9 _ 9) અને વચ્ચેનો અંક બદલો!'
                      )
                    : palLessonStep === 3
                      ? tr(
                          'Trick 3 (1,000 – 1,200): For 4-digit numbers (1 _ _ 1), both middle digits must match too!',
                          'तरीका 3 (1,000 – 1,200): 4-अंकों की संख्या (1 _ _ 1) में बीच के दोनों अंक भी समान होने चाहिए!',
                          'રીત 3 (1,000 – 1,200): 4-અંકની સંખ્યા (1 _ _ 1) માં વચ્ચેના બંને અંક સરખા હોવા જોઈએ!'
                        )
                      : tr(
                          'Trick 4 (25,000 – 27,000): Flip the first 2 digits at the back! (25 → 52, 26 → 62)',
                          'तरीका 4 (25,000 – 27,000): पहले 2 अंकों को उल्टा करके पीछे लिख दें! (25 → 52, 26 → 62)',
                          'રીત 4 (25,000 – 27,000): પહેલા 2 અંકો ઉલટાવીને પાછળ મૂકો! (25 → 52, 26 → 62)'
                        )}
            </QuestionHeader>
            <span className="text-sm font-semibold text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
              {palLessonStep === 0
                ? tr(`Step 1 of 5 · Example ${demoSampleIdx + 1}/4`, `चरण 1 / 5 · उदाहरण ${demoSampleIdx + 1}/4`, `પગલું 1 / 5 · ઉદાહરણ ${demoSampleIdx + 1}/4`)
                : tr(`Step ${palLessonStep + 1} of 5`, `चरण ${palLessonStep + 1} / 5`, `પગલું ${palLessonStep + 1} / 5`)}
            </span>
          </div>

          <StepDots total={5} current={palLessonStep} onSelect={setPalLessonStep} />

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-4">
            {/* Step 0: Sequential Walk Through 363 -> 121 -> 145 -> 8558 */}
            {palLessonStep === 0 && (
              <>
                <div className="flex items-center justify-center gap-2.5 flex-wrap">
                  {DEMO_SAMPLES.map((item, idx) => {
                    const active = demoSampleIdx === idx;
                    const visited = idx < demoSampleIdx;
                    return (
                      <button
                        key={item.n}
                        type="button"
                        onClick={() => setDemoSampleIdx(idx)}
                        className={`px-5 py-2 rounded-full border-2 text-xl font-bold tabular-nums cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                          active
                            ? item.good
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-rose-600 border-rose-600 text-white'
                            : visited
                              ? 'bg-slate-100 border-slate-300 text-slate-700 hover:border-blue-400'
                              : 'bg-white border-slate-200 hover:border-blue-400 text-slate-800'
                        }`}
                      >
                        <span className="text-xs opacity-80">{idx + 1}.</span>
                        {item.n}
                      </button>
                    );
                  })}
                </div>

                <div className="bg-white/95 border border-slate-200 rounded-3xl px-8 py-5 shadow-xs flex flex-col items-center gap-2.5">
                  <div className="flex items-center gap-4">
                    <span className="w-32 text-right text-base font-semibold text-slate-600">
                      {tr('Forward →', 'सीधा पढ़ें →', 'સીધું વાંચો →')}
                    </span>
                    <div className="flex items-center gap-3">
                      {demoStr.split('').map((ch, i) => {
                        const match = ch === demoRev[i];
                        return (
                          <motion.span
                            key={`f-${demoSample}-${i}`}
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: i * 0.05 }}
                            className={`w-16 h-16 rounded-2xl border-2 text-4xl font-bold flex items-center justify-center tabular-nums ${
                              match
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                                : 'bg-rose-50 border-rose-400 text-rose-700'
                            }`}
                          >
                            {ch}
                          </motion.span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="w-32" />
                    <div className="flex items-center gap-3">
                      {demoStr.split('').map((ch, i) => {
                        const match = ch === demoRev[i];
                        return (
                          <span
                            key={i}
                            className={`w-16 text-center text-lg font-bold ${
                              match ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {match ? '=' : '≠'}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="w-32 text-right text-base font-semibold text-slate-600">
                      {tr('Backward ←', 'उल्टा पढ़ें ←', 'ઉલટું વાંચો ←')}
                    </span>
                    <div className="flex items-center gap-3">
                      {demoRev.split('').map((ch, i) => {
                        const match = ch === demoStr[i];
                        return (
                          <motion.span
                            key={`b-${demoSample}-${i}`}
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: i * 0.05 }}
                            className={`w-16 h-16 rounded-2xl border-2 text-4xl font-bold flex items-center justify-center tabular-nums ${
                              match
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                                : 'bg-rose-50 border-rose-400 text-rose-700'
                            }`}
                          >
                            {ch}
                          </motion.span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div
                  className={`w-full max-w-2xl rounded-2xl px-5 py-3.5 shadow-xs flex items-center justify-between gap-4 border ${
                    demoIsPal
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                      : 'bg-rose-50 border-rose-400 text-rose-950'
                  }`}
                >
                  <span className="text-lg font-bold">
                    {demoIsPal
                      ? tr(`${demoStr} reads the same backward — YES, it is a Palindrome!`, `${demoStr} उल्टा पढ़ने पर भी वही है — हाँ, यह पैलिंड्रोम है!`, `${demoStr} ઉલટું વાંચતા પણ સરખું જ છે — હા, આ પેલિન્ડ્રોમ છે!`)
                      : tr(`${demoStr} flips to ${demoRev} — digits do not match, so NOT a Palindrome!`, `${demoStr} पलटकर ${demoRev} बन जाता है — इसलिए यह पैलिंड्रोम नहीं है!`, `${demoStr} ઉલટાઈને ${demoRev} બને છે — એટલે આ પેલિન્ડ્રોમ નથી!`)}
                  </span>
                  <span
                    className={`px-3.5 py-1.5 rounded-xl text-white text-base font-bold whitespace-nowrap shrink-0 tabular-nums ${
                      demoIsPal ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}
                  >
                    {demoStr} {demoIsPal ? '=' : '≠'} {demoRev}
                  </span>
                </div>
              </>
            )}

            {/* Step 1: 100 - 200 Mirror Builder */}
            {palLessonStep === 1 && (
              <>
                <div className="bg-white/95 border border-slate-200 rounded-3xl px-8 py-5 shadow-xs flex flex-col items-center gap-4">
                  <div className="flex items-center gap-4 tabular-nums">
                    <div className="flex flex-col items-center gap-1">
                      <span className="w-18 h-18 rounded-2xl bg-blue-50 border-2 border-blue-400 text-blue-800 text-4xl font-bold flex items-center justify-center">
                        1
                      </span>
                      <span className="text-xs font-semibold text-blue-700">
                        {tr('Start = 1', 'शुरू = 1', 'શરૂ = 1')}
                      </span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <motion.span
                        key={midDigit100}
                        initial={{ scale: 0.85 }}
                        animate={{ scale: 1 }}
                        className="w-18 h-18 rounded-2xl bg-amber-100 border-2 border-amber-500 text-amber-950 text-4xl font-bold flex items-center justify-center shadow-xs"
                      >
                        {midDigit100}
                      </motion.span>
                      <span className="text-xs font-semibold text-amber-800">
                        {tr('Middle (0–9)', 'बीच (0–9)', 'વચ્ચે (0–9)')}
                      </span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <span className="w-18 h-18 rounded-2xl bg-blue-50 border-2 border-blue-400 text-blue-800 text-4xl font-bold flex items-center justify-center">
                        1
                      </span>
                      <span className="text-xs font-semibold text-blue-700">
                        {tr('End = 1', 'अंत = 1', 'અંત = 1')}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setMidDigit100(d)}
                        className={`w-11 h-11 rounded-xl border-2 text-lg font-bold cursor-pointer transition-colors tabular-nums ${
                          midDigit100 === d
                            ? 'bg-amber-500 border-amber-600 text-white'
                            : 'bg-white border-slate-200 hover:border-amber-400 text-slate-800'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap justify-center gap-1.5 pt-1 border-t border-slate-100 w-full tabular-nums">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                      <span
                        key={d}
                        className={`px-2.5 py-0.5 rounded-lg text-sm font-bold ${
                          midDigit100 === d
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        1{d}1
                      </span>
                    ))}
                  </div>
                </div>

                <div className="w-full max-w-2xl bg-emerald-50 border border-emerald-400 rounded-2xl px-5 py-3 shadow-xs flex items-center justify-between gap-4">
                  <span className="text-lg font-bold text-emerald-950">
                    {tr(
                      '100–200 has 10 palindromes: keep 1 at both ends and put 0–9 in the middle!',
                      '100–200 में 10 पैलिंड्रोम होते हैं: दोनों सिरों पर 1 और बीच में 0–9!',
                      '100–200 માં 10 પેલિન્ડ્રોમ છે: બંને છેડે 1 અને વચ્ચે 0–9!'
                    )}
                  </span>
                  <span className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xl font-bold whitespace-nowrap shrink-0 tabular-nums">
                    1{midDigit100}1
                  </span>
                </div>
              </>
            )}

            {/* Step 2: 900 - 999 (Dedicated Dot) */}
            {palLessonStep === 2 && (
              <>
                <div className="bg-white/95 border border-slate-200 rounded-3xl px-8 py-5 shadow-xs flex flex-col items-center gap-4">
                  <div className="flex items-center gap-4 tabular-nums">
                    <div className="flex flex-col items-center gap-1">
                      <span className="w-18 h-18 rounded-2xl bg-violet-50 border-2 border-violet-400 text-violet-800 text-4xl font-bold flex items-center justify-center">
                        9
                      </span>
                      <span className="text-xs font-semibold text-violet-700">
                        {tr('Start = 9', 'शुरू = 9', 'શરૂ = 9')}
                      </span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <motion.span
                        key={midDigit900}
                        initial={{ scale: 0.85 }}
                        animate={{ scale: 1 }}
                        className="w-18 h-18 rounded-2xl bg-amber-100 border-2 border-amber-500 text-amber-950 text-4xl font-bold flex items-center justify-center"
                      >
                        {midDigit900}
                      </motion.span>
                      <span className="text-xs font-semibold text-amber-800">
                        {tr('Middle (0–9)', 'बीच (0–9)', 'વચ્ચે (0–9)')}
                      </span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <span className="w-18 h-18 rounded-2xl bg-violet-50 border-2 border-violet-400 text-violet-800 text-4xl font-bold flex items-center justify-center">
                        9
                      </span>
                      <span className="text-xs font-semibold text-violet-700">
                        {tr('End = 9', 'अंत = 9', 'અંત = 9')}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setMidDigit900(d)}
                        className={`w-11 h-11 rounded-xl border-2 text-lg font-bold cursor-pointer transition-colors tabular-nums ${
                          midDigit900 === d
                            ? 'bg-amber-500 border-amber-600 text-white'
                            : 'bg-white border-slate-200 hover:border-amber-400 text-slate-800'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap justify-center gap-1.5 pt-1 border-t border-slate-100 w-full tabular-nums">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                      <span
                        key={d}
                        className={`px-2.5 py-0.5 rounded-lg text-sm font-bold ${
                          midDigit900 === d
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        9{d}9
                      </span>
                    ))}
                  </div>
                </div>

                <div className="w-full max-w-2xl bg-emerald-50 border border-emerald-400 rounded-2xl px-5 py-3 shadow-xs flex items-center justify-between gap-4">
                  <span className="text-lg font-bold text-emerald-950">
                    {tr(
                      'From 900 to 999, put 9 at both ends — giving 10 palindromes (909 to 999)!',
                      '900 से 999 तक दोनों सिरों पर 9 रखें — 909 से 999 तक 10 पैलिंड्रोम!',
                      '900 થી 999 સુધી બંને છેડે 9 મૂકો — 909 થી 999 સુધી 10 પેલિન્ડ્રોમ!'
                    )}
                  </span>
                  <span className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xl font-bold whitespace-nowrap shrink-0 tabular-nums">
                    9{midDigit900}9
                  </span>
                </div>
              </>
            )}

            {/* Step 3: 1,000 - 1,200 (Dedicated Dot) */}
            {palLessonStep === 3 && (
              <>
                <div className="bg-white/95 border border-slate-200 rounded-3xl px-8 py-5 shadow-xs flex flex-col items-center gap-4">
                  <div className="flex items-center gap-3 tabular-nums">
                    <div className="flex flex-col items-center gap-1">
                      <span className="w-16 h-16 rounded-2xl bg-indigo-50 border-2 border-indigo-400 text-indigo-800 text-4xl font-bold flex items-center justify-center">
                        1
                      </span>
                      <span className="text-xs font-semibold text-indigo-700">{tr('1st', '1ला', '1લો')}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="w-16 h-16 rounded-2xl bg-amber-100 border-2 border-amber-500 text-amber-950 text-4xl font-bold flex items-center justify-center">
                        {fourDigitChoice}
                      </span>
                      <span className="text-xs font-semibold text-amber-800">{tr('Same', 'समान', 'સરખો')}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="w-16 h-16 rounded-2xl bg-amber-100 border-2 border-amber-500 text-amber-950 text-4xl font-bold flex items-center justify-center">
                        {fourDigitChoice}
                      </span>
                      <span className="text-xs font-semibold text-amber-800">{tr('Same', 'समान', 'સરખો')}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="w-16 h-16 rounded-2xl bg-indigo-50 border-2 border-indigo-400 text-indigo-800 text-4xl font-bold flex items-center justify-center">
                        1
                      </span>
                      <span className="text-xs font-semibold text-indigo-700">{tr('= 1st', '= 1ला', '= 1લો')}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap justify-center">
                    {(['0', '1'] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setFourDigitChoice(d)}
                        className={`px-5 py-2 rounded-xl border-2 text-lg font-bold cursor-pointer transition-colors tabular-nums ${
                          fourDigitChoice === d
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-slate-200 hover:border-emerald-400 text-slate-800'
                        }`}
                      >
                        1,{d}{d}1 ✓
                      </button>
                    ))}
                    <span className="px-4 py-2 rounded-xl border-2 border-dashed border-rose-300 bg-rose-50 text-rose-700 text-base font-bold tabular-nums">
                      1,221 &gt; 1,200 ✗
                    </span>
                  </div>
                </div>

                <div className="w-full max-w-2xl bg-emerald-50 border border-emerald-400 rounded-2xl px-5 py-3 shadow-xs flex items-center justify-between gap-4">
                  <span className="text-lg font-bold text-emerald-950">
                    {tr(
                      'Between 1,000 and 1,200, only 1,001 and 1,111 fit (1,221 crosses 1,200)!',
                      '1,000 से 1,200 के बीच केवल 1,001 और 1,111 आते हैं (1,221 बड़ा हो जाता है)!',
                      '1,000 થી 1,200 વચ્ચે ફક્ત 1,001 અને 1,111 આવે (1,221 વધી જાય)!'
                    )}
                  </span>
                  <span className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xl font-bold whitespace-nowrap shrink-0 tabular-nums">
                    1,{fourDigitChoice}{fourDigitChoice}1
                  </span>
                </div>
              </>
            )}

            {/* Step 4: 5-Digit Mirror Maker (25,000 - 27,000) */}
            {palLessonStep === 4 && (
              <>
                <div className="bg-white/95 border border-slate-200 rounded-3xl px-8 py-5 shadow-xs flex flex-col items-center gap-4">
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-semibold text-slate-600">
                      {tr('Start with:', 'शुरू के 2 अंक:', 'શરૂઆતના 2 અંક:')}
                    </span>
                    {(['25', '26'] as const).map((pref) => (
                      <button
                        key={pref}
                        type="button"
                        onClick={() => setFivePrefix(pref)}
                        className={`px-4 py-1.5 rounded-full border-2 text-base font-bold cursor-pointer transition-colors tabular-nums ${
                          fivePrefix === pref
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-white border-slate-200 hover:border-blue-300 text-slate-700'
                        }`}
                      >
                        {pref},000 – {pref},999
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 tabular-nums">
                    {[
                      { digit: fivePrefix[0], role: tr('1st', 'पहला', '1લો'), tone: 'bg-indigo-50 border-indigo-400 text-indigo-800' },
                      { digit: fivePrefix[1], role: tr('2nd', 'दूसरा', '2જો'), tone: 'bg-teal-50 border-teal-400 text-teal-800' },
                      { digit: String(fiveMidDigit), role: tr('Middle', 'बीच', 'વચ્ચે'), tone: 'bg-amber-100 border-amber-500 text-amber-950' },
                      { digit: fiveBack[0], role: tr('= 2nd', '= 2रा', '= 2જો'), tone: 'bg-teal-50 border-teal-400 text-teal-800' },
                      { digit: fiveBack[1], role: tr('= 1st', '= 1ला', '= 1લો'), tone: 'bg-indigo-50 border-indigo-400 text-indigo-800' },
                    ].map((box, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-1">
                        <span
                          className={`w-16 h-16 rounded-2xl border-2 text-4xl font-bold flex items-center justify-center ${box.tone}`}
                        >
                          {box.digit}
                        </span>
                        <span className="text-xs font-semibold text-slate-600">{box.role}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setFiveMidDigit(d)}
                        className={`w-10 h-10 rounded-xl border-2 text-base font-bold cursor-pointer transition-colors tabular-nums ${
                          fiveMidDigit === d
                            ? 'bg-amber-500 border-amber-600 text-white'
                            : 'bg-white border-slate-200 hover:border-amber-400 text-slate-800'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="w-full max-w-2xl bg-emerald-50 border border-emerald-400 rounded-2xl px-5 py-3 shadow-xs flex items-center justify-between gap-4">
                  <span className="text-lg font-bold text-emerald-950">
                    {tr(
                      `Front "${fivePrefix}" mirrors to Back "${fiveBack}" — reads same both ways!`,
                      `आगे "${fivePrefix}" पलटकर पीछे "${fiveBack}" बनता है — दोनों तरफ़ से समान!`,
                      `આગળ "${fivePrefix}" ઉલટાઈને પાછળ "${fiveBack}" બને છે!`
                    )}
                  </span>
                  <span className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xl font-bold whitespace-nowrap shrink-0 tabular-nums">
                    {Number(fiveFull).toLocaleString()}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* SLIDE 3: CLEAN 3-STEP PALINDROME PRACTICE CHALLENGE */}
      {stage === 2 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 py-1">
          <div className="flex items-center justify-between gap-4 shrink-0">
            <QuestionHeader>
              {tr(
                `Q1 (${palRangeIdx + 1}/3): Which numbers between ${curPal.title} are Palindromes?`,
                `प्र.1 (${palRangeIdx + 1}/3): ${curPal.title} में से कौन-सी संख्याएँ पैलिंड्रोम हैं? चुनें:`,
                `પ્ર.1 (${palRangeIdx + 1}/3): ${curPal.title} માંથી કઈ સંખ્યાઓ પેલિન્ડ્રોમ છે? પસંદ કરો:`
              )}
            </QuestionHeader>
            <div className="flex gap-2 shrink-0">
              {PAL_RANGES.map((r, idx) => {
                const checked = palCheckedMap[r.id];
                const picked = pickedMap[r.id] ?? [];
                const trues = r.candidates.filter(isPal);
                const ok = checked && picked.length === trues.length && trues.every((n) => picked.includes(n));
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setPalRangeIdx(idx)}
                    className={`px-3.5 py-1.5 rounded-full text-sm font-semibold border cursor-pointer inline-flex items-center gap-1.5 transition-colors tabular-nums ${
                      idx === palRangeIdx
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : ok
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {r.title} {ok && <Check size={14} />}
                  </button>
                );
              })}
            </div>
          </div>

          <StepDots total={PAL_RANGES.length} current={palRangeIdx} onSelect={setPalRangeIdx} />

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-4">
            <div className="text-sm font-semibold text-blue-800 bg-blue-50 border border-blue-200 px-4 py-1.5 rounded-full">
              {tr(`Trick: ${curPal.hint}`, `नियम: ${curPal.hint}`, `નિયમ: ${curPal.hint}`)}
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-2xl w-full">
              {curPal.candidates.map((num) => {
                const selected = curPicked.includes(num);
                const pal = isPal(num);
                const inspected = previewNum === num;
                let cls = 'bg-white border-slate-300 text-slate-800 hover:border-blue-400';
                if (selected && !isPalChecked) cls = 'bg-blue-600 border-blue-600 text-white shadow-xs';
                else if (isPalChecked) {
                  if (selected && pal) cls = 'bg-emerald-600 border-emerald-600 text-white';
                  else if (selected && !pal) cls = 'bg-rose-500 border-rose-500 text-white';
                  else if (!selected && pal) cls = 'bg-amber-100 border-amber-400 text-amber-900';
                }
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setFlippedPreview(num);
                      setPalCheckedMap((p) => ({ ...p, [curPal.id]: false }));
                      setPickedMap((p) => {
                        const cur = p[curPal.id] ?? [];
                        const nextArr = cur.includes(num) ? cur.filter((x) => x !== num) : [...cur, num];
                        return { ...p, [curPal.id]: nextArr };
                      });
                    }}
                    className={`py-3.5 px-4 rounded-2xl border-2 text-2xl font-bold tracking-wide tabular-nums cursor-pointer transition-colors flex items-center justify-center gap-2 ${cls} ${
                      inspected && !selected && !isPalChecked ? 'ring-2 ring-blue-200' : ''
                    }`}
                  >
                    <span>{num.toLocaleString()}</span>
                    {isPalChecked && selected && pal && <Check size={18} />}
                    {isPalChecked && selected && !pal && <X size={18} />}
                  </button>
                );
              })}
            </div>

            {/* Live Mirror Comparison Strip matching 11.2 */}
            <div className="w-full max-w-2xl bg-white/95 border border-slate-200 rounded-2xl px-5 py-3 shadow-xs flex items-center justify-between gap-4 tabular-nums">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 shrink-0">
                <FlipHorizontal2 size={16} className="text-blue-600" />
                <span>{tr('Mirror Check:', 'आईना जाँच:', 'અરીસા તપાસ:')}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {previewStr.split('').map((ch, i) => {
                  const same = ch === previewRev[i];
                  return (
                    <div key={i} className="flex flex-col items-center gap-0.5">
                      <span
                        className={`w-8 h-8 rounded-lg border text-lg font-bold flex items-center justify-center ${
                          same
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-rose-50 border-rose-300 text-rose-700'
                        }`}
                      >
                        {ch}
                      </span>
                      <span className={`text-[11px] font-bold leading-none ${same ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {same ? '=' : '≠'}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-lg border text-lg font-bold flex items-center justify-center ${
                          same
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-rose-50 border-rose-300 text-rose-700'
                        }`}
                      >
                        {previewRev[i]}
                      </span>
                    </div>
                  );
                })}
              </div>

              <span
                className={`px-3.5 py-1.5 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 ${
                  previewIsPal ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                }`}
              >
                {previewIsPal
                  ? tr('Palindrome ✓', 'पैलिंड्रोम ✓', 'પેલિન્ડ્રોમ ✓')
                  : tr('Not Mirror ✗', 'समान नहीं ✗', 'સરખું નથી ✗')}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {curPicked.length > 0 && !curPalSolved && (
                <button
                  type="button"
                  onClick={() => setPalCheckedMap((p) => ({ ...p, [curPal.id]: true }))}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold cursor-pointer"
                >
                  <Check size={17} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                </button>
              )}
              {(curPicked.length > 0 || isPalChecked) && !curPalSolved && (
                <button
                  type="button"
                  onClick={() => {
                    setPalCheckedMap((p) => ({ ...p, [curPal.id]: false }));
                    setPickedMap((p) => ({ ...p, [curPal.id]: [] }));
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-slate-300 text-slate-700 text-base font-semibold cursor-pointer"
                >
                  <RotateCcw size={15} /> {tr('Clear', 'साफ़ करें', 'સાફ કરો')}
                </button>
              )}
              {curPalSolved && (
                <button
                  type="button"
                  onClick={() => setShowFullListMap((p) => ({ ...p, [curPal.id]: !p[curPal.id] }))}
                  className="px-4 py-2 rounded-full bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-900 text-sm font-semibold cursor-pointer"
                >
                  {showFullListMap[curPal.id]
                    ? tr('Hide Full List', 'सूची छिपाएँ', 'યાદી છુપાવો')
                    : tr(`See All ${curPal.fullList.length} in ${curPal.title}`, `${curPal.title} की सभी ${curPal.fullList.length} संख्याएँ देखें`, `${curPal.title} ની બધી ${curPal.fullList.length} સંખ્યા જુઓ`)}
                </button>
              )}
            </div>

            {curPalSolved && showFullListMap[curPal.id] && (
              <div className="flex flex-wrap justify-center gap-1.5 max-w-2xl bg-white/90 border border-emerald-200 rounded-2xl p-3">
                {curPal.fullList.map((n) => (
                  <span key={n} className="px-2.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold text-sm tabular-nums">
                    {n.toLocaleString()}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SLIDE 4: CLEAN SINGLE-FOCUS STEP-BY-STEP INC / DEC & 3×3 GRID LESSON (4 STEPS) */}
      {stage === 3 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 py-1">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {orderStep === 0
                ? tr(
                    'Rule 1 — What does "inc" (Increasing) mean? Climb UP from small to big!',
                    'नियम 1 — "inc" (बढ़ता क्रम) क्या है? छोटे से बड़े की ओर ऊपर चढ़ें!',
                    'નિયમ 1 — "inc" (ચડતો ક્રમ) એટલે શું? નાના થી મોટા તરફ ઉપર ચડો!'
                  )
                : orderStep === 1
                  ? tr(
                      'Rule 2 — What does "dec" (Decreasing) mean? Step DOWN from big to small!',
                      'नियम 2 — "dec" (घटता क्रम) क्या है? बड़े से छोटे की ओर नीचे उतरें!',
                      'નિયમ 2 — "dec" (ઊતરતો ક્રમ) એટલે શું? મોટા થી નાના તરફ નીચે ઊતરો!'
                    )
                  : orderStep === 2
                    ? tr(
                        'Rule 3 — 3×3 Grid: Every Row AND Column follows its arrow (use 1–9 only once)!',
                        'नियम 3 — 3×3 ग्रिड: हर पंक्ति और कॉलम अपने तीर का पालन करे (1–9 सिर्फ़ एक बार)!',
                        'નિયમ 3 — 3×3 ગ્રીડ: દરેક હાર અને સ્તંભ નિયમ પાળે (1–9 ફક્ત એક વાર)!'
                      )
                    : tr(
                        'Rule 4 — Mixed Grid Trick: Rows go DOWN (dec) while Columns go UP (inc)!',
                        'नियम 4 — मिश्रित ग्रिड: पंक्तियाँ नीचे (dec) और कॉलम ऊपर (inc) कैसे चलते हैं!',
                        'નિયમ 4 — મિશ્ર ગ્રીડ: હાર નીચે (dec) અને સ્તંભ ઉપર (inc) કેવી રીતે ચાલે છે!'
                      )}
            </QuestionHeader>
            <span className="text-sm font-semibold text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
              {tr(`Step ${orderStep + 1} of 4`, `चरण ${orderStep + 1} / 4`, `પગલું ${orderStep + 1} / 4`)}
            </span>
          </div>

          <StepDots total={4} current={orderStep} onSelect={setOrderStep} />

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-4">
            {/* Step 0: Only INC */}
            {orderStep === 0 && (
              <>
                <div className="bg-white/95 border border-emerald-200 rounded-3xl px-10 py-6 shadow-xs flex flex-col items-center gap-4 tabular-nums">
                  <div className="flex items-center gap-2.5 text-2xl font-bold text-emerald-900">
                    <span className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
                      <TrendingUp size={20} />
                    </span>
                    inc (Increasing)
                  </div>

                  <div className="flex items-end justify-center gap-5 h-44 px-6 py-4 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                    {[
                      { v: 2, h: 48, lbl: tr('Small', 'छोटा', 'નાનું') },
                      { v: 5, h: 86, lbl: tr('Medium', 'बीच', 'મધ્યમ') },
                      { v: 8, h: 128, lbl: tr('Big', 'बड़ा', 'મોટું') },
                    ].map((bar, i) => (
                      <React.Fragment key={bar.v}>
                        <motion.div
                          initial={{ y: 12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex flex-col items-center gap-1.5"
                        >
                          <span className="text-xs font-semibold text-emerald-800">{bar.lbl}</span>
                          <div
                            style={{ height: `${bar.h}px` }}
                            className="w-20 rounded-t-2xl bg-emerald-600 text-white font-bold text-3xl flex items-center justify-center shadow-xs"
                          >
                            {bar.v}
                          </div>
                        </motion.div>
                        {i < 2 && <span className="text-3xl font-bold text-emerald-700 pb-6">&lt;</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="w-full max-w-2xl bg-emerald-50 border border-emerald-400 rounded-2xl px-5 py-3.5 shadow-xs flex items-center justify-between gap-4">
                  <span className="text-lg font-bold text-emerald-950">
                    {tr('Each next number must be BIGGER than the one before it!', 'हर अगला अंक पिछले अंक से बड़ा होना चाहिए!', 'દરેક આગળનો અંક અગાઉના અંક કરતાં મોટો હોવો જોઈએ!')}
                  </span>
                  <span className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xl font-bold whitespace-nowrap shrink-0 tabular-nums">
                    2 &lt; 5 &lt; 8
                  </span>
                </div>
              </>
            )}

            {/* Step 1: Only DEC */}
            {orderStep === 1 && (
              <>
                <div className="bg-white/95 border border-amber-200 rounded-3xl px-10 py-6 shadow-xs flex flex-col items-center gap-4 tabular-nums">
                  <div className="flex items-center gap-2.5 text-2xl font-bold text-amber-950">
                    <span className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center">
                      <TrendingDown size={20} />
                    </span>
                    dec (Decreasing)
                  </div>

                  <div className="flex items-end justify-center gap-5 h-44 px-6 py-4 rounded-2xl bg-amber-50/70 border border-amber-100">
                    {[
                      { v: 9, h: 128, lbl: tr('Big', 'बड़ा', 'મોટું') },
                      { v: 6, h: 86, lbl: tr('Medium', 'बीच', 'મધ્યમ') },
                      { v: 1, h: 48, lbl: tr('Small', 'छोटा', 'નાનું') },
                    ].map((bar, i) => (
                      <React.Fragment key={bar.v}>
                        <motion.div
                          initial={{ y: 12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex flex-col items-center gap-1.5"
                        >
                          <span className="text-xs font-semibold text-amber-900">{bar.lbl}</span>
                          <div
                            style={{ height: `${bar.h}px` }}
                            className="w-20 rounded-t-2xl bg-amber-600 text-white font-bold text-3xl flex items-center justify-center shadow-xs"
                          >
                            {bar.v}
                          </div>
                        </motion.div>
                        {i < 2 && <span className="text-3xl font-bold text-amber-700 pb-6">&gt;</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="w-full max-w-2xl bg-amber-50 border border-amber-400 rounded-2xl px-5 py-3.5 shadow-xs flex items-center justify-between gap-4">
                  <span className="text-lg font-bold text-amber-950">
                    {tr('Each next number must be SMALLER than the one before it!', 'हर अगला अंक पिछले अंक से छोटा होना चाहिए!', 'દરેક આગળનો અંક અગાઉના અંક કરતાં નાનો હોવો જોઈએ!')}
                  </span>
                  <span className="px-4 py-1.5 rounded-xl bg-amber-600 text-white text-xl font-bold whitespace-nowrap shrink-0 tabular-nums">
                    9 &gt; 6 &gt; 1
                  </span>
                </div>
              </>
            )}

            {/* Step 2: 3x3 All-Inc Grid */}
            {orderStep === 2 && (
              <>
                <div className="bg-white/95 border border-slate-200 rounded-3xl px-7 py-5 shadow-xs flex flex-col items-center gap-2 tabular-nums">
                  {[0, 1, 2].map((r) => {
                    const rowActive = demoLineFocus.kind === 'row' && demoLineFocus.idx === r;
                    return (
                      <div key={r} className="flex items-center gap-2">
                        {[0, 1, 2].map((c) => {
                          const cellVal = demoSampleGrid[r * 3 + c];
                          const colActive = demoLineFocus.kind === 'col' && demoLineFocus.idx === c;
                          const lit = rowActive || colActive;
                          return (
                            <React.Fragment key={c}>
                              <div
                                className={`w-14 h-14 rounded-2xl border-2 text-2xl font-bold flex items-center justify-center transition-colors ${
                                  lit
                                    ? 'bg-emerald-600 border-emerald-700 text-white shadow-xs'
                                    : 'bg-slate-50 border-slate-200 text-slate-800'
                                }`}
                              >
                                {cellVal}
                              </div>
                              {c < 2 && <span className="text-base font-bold text-emerald-600">&lt;</span>}
                            </React.Fragment>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setDemoLineFocus({ kind: 'row', idx: r })}
                          className={`ml-2 px-3 py-1.5 rounded-xl border text-sm font-bold cursor-pointer inline-flex items-center gap-1 transition-colors ${
                            rowActive
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                          }`}
                        >
                          inc <ArrowRight size={13} />
                        </button>
                      </div>
                    );
                  })}

                  <div className="flex items-center gap-2 pt-1 self-start">
                    {[0, 1, 2].map((c) => {
                      const colActive = demoLineFocus.kind === 'col' && demoLineFocus.idx === c;
                      return (
                        <React.Fragment key={c}>
                          <button
                            type="button"
                            onClick={() => setDemoLineFocus({ kind: 'col', idx: c })}
                            className={`w-14 py-1.5 rounded-xl border text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-0.5 transition-colors ${
                              colActive
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                            }`}
                          >
                            inc <ArrowDown size={13} />
                          </button>
                          {c < 2 && <span className="w-3" />}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                <div className="w-full max-w-2xl bg-emerald-50 border border-emerald-400 rounded-2xl px-5 py-3.5 shadow-xs flex items-center justify-between gap-4">
                  <span className="text-lg font-bold text-emerald-950">
                    {demoLineFocus.kind === 'row'
                      ? tr(`Row ${demoLineFocus.idx + 1} climbs UP (using 1–9 once)!`, `पंक्ति ${demoLineFocus.idx + 1} बढ़ रही है (1–9 सिर्फ़ एक बार)!`, `હાર ${demoLineFocus.idx + 1} વધે છે (1–9 ફક્ત એક વાર)!`)
                      : tr(`Column ${demoLineFocus.idx + 1} climbs UP from top to bottom!`, `कॉलम ${demoLineFocus.idx + 1} ऊपर से नीचे बढ़ रहा है!`, `સ્તંભ ${demoLineFocus.idx + 1} ઉપરથી નીચે વધે છે!`)}
                  </span>
                  <span className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xl font-bold whitespace-nowrap shrink-0 tabular-nums">
                    {demoFocusDigits[0]} &lt; {demoFocusDigits[1]} &lt; {demoFocusDigits[2]} ✓
                  </span>
                </div>
              </>
            )}

            {/* Step 3: Mixed Grid (Rows dec, Columns inc) */}
            {orderStep === 3 && (
              <>
                <div className="bg-white/95 border border-slate-200 rounded-3xl px-7 py-5 shadow-xs flex flex-col items-center gap-2 tabular-nums">
                  {[0, 1, 2].map((r) => {
                    const rowActive = mixedLineFocus.kind === 'row' && mixedLineFocus.idx === r;
                    return (
                      <div key={r} className="flex items-center gap-2">
                        {[0, 1, 2].map((c) => {
                          const cellVal = mixedSampleGrid[r * 3 + c];
                          const colActive = mixedLineFocus.kind === 'col' && mixedLineFocus.idx === c;
                          const lit = rowActive || colActive;
                          return (
                            <React.Fragment key={c}>
                              <div
                                className={`w-14 h-14 rounded-2xl border-2 text-2xl font-bold flex items-center justify-center transition-colors ${
                                  lit
                                    ? mixedLineFocus.kind === 'row'
                                      ? 'bg-amber-600 border-amber-700 text-white shadow-xs'
                                      : 'bg-emerald-600 border-emerald-700 text-white shadow-xs'
                                    : 'bg-slate-50 border-slate-200 text-slate-800'
                                }`}
                              >
                                {cellVal}
                              </div>
                              {c < 2 && <span className="text-base font-bold text-amber-600">&gt;</span>}
                            </React.Fragment>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setMixedLineFocus({ kind: 'row', idx: r })}
                          className={`ml-2 px-3 py-1.5 rounded-xl border text-sm font-bold cursor-pointer inline-flex items-center gap-1 transition-colors ${
                            rowActive
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
                          }`}
                        >
                          dec <ArrowRight size={13} />
                        </button>
                      </div>
                    );
                  })}

                  <div className="flex items-center gap-2 pt-1 self-start">
                    {[0, 1, 2].map((c) => {
                      const colActive = mixedLineFocus.kind === 'col' && mixedLineFocus.idx === c;
                      return (
                        <React.Fragment key={c}>
                          <button
                            type="button"
                            onClick={() => setMixedLineFocus({ kind: 'col', idx: c })}
                            className={`w-14 py-1.5 rounded-xl border text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-0.5 transition-colors ${
                              colActive
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                            }`}
                          >
                            inc <ArrowDown size={13} />
                          </button>
                          {c < 2 && <span className="w-3" />}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                <div
                  className={`w-full max-w-2xl rounded-2xl px-5 py-3.5 shadow-xs flex items-center justify-between gap-4 border ${
                    mixedLineFocus.kind === 'row'
                      ? 'bg-amber-50 border-amber-400 text-amber-950'
                      : 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  }`}
                >
                  <span className="text-lg font-bold">
                    {mixedLineFocus.kind === 'row'
                      ? tr(`Row ${mixedLineFocus.idx + 1} steps DOWN (dec): biggest on left!`, `पंक्ति ${mixedLineFocus.idx + 1} घट रही है (dec): बाईं ओर बड़ा अंक!`, `હાર ${mixedLineFocus.idx + 1} ઘટે છે (dec): ડાબી બાજુ મોટો અંક!`)
                      : tr(`Column ${mixedLineFocus.idx + 1} climbs UP (inc): smallest on top!`, `कॉलम ${mixedLineFocus.idx + 1} बढ़ रहा है (inc): ऊपर छोटा अंक!`, `સ્તંભ ${mixedLineFocus.idx + 1} વધે છે (inc): ઉપર નાનો અંક!`)}
                  </span>
                  <span
                    className={`px-4 py-1.5 rounded-xl text-white text-xl font-bold whitespace-nowrap shrink-0 tabular-nums ${
                      mixedLineFocus.kind === 'row' ? 'bg-amber-600' : 'bg-emerald-600'
                    }`}
                  >
                    {mixedFocusDigits[0]} {mixedLineFocus.kind === 'row' ? '>' : '<'} {mixedFocusDigits[1]} {mixedLineFocus.kind === 'row' ? '>' : '<'} {mixedFocusDigits[2]} ✓
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* SLIDE 5: POLISHED TACTILE 3×3 GRID PUZZLES */}
      {stage === 4 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {tr(
                'Q2: Place digits 1–9 once each so every row and column matches inc/dec:',
                'प्र.2: बिना दोहराए 1 से 9 भरें ताकि हर पंक्ति व कॉलम सही क्रम में हो:',
                'પ્ર.2: પુનરાવર્તન વગર 1–9 મૂકો જેથી દરેક હાર અને સ્તંભ નિયમ પાળે:'
              )}
            </QuestionHeader>
            <div className="flex items-center gap-1.5 shrink-0">
              {GRID_PUZZLES.map((g, idx) => {
                const cells = gridCellsMap[g.id] ?? Array(9).fill(null);
                const solved = gridCheckedMap[g.id] && validateGridPuzzle(g, cells).allOk;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGridIdx(idx)}
                    className={`px-3.5 py-1.5 rounded-full text-sm font-semibold border cursor-pointer inline-flex items-center gap-1 transition-colors ${
                      idx === gridIdx
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : solved
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {g.label} {solved && <Check size={14} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
            {/* Left Card: Framed 3x3 Puzzle Board with Live Inequality Signs */}
            <div className="bg-white/95 border border-slate-200 rounded-3xl px-6 py-4 shadow-xs flex flex-col items-center gap-3 tabular-nums">
              <div className="w-full flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>
                  <span className="text-emerald-700 font-bold">inc</span> = {tr('Small → Big', 'छोटा → बड़ा', 'નાનું → મોટું')}
                  {' · '}
                  <span className="text-amber-700 font-bold">dec</span> = {tr('Big → Small', 'बड़ा → छोटा', 'મોટું → નાનું')}
                </span>
                <span>{solvedGridCount} / {GRID_PUZZLES.length} {tr('Solved', 'हल', 'ઉકેલ્યા')}</span>
              </div>

              <div className="flex flex-col items-start gap-1">
                {[0, 1, 2].map((r) => {
                  const rowDir = curGridPuzzle.rows[r];
                  const rowStatus = gridEval.rowOk[r];
                  return (
                    <React.Fragment key={r}>
                      <div className="flex items-center gap-1.5">
                        {[0, 1, 2].map((c) => {
                          const cellIdx = r * 3 + c;
                          const val = curGridCells[cellIdx];
                          const isHover = dragTile?.hoverCell === cellIdx;
                          const isAct = activeCell === cellIdx && val === null;
                          const cellGood = gridEval.rowOk[r] && gridEval.colOk[c];

                          const cls = isHover
                            ? 'bg-blue-100 border-blue-600 ring-2 ring-blue-200'
                            : val === null
                              ? isAct
                                ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-100 text-blue-400'
                                : 'bg-slate-50 border-slate-300 text-slate-300 hover:border-blue-300'
                              : isGridChecked
                                ? cellGood
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800 cursor-grab'
                                  : 'bg-rose-50 border-rose-500 text-rose-800 cursor-grab'
                                : 'bg-sky-50 border-sky-400 text-slate-900 cursor-grab';

                          // Live horizontal pair hint between c and c+1
                          const nextVal = c < 2 ? curGridCells[r * 3 + c + 1] : null;
                          const pairFilled = val !== null && nextVal !== null;
                          const pairOk =
                            pairFilled && (rowDir === 'inc' ? val < nextVal : val > nextVal);

                          return (
                            <React.Fragment key={c}>
                              <button
                                ref={(el) => {
                                  cellRefs.current[cellIdx] = el;
                                }}
                                type="button"
                                onPointerDown={(e) => {
                                  if (val !== null) startTileDrag(val, cellIdx, e);
                                  else setActiveCell(cellIdx);
                                }}
                                style={{ touchAction: 'none' }}
                                className={`w-15 h-15 rounded-2xl border-2 text-2xl font-bold flex items-center justify-center transition-colors ${cls}`}
                              >
                                {val ?? (isAct ? '?' : '·')}
                              </button>
                              {c < 2 && (
                                <span
                                  className={`w-4 text-center text-base font-bold ${
                                    !pairFilled
                                      ? 'text-slate-300'
                                      : pairOk
                                        ? 'text-emerald-600'
                                        : 'text-rose-500'
                                  }`}
                                >
                                  {rowDir === 'inc' ? '<' : '>'}
                                </span>
                              )}
                            </React.Fragment>
                          );
                        })}

                        <span
                          className={`ml-2 min-w-[78px] px-3 py-1.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1 border ${
                            !isGridChecked
                              ? rowDir === 'inc'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-amber-50 border-amber-200 text-amber-900'
                              : rowStatus
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-rose-50 border-rose-500 text-white'
                          }`}
                        >
                          {rowDir} <ArrowRight size={13} />
                        </span>
                      </div>

                      {r < 2 && (
                        <div className="flex items-center gap-1.5">
                          {[0, 1, 2].map((c) => {
                            const colDir = curGridPuzzle.cols[c];
                            const topVal = curGridCells[r * 3 + c];
                            const botVal = curGridCells[(r + 1) * 3 + c];
                            const vFilled = topVal !== null && botVal !== null;
                            const vOk = vFilled && (colDir === 'inc' ? topVal < botVal : topVal > botVal);
                            return (
                              <React.Fragment key={`v-${r}-${c}`}>
                                <div className="w-15 h-4 flex items-center justify-center">
                                  <span
                                    className={`inline-block rotate-90 text-sm font-bold leading-none ${
                                      !vFilled
                                        ? 'text-slate-300'
                                        : vOk
                                          ? 'text-emerald-600'
                                          : 'text-rose-500'
                                    }`}
                                  >
                                    {colDir === 'inc' ? '<' : '>'}
                                  </span>
                                </div>
                                {c < 2 && <span className="w-4" />}
                              </React.Fragment>
                            );
                          })}
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}

                {/* Column Rule Badges aligned under the 3 cell columns */}
                <div className="flex items-center gap-1.5 pt-1">
                  {[0, 1, 2].map((c) => {
                    const colDir = curGridPuzzle.cols[c];
                    const colStatus = gridEval.colOk[c];
                    return (
                      <React.Fragment key={c}>
                        <div className="w-16 flex justify-center">
                          <span
                            className={`w-full py-1.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1 border ${
                              !isGridChecked
                                ? colDir === 'inc'
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                  : 'bg-amber-50 border-amber-200 text-amber-900'
                                : colStatus
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'bg-rose-500 border-rose-500 text-white'
                            }`}
                          >
                            {colDir} <ArrowDown size={13} />
                          </span>
                        </div>
                        {c < 2 && <span className="w-4" />}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Card: Tactile 1-9 Tile Tray + Controls */}
            <div className="bg-white/95 border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col items-stretch gap-4 w-[272px]">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-slate-900">
                  {tr('Number Tiles', 'अंक टाइल्स', 'અંક ટાઇલ્સ')}
                </span>
                <span className="text-sm font-semibold text-slate-500 tabular-nums">
                  {9 - curGridCells.filter((v) => v !== null).length} {tr('left', 'बाकी', 'બાકી')}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                  const used = curGridCells.includes(d);
                  if (used) {
                    return (
                      <span
                        key={d}
                        className="h-14 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-xl font-bold text-slate-300 flex items-center justify-center select-none tabular-nums"
                      >
                        {d}
                      </span>
                    );
                  }
                  return (
                    <button
                      key={d}
                      type="button"
                      onPointerDown={(e) => startTileDrag(d, 'tray', e)}
                      style={{ touchAction: 'none' }}
                      className="h-14 rounded-2xl bg-gradient-to-b from-white to-sky-50 border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50 text-2xl font-bold text-blue-900 cursor-grab active:cursor-grabbing transition-colors tabular-nums shadow-xs"
                    >
                      {d}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2">
                {curGridCells.every((v) => v !== null) && !curGridSolved && (
                  <button
                    type="button"
                    onClick={() => setGridCheckedMap((p) => ({ ...p, [curGridPuzzle.id]: true }))}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold cursor-pointer"
                  >
                    <Check size={17} /> {tr('Check Grid', 'ग्रिड जाँचें', 'ગ્રીડ ચકાસો')}
                  </button>
                )}
                {(curGridCells.some((v) => v !== null) || isGridChecked) && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-rose-50 border border-slate-300 text-slate-700 text-sm font-semibold cursor-pointer"
                  >
                    <RotateCcw size={15} /> {tr('Clear Grid', 'साफ़ करें', 'સાફ કરો')}
                  </button>
                )}
                {isGridChecked && !curGridSolved && curGridCells.every((v) => v !== null) && (
                  <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 text-center">
                    {tr('Tap any number on the board to swap and fix red arrows!', 'लाल तीर ठीक करने के लिए बोर्ड के अंक पर टैप करें!', 'લાલ તીર સુધારવા બોર્ડના અંક પર ટેપ કરો!')}
                  </div>
                )}
                {curGridSolved && (
                  <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-bold text-emerald-800 text-center inline-flex items-center justify-center gap-1.5">
                    <Check size={16} /> {tr('Grid Complete!', 'ग्रिड सही बना!', 'ગ્રીડ પૂર્ણ!')}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {dragTile && (
        <DragGhostPortal>
          <div
            style={{
              position: 'fixed',
              left: dragTile.x,
              top: dragTile.y,
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
              zIndex: 9999,
            }}
            className="w-12 h-12 rounded-xl bg-blue-600 text-white text-xl font-bold shadow-xl flex items-center justify-center tabular-nums"
          >
            {dragTile.val}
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
