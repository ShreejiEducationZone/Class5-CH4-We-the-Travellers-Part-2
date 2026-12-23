import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Plus, RotateCcw, Sparkles, X } from 'lucide-react';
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

// Q1 Numbers (PDF p.54 exact list a..l)
const Q1_NUMBERS = [
  { id: 'a', val: 297, even: false },
  { id: 'b', val: 498, even: true },
  { id: 'c', val: 724, even: true },
  { id: 'd', val: 100, even: true },
  { id: 'e', val: 199, even: false },
  { id: 'f', val: 789, even: false },
  { id: 'g', val: 49, even: false },
  { id: 'h', val: 6893, even: false },
  { id: 'i', val: 846, even: true },
  { id: 'j', val: 111, even: false },
  { id: 'k', val: 222, even: true },
  { id: 'l', val: 1023, even: false },
];

interface Q3Case {
  id: 'a' | 'b' | 'c';
  tag: string;
  label: string;
  pairs: [number, number][];
  expectedParity: 'even' | 'odd';
  explain: string;
}

const Q3_CASES: Q3Case[] = [
  {
    id: 'a',
    tag: '(a) Even + Even',
    label: '12 + 6 and 4 more even pairs:',
    pairs: [
      [12, 6],
      [4, 8],
      [10, 14],
      [22, 16],
      [30, 50],
    ],
    expectedParity: 'even',
    explain: '0 lonely dots + 0 lonely dots = 0 lonely dots → Always EVEN!',
  },
  {
    id: 'b',
    tag: '(b) Odd + Odd',
    label: '13 + 9 and 4 more odd pairs:',
    pairs: [
      [13, 9],
      [5, 7],
      [11, 15],
      [21, 33],
      [19, 25],
    ],
    expectedParity: 'even',
    explain: '1 lonely dot + 1 lonely dot hold hands = New Buddy Pair → Always EVEN!',
  },
  {
    id: 'c',
    tag: '(c) Odd + Even',
    label: '7 + 12 and 4 more odd + even pairs:',
    pairs: [
      [7, 12],
      [3, 8],
      [11, 20],
      [15, 16],
      [25, 14],
    ],
    expectedParity: 'odd',
    explain: '1 lonely dot + 0 lonely dots = 1 lonely dot left out → Always ODD!',
  },
];

