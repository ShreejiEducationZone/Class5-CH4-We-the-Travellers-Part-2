import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowDown, ArrowRight, Check, FlipHorizontal2, RotateCcw, Sparkles, TrendingDown, TrendingUp, X } from 'lucide-react';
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

const isPal = (n: number) => {
  const s = String(n);
  return s === s.split('').reverse().join('');
};

interface PalRangeTask {
  id: string;
  title: string;
  frameHint: string;
  candidates: number[];
  fullList: number[];
}

const PAL_RANGES: PalRangeTask[] = [
  {
    id: 'r1',
    title: '100 – 200',
    frameHint: '1 _ 1',
    candidates: [101, 120, 141, 181, 112, 191],
    fullList: [101, 111, 121, 131, 141, 151, 161, 171, 181, 191],
  },
  {
    id: 'r2',
    title: '900 – 1,200',
    frameHint: '9 _ 9  &  1 _ _ 1',
    candidates: [909, 990, 969, 1001, 1111, 1221],
    fullList: [909, 919, 929, 939, 949, 959, 969, 979, 989, 999, 1001, 1111],
  },
  {
    id: 'r3',
    title: '25,000 – 27,000',
    frameHint: '2 5 _ 5 2  &  2 6 _ 6 2',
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
  sampleSolution: number[]; // length 9 row-major
}

const GRID_PUZZLES: GridPuzzle[] = [
  {
    id: 'g1',
    label: 'Grid 1',
    rows: ['inc', 'inc', 'inc'],
    cols: ['inc', 'inc', 'inc'],
    sampleSolution: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  },
  {
    id: 'g2',
    label: 'Grid 2',
    rows: ['dec', 'dec', 'dec'],
    cols: ['dec', 'dec', 'dec'],
    sampleSolution: [9, 8, 7, 6, 5, 4, 3, 2, 1],
  },
  {
    id: 'g3',
    label: 'Grid 3',
    rows: ['dec', 'dec', 'dec'],
    cols: ['inc', 'inc', 'inc'],
    sampleSolution: [3, 2, 1, 6, 5, 4, 9, 8, 7],
  },
  {
    id: 'g4',
    label: 'Grid 4',
    rows: ['dec', 'dec', 'inc'],
    cols: ['dec', 'dec', 'inc'],
    sampleSolution: [9, 8, 3, 7, 6, 4, 1, 2, 5],
  },
  {
    id: 'g5',
    label: 'Grid 5',
    rows: ['inc', 'inc', 'dec'],
    cols: ['inc', 'dec', 'dec'],
    sampleSolution: [3, 7, 8, 4, 5, 6, 9, 2, 1],
  },
];

const checkLine = (vals: (number | null)[], dir: OrderDir): boolean => {
  if (vals.some((v) => v === null)) return false;
  const [a, b, c] = vals as [number, number, number];
  return dir === 'inc' ? a < b && b < c : a > b && b > c;
};

// Stages (Baby-Step Palindromes & 3x3 Order Grids!):
// 0: Zezy Hook ("Let's Think and Solve: Palindromes & 3x3 Grids")
// 1: Micro-Step 1: What is a Palindrome? (Mirror Bookends + Live Flip + Mirror Frame Trick)
// 2: Interactive Palindrome Spotter & Complete List Explorer (100-200, 900-1200, 25000-27000)
// 3: Micro-Step 2: Increasing (inc) Stairs Up vs Decreasing (dec) Slide Down + Corner Anchor Tip
// 4: Interactive 3x3 Grids (All 5 NCERT Grids with Drag & Drop 1..9, Swap, Reset, Check Grid!)
const TOTAL_STEPS = 5;

export const Page11: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 1: Palindrome Mirror Lesson step (0..2)
  const [palLessonStep, setPalLessonStep] = useState(1);

  // Stage 2: Interactive Palindrome Range Spotter
  const [palRangeIdx, setPalRangeIdx] = useState(0);
  const [pickedMap, setPickedMap] = useState<Record<string, number[]>>({});
  const [palCheckedMap, setPalCheckedMap] = useState<Record<string, boolean>>({});
  const [showFullListMap, setShowFullListMap] = useState<Record<string, boolean>>({});
  const [flippedPreview, setFlippedPreview] = useState<number | null>(null);

  // Stage 3: inc vs dec lesson step (0..1)
  const [orderStep, setOrderStep] = useState(1);

  // Stage 4: 5 Interactive 3x3 Grids (cells length 9)
  const [gridIdx, setGridIdx] = useState(0);
  const [gridCellsMap, setGridCellsMap] = useState<Record<string, (number | null)[]>>({});
  const [gridCheckedMap, setGridCheckedMap] = useState<Record<string, boolean>>({});
  const [activeCell, setActiveCell] = useState<number>(0);

  // Bulletproof Ref-backed Drag & Drop for 1..9 Grid Tiles
  interface TileDrag {
    val: number;
    origin: 'tray' | number; // 'tray' or cell index 0..8
    x: number;
    y: number;
    startX: number;
    startY: number;
    hoverCell: number | null;
  }
  const [dragTile, setDragTile] = useState<TileDrag | null>(null);
  const dragRef = useRef<TileDrag | null>(null);
  const suppressTapUntilRef = useRef<number>(0);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Stage 2 derived
  const curPal = PAL_RANGES[palRangeIdx];
  const curPicked = pickedMap[curPal.id] ?? [];
  const isPalChecked = Boolean(palCheckedMap[curPal.id]);
  const trueInCandidates = curPal.candidates.filter(isPal);
  const curPalSolved =
    isPalChecked &&
    curPicked.length === trueInCandidates.length &&
    trueInCandidates.every((n) => curPicked.includes(n));

  // Stage 4 derived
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

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    setFlippedPreview(null);
    setActiveCell(0);
    dragRef.current = null;
    setDragTile(null);
  }, [stage, palRangeIdx, gridIdx]);

  useEffect(() => {
    stopTimer();
    if (stage === 0) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 1) {
      setMascot(
        palLessonStep === 2 ? 'dance' : 'curious',
        palLessonStep === 0
          ? tr('Palindromes read the EXACT same forwards and backwards — like 363!', 'पैलिंड्रोम संख्याएँ आगे और पीछे दोनों तरफ़ से एक जैसी पढ़ी जाती हैं — जैसे 363!', 'પેલિન્ડ્રોમ સંખ્યા આગળ અને પાછળ બંને બાજુથી સરખી વંચાય — જેમ કે 363!')
          : palLessonStep === 1
            ? tr('Just match the outside bookends! 1 _ 1 makes ALL palindromes from 100 to 200!', 'बस आगे-पीछे का अंक एक जैसा रखो: 1 _ 1 से 100 से 200 तक सब मिल जाते हैं!', 'બસ આગળ-પાછળનો અંક સરખો રાખો: 1 _ 1 થી 100 થી 200 બધાં મળી જશે!')
            : tr('For 5 digits like 25 _ 52: reverse 25 to get 52 at the end! Easy!', '5 अंकों में 25 को पलटकर पीछे 52 लगा दो: 25 _ 52!', '5 અંકમાં 25 ને ઉલટાવી પાછળ 52 મૂકો: 25 _ 52!')
      );
    } else if (stage === 2) {
      setMascot(
        curPalSolved ? 'dance' : 'happy',
        curPalSolved
          ? tr('Great eye! Now open the Complete List below to see every palindrome!', 'बढ़िया! नीचे पूरी सूची खोलकर सभी पैलिंड्रोम संख्याएँ देखें!', 'સરસ! નીચે પૂરી યાદી ખોલીને બધી પેલિન્ડ્રોમ સંખ્યાઓ જુઓ!')
          : tr('Tap ONLY the numbers that read the same backwards, then tap Check!', 'केवल उन्हीं संख्याओं को चुनें जो उल्टा पढ़ने पर भी वही रहें, फिर Check दबाएँ!', 'જે ઉલટી વાંચતાં પણ સરખી રહે તે સંખ્યા પસંદ કરી Check દબાવો!')
      );
    } else if (stage === 3) {
      setMascot(
        'happy',
        tr('Remember: inc = Small → Big (stairs UP!), dec = Big → Small (slide DOWN!)', 'याद रखो: inc = छोटा → बड़ा (सीढ़ी ऊपर!), dec = बड़ा → छोटा (नीचे)!', 'યાદ રાખો: inc = નાનું → મોટું, dec = મોટું → નાનું!')
      );
    } else if (stage === 4) {
      if (isGridChecked) {
        setMascot(
          curGridSolved ? 'dance' : 'thinking',
          curGridSolved
            ? tr(`Awesome! Every row and column in ${curGridPuzzle.label} follows the arrows!`, `शानदार! सभी पंक्तियाँ और कॉलम बिल्कुल सही हैं!`, `અદ્ભુત! બધી હાર અને સ્તંભ નિયમ મુજબ સાચા છે!`)
            : tr('Look at the red arrows! Swap two numbers or press Reset Grid to fix!', 'लाल तीर देखो! दो संख्याओं को आपस में बदलें या Reset दबाएँ!', 'લાલ તીર જુઓ! બે સંખ્યાની અદલાબદલી કરો અથવા Reset દબાવો!')
        );
      } else {
        setMascot(
          'curious',
          tr('Drag 1–9 into the 3×3 grid so every row & column follows its inc / dec arrow!', '1 से 9 को 3×3 खाने में रखें ताकि हर पंक्ति और कॉलम तीर का नियम माने!', '1 થી 9 ને 3×3 ખાનામાં મૂકો જેથી દરેક હાર અને સ્તંભ તીરનો નિયમ પાળે!')
        );
      }
    }
  }, [stage, palLessonStep, curPalSolved, isGridChecked, curGridSolved, curGridPuzzle.label, tr, setMascot, setMascotVisible, stopTimer]);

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
    suppressTapUntilRef.current = Date.now() + 700;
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
      suppressTapUntilRef.current = Date.now() + 500;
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
      suppressTapUntilRef.current = Date.now() + 500;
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
            // Swap cleanly between grid cells!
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
      ? tr(`Mirror Frame for ${curPal.title}: "${curPal.frameHint}" — read the digits left-to-right and right-to-left!`, `${curPal.title} का आईना ढाँचा: "${curPal.frameHint}" — दोनों तरफ़ से बराबर होना चाहिए!`, `${curPal.title} માટે અરીસાનું માળખું: "${curPal.frameHint}"!`)
      : stage === 4
        ? tr('Start by putting 1 where "inc" arrows begin and 9 where "dec" arrows begin!', 'जहाँ से "inc" शुरू हो वहाँ 1 और जहाँ से "dec" शुरू हो वहाँ 9 रखकर शुरुआत करें!', 'જ્યાં "inc" શરૂ થાય ત્યાં 1 અને "dec" શરૂ થાય ત્યાં 9 મૂકીને શરૂઆત કરો!')
        : '25 _ 52 → 25052, 25152, …, 25952!';

  const answerText =
    stage === 2
      ? `${curPal.fullList.length} palindromes (${curPal.fullList.slice(0, 4).join(', ')}…)`
      : stage === 4
        ? `Sample: ${curGridPuzzle.sampleSolution.slice(0, 3).join(' ')} / ${curGridPuzzle.sampleSolution.slice(3, 6).join(' ')} / ${curGridPuzzle.sampleSolution.slice(6, 9).join(' ')}`
        : '101..191 | 909..999, 1001, 1111';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-11');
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
      if (palLessonStep < 2) setPalLessonStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 2) {
      if (palRangeIdx < PAL_RANGES.length - 1) setPalRangeIdx((i) => i + 1);
      else next();
      return;
    }
    if (stage === 3) {
      if (orderStep < 1) setOrderStep(1);
      else next();
      return;
    }
    if (stage === 4) {
      if (gridIdx < GRID_PUZZLES.length - 1) setGridIdx((i) => i + 1);
      else next();
      return;
    }
    next();
  };

  const handleDoubleTap = () => {
    if (Date.now() < suppressTapUntilRef.current || dragRef.current) return;
    if (stage === 1 && palLessonStep > 0) {
      setPalLessonStep((s) => s - 1);
      return;
    }
    if (stage === 2 && palRangeIdx > 0) {
      setPalRangeIdx((i) => i - 1);
      return;
    }
    if (stage === 3 && orderStep > 0) {
      setOrderStep(0);
      return;
    }
    if (stage === 4 && gridIdx > 0) {
      setGridIdx((i) => i - 1);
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
          key={`p11-s${stage}`}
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
            hideHelpers={stage === 0 || stage === 1}
          />

          {/* STAGE 0: Clean Mascot Hook */}
          {stage === 0 && (
            <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 pb-10">
              <div className="shrink-0">
                <Mascot3D mood="wave" width={285} height={300} />
              </div>
              <div className="max-w-2xl text-center md:text-left space-y-4">
                <span className="inline-block px-4 py-1.5 rounded-full bg-purple-100 text-purple-900 text-sm font-extrabold">
                  {tr('Let’s Think & Solve', 'आओ सोचें और हल करें', 'ચાલો વિચારીએ અને ઉકેલીએ')}
                </span>
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {tr('Mirror Palindromes & 3×3 Grids!', 'आईने जैसी संख्याएँ और 3×3 पहेली!', 'અરીસા જેવી સંખ્યા અને 3×3 ગ્રીડ!')}
                </h1>
              </div>
            </div>
          )}

          {/* STAGE 1: Micro-Step Palindrome Mirror Lesson */}
          {stage === 1 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-7 pb-8 text-center">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-block px-4 py-1 rounded-full bg-fuchsia-100 text-fuchsia-900 text-sm font-extrabold">
                  {tr('Q1 · Mirror Numbers (Palindromes)', 'प्र.1 · आईने जैसी संख्याएँ (Palindromes)', 'પ્ર.1 · અરીસા સંખ્યાઓ (Palindromes)')}
                </span>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
                  {palLessonStep === 0
                    ? tr('Numbers that look the EXACT SAME forwards and backwards!', 'जो संख्याएँ आगे से और पीछे से बिल्कुल एक जैसी दिखती हैं!', 'જે સંખ્યાઓ આગળથી અને પાછળથી બિલકુલ સરખી દેખાય!')
                    : palLessonStep === 1
                      ? tr('Bookend Trick (100–200): Put 1 on BOTH ends → 1 _ 1!', 'आईना ट्रिक (100–200): दोनों तरफ़ 1 लगाओ → 1 _ 1!', 'અરીસા ટ્રિક (100–200): બંને છેડે 1 મૂકો → 1 _ 1!')
                      : tr('5-Digit Mirror (25,000–27,000): Reverse 25 at the end → 25 _ 52!', '5 अंकों का आईना: आगे 25 तो पीछे उल्टा 52 → 25 _ 52!', '5 અંકનો અરીસો: આગળ 25 તો પાછળ ઊલટું 52 → 25 _ 52!')}
                </h2>
              </div>

              {/* Clean Visual Mirror Examples */}
              <div className="flex flex-wrap justify-center gap-4 text-3xl sm:text-5xl font-black tabular-nums">
                <div className="px-6 py-3 rounded-3xl bg-sky-100 text-sky-900 flex items-center gap-1">
                  <span className="text-rose-600">3</span>
                  <span>6</span>
                  <span className="text-rose-600">3</span>
                </div>
                <div className="px-6 py-3 rounded-3xl bg-amber-100 text-amber-950 flex items-center gap-1">
                  <span className="text-rose-600">4</span>
                  <span>0</span>
                  <span className="text-rose-600">4</span>
                </div>
                <div className="px-6 py-3 rounded-3xl bg-emerald-100 text-emerald-950 flex items-center gap-1">
                  <span className="text-indigo-700">8</span>
                  <span className="text-rose-600">5</span>
                  <span className="text-rose-600">5</span>
                  <span className="text-indigo-700">8</span>
                </div>
              </div>

              {palLessonStep >= 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-wrap justify-center gap-4 text-xl sm:text-3xl font-black tabular-nums"
                >
                  <span className="px-5 py-2.5 rounded-2xl bg-indigo-50 text-indigo-900">
                    1 _ 1 → 101, 111, 121, …, 191
                  </span>
                  {palLessonStep >= 2 && (
                    <span className="px-5 py-2.5 rounded-2xl bg-rose-50 text-rose-900">
                      25 _ 52 → 25052, 25152, …, 25952!
                    </span>
                  )}
                </motion.div>
              )}
            </div>
          )}

          {/* STAGE 2: Interactive Palindrome Spotter + Live Flip Preview + Full List Explorer */}
          {stage === 2 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-5 pb-6">
              <div data-no-tap="true" className="w-full flex flex-col items-center gap-5">
                <div className="flex flex-wrap justify-center gap-2">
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
                        className={`px-5 py-2 rounded-full text-sm sm:text-base font-extrabold border-2 cursor-pointer inline-flex items-center gap-1.5 transition ${
                          idx === palRangeIdx
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                            : ok
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        {r.title} {ok && <Check size={14} />}
                      </button>
                    );
                  })}
                </div>

                <div className="text-center space-y-1">
                  <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
                    {tr('Tap ALL True Palindromes between', 'सही पैलिंड्रोम संख्याएँ चुनें:', 'સાચી પેલિન્ડ્રોમ સંખ્યાઓ પસંદ કરો:')}{' '}
                    <span className="text-indigo-700">{curPal.title}</span>
                  </h2>
                  <span className="inline-block px-3.5 py-1 rounded-full bg-amber-100 text-amber-950 text-sm font-black">
                    {tr('Mirror Frame:', 'आईना ढाँचा:', 'અરીસા માળખું:')} {curPal.frameHint}
                  </span>
                </div>

                {/* Candidate Tap Pills */}
                <div className="flex flex-wrap justify-center gap-3 max-w-3xl">
                  {curPal.candidates.map((num) => {
                    const selected = curPicked.includes(num);
                    const pal = isPal(num);
                    let cls = 'bg-white border-slate-300 text-slate-800 hover:border-indigo-400';
                    if (selected && !isPalChecked) cls = 'bg-indigo-600 border-indigo-600 text-white scale-105 shadow-md';
                    else if (isPalChecked) {
                      if (selected && pal) cls = 'bg-emerald-600 border-emerald-600 text-white';
                      else if (selected && !pal) cls = 'bg-rose-500 border-rose-500 text-white';
                      else if (!selected && pal) cls = 'bg-amber-100 border-amber-400 text-amber-900';
                    }
                    return (
                      <div key={num} className="flex flex-col items-center gap-1">
                        <button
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
                          className={`px-6 py-3 rounded-2xl border-2 text-2xl sm:text-3xl font-black tabular-nums cursor-pointer transition ${cls}`}
                        >
                          {num.toLocaleString()}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Instant Mirror Reverse Checker */}
                {flippedPreview !== null && (
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 text-slate-800 text-sm font-extrabold tabular-nums">
                    <FlipHorizontal2 size={16} className="text-indigo-600" />
                    <span>{flippedPreview}</span>
                    <span>↔</span>
                    <span>{String(flippedPreview).split('').reverse().join('')}</span>
                    <span className={isPal(flippedPreview) ? 'text-emerald-700' : 'text-rose-600'}>
                      {isPal(flippedPreview) ? tr('(Same! ✓)', '(एक जैसा! ✓)', '(સરખું! ✓)') : tr('(Different!)', '(अलग!)', '(અલગ!)')}
                    </span>
                  </div>
                )}

                {/* Check + Reset + Show Complete Textbook List */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {curPicked.length > 0 && !curPalSolved && (
                    <button
                      type="button"
                      onClick={() => setPalCheckedMap((p) => ({ ...p, [curPal.id]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Palindromes', 'जाँचें', 'ચકાસો')}
                    </button>
                  )}

                  {(curPicked.length > 0 || isPalChecked) && (
                    <button
                      type="button"
                      onClick={() => {
                        setPalCheckedMap((p) => ({ ...p, [curPal.id]: false }));
                        setPickedMap((p) => ({ ...p, [curPal.id]: [] }));
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowFullListMap((p) => ({ ...p, [curPal.id]: !p[curPal.id] }))}
                    className="px-4 py-2.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-sm font-extrabold cursor-pointer transition"
                  >
                    {showFullListMap[curPal.id]
                      ? tr('Hide All List', 'सूची छिपाएँ', 'યાદી છુપાવો')
                      : tr(`See All ${curPal.fullList.length} Palindromes`, `सभी ${curPal.fullList.length} संख्याएँ देखें`, `બધી ${curPal.fullList.length} સંખ્યા જુઓ`)}
                  </button>

                  {curPalSolved && (
                    <button
                      type="button"
                      onClick={() => (palRangeIdx < PAL_RANGES.length - 1 ? setPalRangeIdx((i) => i + 1) : next())}
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-base font-extrabold shadow-md cursor-pointer"
                    >
                      {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                    </button>
                  )}
                </div>

                {/* Complete NCERT List Display */}
                {showFullListMap[curPal.id] && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-wrap justify-center gap-2 max-w-4xl pt-1"
                  >
                    {curPal.fullList.map((n) => (
                      <span
                        key={n}
                        className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 font-black text-sm sm:text-base tabular-nums"
                      >
                        {n.toLocaleString()}
                      </span>
                    ))}
                  </motion.div>
                )}
              </div>
            </div>
          )}

          {/* STAGE 3: Micro-Step Visual Lesson for inc vs dec */}
          {stage === 3 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-8 pb-8 text-center">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-block px-4 py-1 rounded-full bg-indigo-100 text-indigo-800 text-sm font-extrabold">
                  {tr('Q2 · Know inc vs dec First!', 'प्र.2 · पहले inc और dec समझो!', 'પ્ર.2 · પહેલાં inc અને dec સમજો!')}
                </span>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900">
                  {tr('What do "inc" and "dec" mean in the 3×3 puzzle?', '3×3 पहेली में "inc" और "dec" का क्या मतलब है?', '3×3 ગ્રીડમાં "inc" અને "dec" નો અર્થ શું છે?')}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
                <div className="p-6 rounded-3xl bg-emerald-50 flex flex-col items-center gap-4">
                  <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-600 text-white font-black text-lg">
                    <TrendingUp size={20} /> inc = {tr('Small → Big', 'छोटा → बड़ा', 'નાનું → મોટું')}
                  </span>
                  <div className="flex items-end gap-4 pt-2">
                    {[
                      { v: 2, h: 'h-12' },
                      { v: 5, h: 'h-20' },
                      { v: 8, h: 'h-28' },
                    ].map((b, i) => (
                      <React.Fragment key={b.v}>
                        <div className={`w-14 ${b.h} rounded-t-2xl bg-emerald-500 text-white font-black text-2xl flex items-center justify-center shadow-sm`}>
                          {b.v}
                        </div>
                        {i < 2 && <span className="text-2xl font-black text-emerald-700 pb-4">&lt;</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-amber-50 flex flex-col items-center gap-4">
                  <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-600 text-white font-black text-lg">
                    <TrendingDown size={20} /> dec = {tr('Big → Small', 'बड़ा → छोटा', 'મોટું → નાનું')}
                  </span>
                  <div className="flex items-end gap-4 pt-2">
                    {[
                      { v: 9, h: 'h-28' },
                      { v: 6, h: 'h-20' },
                      { v: 1, h: 'h-12' },
                    ].map((b, i) => (
                      <React.Fragment key={b.v}>
                        <div className={`w-14 ${b.h} rounded-t-2xl bg-amber-500 text-white font-black text-2xl flex items-center justify-center shadow-sm`}>
                          {b.v}
                        </div>
                        {i < 2 && <span className="text-2xl font-black text-amber-700 pb-4">&gt;</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              {orderStep >= 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="px-6 py-2.5 rounded-full bg-indigo-100 text-indigo-900 font-black text-base sm:text-xl"
                >
                  {tr('Smart Tip: Use each number 1 to 9 ONLY ONCE!', 'ज़रूरी नियम: 1 से 9 तक हर अंक केवल एक ही बार भरना है!', 'ખાસ નિયમ: 1 થી 9 નો દરેક અંક માત્ર એક જ વાર વાપરવો!')}
                </motion.div>
              )}
            </div>
          )}

          {/* STAGE 4: All 5 Interactive 3x3 Grids (Drag & Drop 1..9, Swap, Reset, Check Grid!) */}
          {stage === 4 && (
            <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-14 pb-6">
              {/* Left: The 3x3 Puzzle Board with Clear Row & Column Rule Badges */}
              <div data-no-tap="true" className="flex flex-col items-center gap-4">
                <div className="flex flex-wrap justify-center gap-2">
                  {GRID_PUZZLES.map((g, idx) => {
                    const cells = gridCellsMap[g.id] ?? Array(9).fill(null);
                    const solved = gridCheckedMap[g.id] && validateGridPuzzle(g, cells).allOk;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGridIdx(idx)}
                        className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-extrabold border-2 cursor-pointer inline-flex items-center gap-1 transition ${
                          idx === gridIdx
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                            : solved
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        {g.label} {solved && <Check size={13} />}
                      </button>
                    );
                  })}
                </div>

                {/* 3x3 Grid + Row Rules Right + Col Rules Bottom */}
                <div className="flex flex-col items-start gap-2">
                  {[0, 1, 2].map((r) => {
                    const rowDir = curGridPuzzle.rows[r];
                    const rowStatus = gridEval.rowOk[r];
                    return (
                      <div key={r} className="flex items-center gap-2 sm:gap-3">
                        {[0, 1, 2].map((c) => {
                          const cellIdx = r * 3 + c;
                          const val = curGridCells[cellIdx];
                          const isHover = dragTile?.hoverCell === cellIdx;
                          const isAct = activeCell === cellIdx && val === null;
                          const cellGood = gridEval.rowOk[r] && gridEval.colOk[c];
                          const cls = isHover
                            ? 'bg-indigo-100 border-indigo-600 ring-4 ring-indigo-200 scale-105'
                            : val === null
                              ? isAct
                                ? 'bg-indigo-50 border-indigo-600 ring-3 ring-indigo-100 text-indigo-400'
                                : 'bg-white border-slate-400 text-slate-300'
                              : isGridChecked
                                ? cellGood
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800 cursor-grab'
                                  : 'bg-rose-50 border-rose-500 text-rose-800 cursor-grab'
                                : 'bg-sky-50 border-sky-500 text-slate-900 cursor-grab';

                          return (
                            <button
                              key={c}
                              ref={(el) => {
                                cellRefs.current[cellIdx] = el;
                              }}
                              type="button"
                              onPointerDown={(e) => {
                                if (val !== null) startTileDrag(val, cellIdx, e);
                                else setActiveCell(cellIdx);
                              }}
                              style={{ touchAction: 'none' }}
                              className={`w-17 h-17 sm:w-20 sm:h-20 rounded-2xl border-[2.5px] text-2xl sm:text-3xl font-black flex items-center justify-center transition ${cls}`}
                            >
                              {val ?? '·'}
                            </button>
                          );
                        })}

                        {/* Row Condition Pill (inc / dec ->) */}
                        <span
                          className={`min-w-[80px] px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1 border ${
                            !isGridChecked
                              ? rowDir === 'inc'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-amber-50 border-amber-200 text-amber-900'
                              : rowStatus
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-rose-500 border-rose-500 text-white'
                          }`}
                        >
                          {rowDir} {rowDir === 'inc' ? '↗' : '↘'}
                        </span>
                      </div>
                    );
                  })}

                  {/* Column Condition Pills (Bottom) */}
                  <div className="flex items-center gap-2 sm:gap-3 pt-1">
                    {[0, 1, 2].map((c) => {
                      const colDir = curGridPuzzle.cols[c];
                      const colStatus = gridEval.colOk[c];
                      return (
                        <div key={c} className="w-17 sm:w-20 flex justify-center">
                          <span
                            className={`w-full py-1.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1 border ${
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
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Number 1..9 Tile Tray + Check + Reset */}
              <div data-no-tap="true" className="flex-1 max-w-sm flex flex-col items-center lg:items-start gap-4">
                <div className="space-y-1 text-center lg:text-left">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    {tr('1 to 9 Number Tiles', '1 से 9 नंबर टाइल्स', '1 થી 9 નંબર ટાઇલ્સ')}
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900">
                    {tr('Drag or tap each number once into the grid:', 'हर नंबर को केवल एक बार ग्रिड में रखें:', 'દરેક નંબર એક જ વાર ગ્રીડમાં મૂકો:')}
                  </h3>
                </div>

                <div className="grid grid-cols-3 gap-3 p-4 rounded-3xl bg-slate-100/90 border border-slate-200">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                    const used = curGridCells.includes(d);
                    if (used) {
                      return (
                        <span
                          key={d}
                          className="w-14 h-14 rounded-2xl border-2 border-dashed border-slate-300 text-xl font-black text-slate-300 flex items-center justify-center select-none"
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
                        className="w-14 h-14 rounded-2xl bg-white border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-2xl font-black text-indigo-900 shadow-xs cursor-grab active:cursor-grabbing transition"
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {curGridCells.every((v) => v !== null) && !curGridSolved && (
                    <button
                      type="button"
                      onClick={() => setGridCheckedMap((p) => ({ ...p, [curGridPuzzle.id]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Grid', 'ग्रिड जाँचें', 'ગ્રીડ ચકાસો')}
                    </button>
                  )}

                  {(curGridCells.some((v) => v !== null) || isGridChecked) && (
                    <button
                      type="button"
                      onClick={() => {
                        suppressTapUntilRef.current = Date.now() + 300;
                        setGridCheckedMap((p) => ({ ...p, [curGridPuzzle.id]: false }));
                        setGridCellsMap((p) => ({ ...p, [curGridPuzzle.id]: Array(9).fill(null) }));
                        setActiveCell(0);
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-sm font-extrabold cursor-pointer transition"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {isGridChecked && !curGridSolved && curGridCells.every((v) => v !== null) && (
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-100 text-rose-800 text-sm font-black">
                      <X size={16} /> {tr('Check red row/column arrows!', 'लाल तीर वाली लाइन सुधारें!', 'લાલ તીરવાળી હાર-સ્તંભ સુધારો!')}
                    </span>
                  )}

                  {curGridSolved && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base">
                        <Sparkles size={16} /> {tr('Perfect Grid!', 'बिल्कुल सही!', 'બિલકુલ સાચું!')}
                      </span>
                      <button
                        type="button"
                        onClick={() => (gridIdx < GRID_PUZZLES.length - 1 ? setGridIdx((i) => i + 1) : next())}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                      >
                        {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Floating Drag Ghost */}
          {dragTile && (
            <div
              style={{
                position: 'fixed',
                left: dragTile.x,
                top: dragTile.y,
                transform: 'translate(-50%, -50%) scale(1.15)',
                pointerEvents: 'none',
                zIndex: 9999,
              }}
              className="w-14 h-14 rounded-2xl bg-indigo-600 text-white text-2xl font-black shadow-2xl flex items-center justify-center"
            >
              {dragTile.val}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