/** Visualizes NCERT Blue Paired Dots (2 rows) + +2 Animated Golden Pair! */
const PairedDotsVisual: React.FC<{ baseCount: number; addedTwo: boolean }> = ({ baseCount, addedTwo }) => {
  const total = baseCount + (addedTwo ? 2 : 0);
  const topCount = Math.ceil(total / 2);
  const botCount = Math.floor(total / 2);
  const isOdd = total % 2 === 1;

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      {/* Row 1 */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {Array.from({ length: topCount }, (_, i) => {
          const isNew = addedTwo && i === topCount - 1 && !isOdd;
          const isNewOdd = addedTwo && i === topCount - 2 && isOdd;
          const isLonely = isOdd && i === topCount - 1;
          return (
            <motion.span
              key={`t-${i}`}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 shadow-2xs inline-flex items-center justify-center text-[10px] font-black ${
                isLonely
                  ? 'bg-rose-500 border-rose-700 text-white ring-4 ring-rose-200'
                  : isNew || isNewOdd
                    ? 'bg-amber-400 border-amber-600 text-amber-950'
                    : 'bg-sky-300 border-sky-700 text-sky-950'
              }`}
            >
              {isLonely ? '1!' : ''}
            </motion.span>
          );
        })}
      </div>

      {/* Row 2 */}
      <div className="flex items-center gap-1.5 sm:gap-2 self-start">
        {Array.from({ length: botCount }, (_, i) => {
          const isNew = addedTwo && i === botCount - 1;
          return (
            <motion.span
              key={`b-${i}`}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 shadow-2xs inline-block ${
                isNew ? 'bg-amber-400 border-amber-600' : 'bg-sky-300 border-sky-700'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};

// Stages:
// 0: Zezy Hook ("Even and Odd Numbers")
// 1: Micro-Step 1 ("Look ONLY at the Last Digit!" 0,2,4,6,8 vs 1,3,5,7,9) + Q1 Circle All EVEN Numbers (a..l)
// 2: Q2 Paired Dots Arrangement for 18 and 23 + Interactive "+2" Button Experiment
// 3: Micro-Step 2: Lonely Dot Handshake Visual (Why Odd + Odd = Even!)
// 4: Q3 Interactive 5-Pair Lab ((a) Even+Even, (b) Odd+Odd, (c) Odd+Even) + Check + Reset
const TOTAL_STEPS = 5;

export const Page12: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 1: Q1 Circled Evens + Last Digit Highlighter toggle
  const [circledIds, setCircledIds] = useState<string[]>([]);
  const [q1Checked, setQ1Checked] = useState(false);
  const [highlightLastDigit, setHighlightLastDigit] = useState(true);

  // Stage 2: Q2 "+2" toggles for 18 and 23
  const [add2To18, setAdd2To18] = useState(false);
  const [add2To23, setAdd2To23] = useState(false);

  // Stage 3: Handshake lesson step (0..2)
  const [handshakeStep, setHandshakeStep] = useState(1);

  // Stage 4: Q3 Case Tabs + 5 pairs reveal count + Parity Check
  const [q3CaseIdx, setQ3CaseIdx] = useState(0);
  const [revealedPairsMap, setRevealedPairsMap] = useState<Record<string, number>>({ a: 1, b: 1, c: 1 });
  const [q3ParityPick, setQ3ParityPick] = useState<Record<string, 'even' | 'odd' | null>>({});
  const [q3CheckedMap, setQ3CheckedMap] = useState<Record<string, boolean>>({});

  const trueEvenIds = Q1_NUMBERS.filter((n) => n.even).map((n) => n.id);
  const q1Solved =
    q1Checked &&
    circledIds.length === trueEvenIds.length &&
    trueEvenIds.every((id) => circledIds.includes(id));

  const curCase = Q3_CASES[q3CaseIdx];
  const curRevealedCount = revealedPairsMap[curCase.id] ?? 1;
  const curParityPick = q3ParityPick[curCase.id] ?? null;
  const isCurQ3Checked = Boolean(q3CheckedMap[curCase.id]);
  const curQ3Right = isCurQ3Checked && curParityPick === curCase.expectedParity;
  const allQ3Solved = Q3_CASES.every(
    (c) => q3CheckedMap[c.id] && q3ParityPick[c.id] === c.expectedParity
  );

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
  }, [stage, q3CaseIdx]);

  useEffect(() => {
    stopTimer();
    if (stage === 0) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 1) {
      setMascot(
        q1Solved ? 'dance' : 'happy',
        q1Solved
          ? tr('Awesome! Every circled number ends in 0, 2, 4, 6, or 8!', 'शानदार! सभी सम संख्याएँ 0, 2, 4, 6 या 8 पर खत्म होती हैं!', 'અદ્ભુત! બધી બેકી સંખ્યાઓ 0, 2, 4, 6 કે 8 થી પૂરી થાય છે!')
          : tr('Ignore front digits! Look ONLY at the LAST digit: 0, 2, 4, 6, 8 = Even!', 'सिर्फ़ आख़िरी अंक देखो: 0, 2, 4, 6, 8 आए तो सम (Even) है!', 'ફક્ત છેલ્લો અંક જુઓ: 0, 2, 4, 6, 8 હોય તો બેકી (Even)!')
      );
    } else if (stage === 2) {
      setMascot(
        add2To18 && add2To23 ? 'dance' : 'curious',
        tr('Tap "+2 Dots" on BOTH 18 and 23 — watch if the lonely dot gets a partner or not!', '18 और 23 दोनों पर "+2 Dots" दबाकर देखें कि अकेले बिंदु को साथी मिलता है या नहीं!', '18 અને 23 પર "+2 Dots" દબાવીને જુઓ કે એકલા ટપકાને જોડીદાર મળે છે કે નહીં!')
      );
    } else if (stage === 3) {
      setMascot(
        handshakeStep >= 1 ? 'dance' : 'happy',
        tr('Secret of Odd + Odd! The 2 lonely leftover dots hold hands to make a buddy pair!', 'विषम + विषम का जादू! दोनों के 1-1 अकेले बिंदु हाथ मिलाकर जोड़ी बना लेते हैं!', 'એકી + એકી નો જાદુ! બંનેના 1-1 એકલા ટપકા હાથ મિલાવી જોડી બનાવે છે!')
      );
    } else if (stage === 4) {
      setMascot(
        curQ3Right ? 'dance' : 'curious',
        curQ3Right
          ? tr(`Correct! ${curCase.explain}`, `बिल्कुल सही! ${curCase.explain}`, `સાચું! ${curCase.explain}`)
          : tr('Tap "+ Add Another Pair" up to 5 pairs, notice the sums, then pick Always Even or Always Odd!', '5 जोड़ियाँ बनाकर जोड़ देखें, फिर चुनें कि उत्तर हमेशा सम है या विषम!', '5 જોડી બનાવી સરવાળો જુઓ, પછી હંમેશા બેકી કે એકી પસંદ કરો!')
      );
    }
  }, [stage, q1Solved, add2To18, add2To23, handshakeStep, curQ3Right, curCase, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === 4 && (curQ3Right || allQ3Solved)) {
      markCompleted('page-12');
    }
  }, [stage, curQ3Right, allQ3Solved, markCompleted]);

  const clueText =
    stage === 1
      ? tr('A number is EVEN only if its LAST digit is 0, 2, 4, 6, or 8!', 'कोई संख्या सम (Even) तभी होती है जब उसका आखिरी अंक 0, 2, 4, 6 या 8 हो!', 'છેલ્લો અંક 0, 2, 4, 6 કે 8 હોય તો જ તે બેકી (Even) સંખ્યા કહેવાય!')
      : stage === 2
        ? tr('Adding 2 adds 1 new buddy pair: 18+2=20 stays Even, 23+2=25 stays Odd!', '2 जोड़ने से 1 नई जोड़ी जुड़ती है — सम सम रहता है और विषम विषम रहता है!', '2 ઉમેરવાથી 1 નવી જોડી ઉમેરાય — બેકી બેકી રહે અને એકી એકી રહે!')
        : curCase.explain;

  const answerText =
    stage === 1
      ? '498, 724, 100, 846, 222'
      : stage === 2
        ? '18 → 20 (Even) | 23 → 25 (Odd)'
        : `${curCase.tag}: Always ${curCase.expectedParity.toUpperCase()}`;

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-12');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const handleSingleTap = () => {
    if (stage === 3) {
      if (handshakeStep < 2) setHandshakeStep((s) => s + 1);
      else next();
      return;
    }
    if (stage === 4) {
      if (q3CaseIdx < Q3_CASES.length - 1) setQ3CaseIdx((i) => i + 1);
      else next();
      return;
    }
    next();
  };

  const handleDoubleTap = () => {
    if (stage === 3 && handshakeStep > 0) {
      setHandshakeStep((s) => s - 1);
      return;
    }
    if (stage === 4 && q3CaseIdx > 0) {
      setQ3CaseIdx((i) => i - 1);
      return;
    }
    back();
  };

  const rootTap = useDoubleTapHandler(handleSingleTap, handleDoubleTap);

  return (
    <div
      onClick={rootTap}
      className="w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar px-5 sm:px-10 lg:px-14 py-4 cursor-pointer"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`p12-s${stage}`}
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
            hideHelpers={stage === 0 || stage === 3}
          />

          {/* STAGE 0: Clean Mascot Hook */}
          {stage === 0 && (
            <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 pb-10">
              <div className="shrink-0">
                <Mascot3D mood="wave" width={285} height={300} />
              </div>
              <div className="max-w-2xl text-center md:text-left space-y-4">
                <span className="inline-block px-4 py-1.5 rounded-full bg-sky-100 text-sky-900 text-sm font-extrabold">
                  {tr('Let’s Explore', 'आओ सीखें', 'ચાલો શીખીએ')}
                </span>
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.15] tracking-tight">
                  {tr('Even & Odd Numbers — Buddy Pairs!', 'सम और विषम संख्याएँ — जोड़ी का खेल!', 'બેકી અને એકી સંખ્યાઓ — જોડીની રમત!')}
                </h1>
              </div>
            </div>
          )}

          {/* STAGE 1: Last-Digit Buddy Rule + Q1 Circle ALL Even Numbers (a..l) */}
          {stage === 1 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-5 pb-6">
              <div data-no-tap="true" className="w-full flex flex-col items-center gap-5">
                <div className="flex flex-wrap items-center justify-center gap-3 text-center">
                  <span className="px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-sm sm:text-base font-black">
                    {tr('EVEN ends in: 0, 2, 4, 6, 8', 'सम (EVEN) आखिरी अंक: 0, 2, 4, 6, 8', 'બેકી (EVEN) છેલ્લો અંક: 0, 2, 4, 6, 8')}
                  </span>
                  <span className="px-4 py-1.5 rounded-full bg-rose-100 text-rose-900 text-sm sm:text-base font-black">
                    {tr('ODD ends in: 1, 3, 5, 7, 9', 'विषम (ODD) आखिरी अंक: 1, 3, 5, 7, 9', 'એકી (ODD) છેલ્લો અંક: 1, 3, 5, 7, 9')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHighlightLastDigit((h) => !h)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-extrabold border bg-amber-100 border-amber-300 text-amber-950 cursor-pointer"
                  >
                    {highlightLastDigit
                      ? tr('Hide Last Digit Highlight', 'हाइलाइट हटाएँ', 'હાઇલાઇટ છુપાવો')
                      : tr('Highlight Last Digit', 'आखिरी अंक दिखाएँ', 'છેલ્લો અંક બતાવો')}
                  </button>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 text-center">
                  {tr('Q1. Tap to circle ALL the EVEN numbers!', 'प्र.1 सभी सम (EVEN) संख्याओं पर गोला लगाएँ!', 'પ્ર.1 બધી બેકી (EVEN) સંખ્યાઓ પસંદ કરો!')}
                </h2>

                {/* 12 Textbook Numbers in Clean Grid */}
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4 w-full max-w-3xl">
                  {Q1_NUMBERS.map((item) => {
                    const selected = circledIds.includes(item.id);
                    const s = item.val.toLocaleString();
                    const head = s.slice(0, -1);
                    const tail = s.slice(-1);

                    let cls = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-400';
                    if (selected && !q1Checked) {
                      cls = 'bg-sky-50 border-indigo-600 text-indigo-900 ring-4 ring-indigo-100 scale-105';
                    } else if (q1Checked) {
                      if (selected && item.even) cls = 'bg-emerald-50 border-emerald-600 text-emerald-900 ring-4 ring-emerald-100';
                      else if (selected && !item.even) cls = 'bg-rose-50 border-rose-500 text-rose-800';
                      else if (!selected && item.even) cls = 'bg-amber-50 border-amber-400 text-amber-900';
                    }

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setQ1Checked(false);
                          setCircledIds((prev) =>
                            prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                          );
                        }}
                        className={`relative py-3.5 px-3 rounded-full border-[2.5px] text-xl sm:text-2xl font-black tabular-nums cursor-pointer flex items-center justify-center gap-1 transition ${cls}`}
                      >
                        <span className="text-xs font-extrabold text-slate-400 mr-1">({item.id})</span>
                        <span>{head}</span>
                        <span className={highlightLastDigit ? 'text-indigo-700 underline decoration-amber-400 decoration-4 underline-offset-4' : ''}>
                          {tail}
                        </span>
                        {q1Checked && selected && (item.even ? <Check size={16} className="text-emerald-600 ml-1" /> : <X size={16} className="text-rose-600 ml-1" />)}
                      </button>
                    );
                  })}
                </div>

                {/* Check + Reset + Next */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  {circledIds.length > 0 && !q1Solved && (
                    <button
                      type="button"
                      onClick={() => setQ1Checked(true)}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {(circledIds.length > 0 || q1Checked) && (
                    <button
                      type="button"
                      onClick={() => {
                        setQ1Checked(false);
                        setCircledIds([]);
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {q1Solved && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base">
                        <Sparkles size={16} /> {tr('All 5 Evens Circled!', 'सभी 5 सम संख्याएँ सही!', 'બધી 5 બેકી સંખ્યા સાચી!')}
                      </span>
                      <button
                        type="button"
                        onClick={next}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer"
                      >
                        {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: Q2 Paired Dots Arrangement for 18 & 23 + Live "+2 Dots" Animation */}
          {stage === 2 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-6 pb-8">
              <div className="text-center space-y-2 max-w-3xl">
                <span className="inline-block px-4 py-1 rounded-full bg-sky-100 text-sky-900 text-sm font-extrabold">
                  {tr('Q2 · Paired Dots Experiment', 'प्र.2 · जोड़ियों का प्रयोग', 'પ્ર.2 · જોડીઓનો પ્રયોગ')}
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
                  {tr('What happens when we add +2 to 18 and +2 to 23?', '18 और 23 में +2 जोड़ने पर जोड़ियों में क्या बदलता है?', '18 અને 23 માં +2 ઉમેરતાં જોડીમાં શું ફેર પડે છે?')}
                </h2>
              </div>

              <div className="w-full space-y-6" data-no-tap="true">
                {/* 18 Row */}
                <div className="p-5 rounded-3xl bg-sky-50/70 border-2 border-sky-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-black text-slate-900 tabular-nums">
                        {add2To18 ? '18 + 2 = 20 (EVEN! ✓)' : '18 (9 clean pairs)'}
                      </span>
                    </div>
                    <PairedDotsVisual baseCount={18} addedTwo={add2To18} />
                  </div>

                  <button
                    type="button"
                    onClick={() => setAdd2To18((s) => !s)}
                    className={`px-5 py-2.5 rounded-full text-sm font-black border-2 cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition ${
                      add2To18
                        ? 'bg-amber-400 border-amber-600 text-amber-950'
                        : 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    <Plus size={16} /> {add2To18 ? tr('Reset 18', '18 रीसेट', '18 રીસેટ') : tr('Add +2 Dots', '+2 बिंदु जोड़ें', '+2 ટપકા ઉમેરો')}
                  </button>
                </div>

                {/* 23 Row */}
                <div className="p-5 rounded-3xl bg-rose-50/60 border-2 border-rose-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-black text-slate-900 tabular-nums">
                        {add2To23 ? '23 + 2 = 25 (Still 1 lonely dot → ODD! ✓)' : '23 (11 pairs + 1 lonely dot!)'}
                      </span>
                    </div>
                    <PairedDotsVisual baseCount={23} addedTwo={add2To23} />
                  </div>

                  <button
                    type="button"
                    onClick={() => setAdd2To23((s) => !s)}
                    className={`px-5 py-2.5 rounded-full text-sm font-black border-2 cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition ${
                      add2To23
                        ? 'bg-amber-400 border-amber-600 text-amber-950'
                        : 'bg-rose-600 border-rose-600 text-white hover:bg-rose-700'
                    }`}
                  >
                    <Plus size={16} /> {add2To23 ? tr('Reset 23', '23 रीसेट', '23 રીસેટ') : tr('Add +2 Dots', '+2 बिंदु जोड़ें', '+2 ટપકા ઉમેરો')}
                  </button>
                </div>
              </div>

              {(add2To18 || add2To23) && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="px-6 py-2.5 rounded-full bg-emerald-100 text-emerald-950 font-black text-base sm:text-lg text-center"
                >
                  {tr(
                    'Adding +2 just adds 1 complete pair! So Even stays Even & Odd stays Odd!',
                    '+2 जोड़ने से केवल 1 पूरी जोड़ी बढ़ती है — सम सम ही रहता है और विषम विषम ही!',
                    '+2 ઉમેરવાથી 1 પૂરી જોડી વધે — બેકી બેકી જ રહે અને એકી એકી જ રહે!'
                  )}
                </motion.div>
              )}
            </div>
          )}

          {/* STAGE 3: Micro-Step Lonely Dot Handshake Visual (Why Odd + Odd = Even!) */}
          {stage === 3 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-7 pb-8 text-center">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-block px-4 py-1 rounded-full bg-violet-100 text-violet-900 text-sm font-extrabold">
                  {tr('Magic Secret · Lonely Dot Handshake!', 'जादुई नियम · अकेले बिंदुओं की दोस्ती!', 'જાદુઈ નિયમ · એકલા ટપકાની દોસ્તી!')}
                </span>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
                  {tr('Why does ODD + ODD become EVEN?!', 'दो विषम संख्याएँ जोड़कर सम (EVEN) कैसे बनती हैं?!', 'એકી + એકી મળીને બેકી (EVEN) કેમ બને છે?!')}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                {/* Even + Even */}
                <div className="p-5 rounded-3xl bg-sky-50 flex flex-col items-center gap-3">
                  <span className="text-lg font-black text-sky-900">EVEN + EVEN</span>
                  <div className="text-3xl font-black tabular-nums">12 + 6 = 18</div>
                  <span className="px-4 py-1.5 rounded-full bg-sky-200 text-sky-950 text-sm font-black">
                    {tr('0 lonely + 0 lonely → EVEN!', 'कोई अकेला नहीं → सम!', 'કોઈ એકલું નહીં → બેકી!')}
                  </span>
                </div>

                {/* Odd + Odd Magic Handshake */}
                <div className="p-5 rounded-3xl bg-emerald-50 ring-4 ring-emerald-200 flex flex-col items-center gap-3">
                  <span className="text-lg font-black text-emerald-900">ODD + ODD</span>
                  <div className="text-3xl font-black tabular-nums">13 + 9 = 22</div>
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-rose-500 text-white font-black text-xs flex items-center justify-center">1</span>
                    <span className="text-xl font-black">+</span>
                    <span className="w-7 h-7 rounded-full bg-rose-500 text-white font-black text-xs flex items-center justify-center">1</span>
                    <span className="text-xl font-black">→</span>
                    <motion.span
                      animate={{ scale: handshakeStep >= 1 ? [1, 1.15, 1] : 1 }}
                      transition={{ repeat: Infinity, duration: 1.4 }}
                      className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black"
                    >
                      {tr('New Pair!', 'नई जोड़ी!', 'નવી જોડી!')}
                    </motion.span>
                  </div>
                </div>

                {/* Odd + Even */}
                <div className="p-5 rounded-3xl bg-rose-50 flex flex-col items-center gap-3">
                  <span className="text-lg font-black text-rose-900">ODD + EVEN</span>
                  <div className="text-3xl font-black tabular-nums">7 + 12 = 19</div>
                  <span className="px-4 py-1.5 rounded-full bg-rose-200 text-rose-950 text-sm font-black">
                    {tr('1 lonely dot stays alone → ODD!', '1 अकेला बच गया → विषम!', '1 એકલું રહી ગયું → એકી!')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 4: Q3 Interactive 5-Pair Experiment Lab ((a) Even+Even, (b) Odd+Odd, (c) Odd+Even) */}
          {stage === 4 && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-5 pb-6">
              <div data-no-tap="true" className="w-full flex flex-col items-center gap-5">
                {/* Case Tabs */}
                <div className="flex flex-wrap justify-center gap-2">
                  {Q3_CASES.map((c, idx) => {
                    const ok = q3CheckedMap[c.id] && q3ParityPick[c.id] === c.expectedParity;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setQ3CaseIdx(idx)}
                        className={`px-5 py-2 rounded-full text-sm sm:text-base font-extrabold border-2 cursor-pointer inline-flex items-center gap-1.5 transition ${
                          idx === q3CaseIdx
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                            : ok
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        {c.tag} {ok && <Check size={14} />}
                      </button>
                    );
                  })}
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 text-center">
                  {tr(`Q3 ${curCase.tag}: Test 5 pairs & see what EVERY sum is!`, `प्र.3 ${curCase.tag}: 5 जोड़ियाँ जोड़कर नियम खोजें!`, `પ્ર.3 ${curCase.tag}: 5 જોડી તપાસી નિયમ શોધો!`)}
                </h2>

                {/* 5 Pairs Experiment List */}
                <div className="flex flex-wrap justify-center gap-3 w-full max-w-4xl">
                  {curCase.pairs.slice(0, curRevealedCount).map(([x, y], i) => {
                    const sum = x + y;
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="px-5 py-3 rounded-2xl bg-slate-50 border-2 border-slate-200 text-xl sm:text-2xl font-black text-slate-900 tabular-nums"
                      >
                        {x} + {y} = <span className="text-indigo-700">{sum}</span>
                      </motion.div>
                    );
                  })}

                  {curRevealedCount < 5 && (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedPairsMap((p) => ({
                          ...p,
                          [curCase.id]: Math.min(5, curRevealedCount + 1),
                        }))
                      }
                      className="px-5 py-3 rounded-2xl border-2 border-dashed border-indigo-400 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-800 font-black text-base inline-flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Plus size={18} /> {tr(`Try Pair #${curRevealedCount + 1}`, `जोड़ी #${curRevealedCount + 1} देखें`, `જોડી #${curRevealedCount + 1} જુઓ`)}
                    </button>
                  )}
                </div>

                {/* Parity Prediction Picker (Always Even vs Always Odd) */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <span className="text-lg font-black text-slate-800">
                    {tr('So the sum is ALWAYS:', 'तो कुल जोड़ हमेशा होगा:', 'તો સરવાળો હંમેશા થશે:')}
                  </span>

                  {(['even', 'odd'] as const).map((opt) => {
                    const sel = curParityPick === opt;
                    const cls = !sel
                      ? 'bg-white border-slate-300 text-slate-800 hover:border-indigo-400'
                      : !isCurQ3Checked
                        ? 'bg-indigo-600 border-indigo-600 text-white scale-105'
                        : opt === curCase.expectedParity
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-rose-500 border-rose-500 text-white';
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setQ3CheckedMap((p) => ({ ...p, [curCase.id]: false }));
                          setQ3ParityPick((p) => ({ ...p, [curCase.id]: opt }));
                        }}
                        className={`px-6 py-2.5 rounded-full border-2 text-lg font-black cursor-pointer transition ${cls}`}
                      >
                        {opt === 'even' ? tr('Always EVEN', 'हमेशा सम (EVEN)', 'હંમેશા બેકી (EVEN)') : tr('Always ODD', 'हमेशा विषम (ODD)', 'હંમેશા એકી (ODD)')}
                      </button>
                    );
                  })}
                </div>

                {/* Check + Reset + Next */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {curParityPick !== null && !curQ3Right && (
                    <button
                      type="button"
                      onClick={() => setQ3CheckedMap((p) => ({ ...p, [curCase.id]: true }))}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer transition"
                    >
                      <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                    </button>
                  )}

                  {(curParityPick !== null || curRevealedCount > 1 || isCurQ3Checked) && (
                    <button
                      type="button"
                      onClick={() => {
                        setQ3CheckedMap((p) => ({ ...p, [curCase.id]: false }));
                        setQ3ParityPick((p) => ({ ...p, [curCase.id]: null }));
                        setRevealedPairsMap((p) => ({ ...p, [curCase.id]: 1 }));
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                    >
                      <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                    </button>
                  )}

                  {curQ3Right && (
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-sm sm:text-base">
                        <Sparkles size={16} /> {curCase.explain}
                      </span>
                      <button
                        type="button"
                        onClick={() => (q3CaseIdx < Q3_CASES.length - 1 ? setQ3CaseIdx((i) => i + 1) : next())}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-emerald-600 text-white text-base font-extrabold shadow-md cursor-pointer"
                      >
                        {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={17} />
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
