import React, { useEffect, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Check, Plus, RotateCcw, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { pick, useI18n } from '../../i18n/useI18n';
import {
  BottomActionDock,
  LessonStage,
  LessonTopBar,
  OpenIntroCanvas,
  QuestionHeader,
  StepDots,
} from '../ui/LessonStage';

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
  pairs: [number, number][];
  expectedParity: 'even' | 'odd';
  explain: string;
}

const Q3_CASES: Q3Case[] = [
  {
    id: 'a',
    tag: '(a) Even + Even',
    pairs: [
      [12, 6],
      [4, 8],
      [10, 14],
      [22, 16],
      [30, 50],
    ],
    expectedParity: 'even',
    explain: '0 lonely dots + 0 lonely dots = 0 lonely dots → Always Even!',
  },
  {
    id: 'b',
    tag: '(b) Odd + Odd',
    pairs: [
      [13, 9],
      [5, 7],
      [11, 15],
      [21, 33],
      [19, 25],
    ],
    expectedParity: 'even',
    explain: '1 lonely dot + 1 lonely dot pair up = New Buddy Pair → Always Even!',
  },
  {
    id: 'c',
    tag: '(c) Odd + Even',
    pairs: [
      [7, 12],
      [3, 8],
      [11, 20],
      [15, 16],
      [25, 14],
    ],
    expectedParity: 'odd',
    explain: '1 lonely dot + 0 lonely dots = 1 lonely dot left → Always Odd!',
  },
];

const PairedDotsVisual: React.FC<{ baseCount: number; addedTwo: boolean }> = ({ baseCount, addedTwo }) => {
  const total = baseCount + (addedTwo ? 2 : 0);
  const topCount = Math.ceil(total / 2);
  const botCount = Math.floor(total / 2);
  const isOdd = total % 2 === 1;

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="flex items-center gap-1.5">
        {Array.from({ length: topCount }, (_, i) => {
          const isNew = addedTwo && i === topCount - 1 && !isOdd;
          const isNewOdd = addedTwo && i === topCount - 2 && isOdd;
          const isLonely = isOdd && i === topCount - 1;
          return (
            <motion.span
              key={`t-${i}`}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              className={`w-7 h-7 rounded-full border-2 inline-flex items-center justify-center text-xs font-bold ${
                isLonely
                  ? 'bg-rose-500 border-rose-700 text-white ring-2 ring-rose-200'
                  : isNew || isNewOdd
                    ? 'bg-amber-400 border-amber-600 text-amber-950'
                    : 'bg-sky-300 border-sky-700 text-sky-950'
              }`}
            >
              {isLonely ? '1' : ''}
            </motion.span>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 self-start">
        {Array.from({ length: botCount }, (_, i) => {
          const isNew = addedTwo && i === botCount - 1;
          return (
            <motion.span
              key={`b-${i}`}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              className={`w-7 h-7 rounded-full border-2 inline-block ${
                isNew ? 'bg-amber-400 border-amber-600' : 'bg-sky-300 border-sky-700'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};

interface RuleDemoCase {
  id: 'a' | 'b' | 'c';
  tag: string;
  a: number;
  b: number;
  expectedParity: 'even' | 'odd';
  title: { en: string; hi: string; gu: string };
  setupMsg: { en: string; hi: string; gu: string };
  mergedMsg: { en: string; hi: string; gu: string };
  ruleBadge: { en: string; hi: string; gu: string };
}

const RULE_DEMO_CASES: RuleDemoCase[] = [
  {
    id: 'a',
    tag: '(a) Even + Even',
    a: 12,
    b: 6,
    expectedParity: 'even',
    title: {
      en: 'Even + Even: 12 + 6',
      hi: 'सम + सम: 12 + 6',
      gu: 'બેકી + બેકી: 12 + 6',
    },
    setupMsg: {
      en: '12 has 6 full pairs (0 lonely) and 6 has 3 full pairs (0 lonely).',
      hi: '12 में 6 पूरी जोड़ियाँ (0 अकेले) और 6 में 3 पूरी जोड़ियाँ (0 अकेले) हैं।',
      gu: '12 માં 6 પૂરી જોડી (0 એકલા) અને 6 માં 3 પૂરી જોડી (0 એકલા) છે.',
    },
    mergedMsg: {
      en: '0 lonely + 0 lonely = 9 clean pairs and 0 lonely dots left!',
      hi: '0 अकेले + 0 अकेले = 9 पूरी जोड़ियाँ, कोई अकेला बिंदु नहीं बचा!',
      gu: '0 એકલા + 0 એકલા = 9 પૂરી જોડી, કોઈ એકલું ટપકું ન બચ્યું!',
    },
    ruleBadge: {
      en: 'Even + Even = Even',
      hi: 'सम + सम = सम',
      gu: 'બેકી + બેકી = બેકી',
    },
  },
  {
    id: 'b',
    tag: '(b) Odd + Odd',
    a: 13,
    b: 9,
    expectedParity: 'even',
    title: {
      en: 'Odd + Odd: 13 + 9',
      hi: 'विषम + विषम: 13 + 9',
      gu: 'એકી + એકી: 13 + 9',
    },
    setupMsg: {
      en: '13 has 6 pairs + 1 lonely dot, and 9 has 4 pairs + 1 lonely dot.',
      hi: '13 में 6 जोड़ियाँ + 1 अकेला बिंदु है, और 9 में 4 जोड़ियाँ + 1 अकेला बिंदु है।',
      gu: '13 માં 6 જોડી + 1 એકલું ટપકું છે, અને 9 માં 4 જોડી + 1 એકલું ટપકું છે.',
    },
    mergedMsg: {
      en: 'The 2 lonely dots join together to form a New Buddy Pair! 0 lonely left!',
      hi: 'दोनों 1-1 अकेले बिंदु मिलकर एक नई जोड़ी बना लेते हैं! अब कोई अकेला नहीं!',
      gu: 'બંને 1-1 એકલા ટપકા મળીને નવી જોડી બનાવે છે! હવે કોઈ એકલું નથી!',
    },
    ruleBadge: {
      en: 'Odd + Odd = Even',
      hi: 'विषम + विषम = सम',
      gu: 'એકી + એકી = બેકી',
    },
  },
  {
    id: 'c',
    tag: '(c) Odd + Even',
    a: 7,
    b: 12,
    expectedParity: 'odd',
    title: {
      en: 'Odd + Even: 7 + 12',
      hi: 'विषम + सम: 7 + 12',
      gu: 'એકી + બેકી: 7 + 12',
    },
    setupMsg: {
      en: '7 has 3 pairs + 1 lonely dot, while 12 has 6 pairs (0 lonely).',
      hi: '7 में 3 जोड़ियाँ + 1 अकेला बिंदु है, जबकि 12 में 6 जोड़ियाँ (0 अकेले) हैं।',
      gu: '7 માં 3 જોડી + 1 એકલું ટપકું છે, જ્યારે 12 માં 6 જોડી (0 એકલા) છે.',
    },
    mergedMsg: {
      en: '1 lonely dot has no partner to pair with — 1 lonely dot stays unpaired!',
      hi: 'इस 1 अकेले बिंदु को कोई साथी नहीं मिला — 1 अकेला बिंदु बचा रहता है!',
      gu: 'આ 1 એકલા ટપકાને કોઈ સાથી ન મળ્યો — 1 એકલું ટપકું રહી જાય છે!',
    },
    ruleBadge: {
      en: 'Odd + Even = Odd',
      hi: 'विषम + सम = विषम',
      gu: 'એકી + બેકી = એકી',
    },
  },
];

const BuddyPairMergeStage: React.FC<{
  demo: RuleDemoCase;
  merged: boolean;
}> = ({ demo, merged }) => {
  const { tr } = useI18n();
  const pairsA = Math.floor(demo.a / 2);
  const oddA = demo.a % 2 === 1;
  const pairsB = Math.floor(demo.b / 2);
  const oddB = demo.b % 2 === 1;

  const renderPairCol = (
    keyId: string,
    colorCls: string,
  ) => (
    <div key={keyId} className="flex flex-col items-center gap-1.5">
      <motion.span
        layoutId={`${demo.id}-${keyId}-t`}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        className={`w-7 h-7 rounded-full border-2 inline-block ${colorCls}`}
      />
      <motion.span
        layoutId={`${demo.id}-${keyId}-b`}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        className={`w-7 h-7 rounded-full border-2 inline-block ${colorCls}`}
      />
    </div>
  );

  const renderLonelyCol = (who: 'a' | 'b') => (
    <div key={`lonely-${who}`} className="flex flex-col items-center gap-1.5">
      <motion.span
        layoutId={`${demo.id}-lonely-${who}`}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="w-7 h-7 rounded-full border-2 bg-rose-500 border-rose-700 text-white text-xs font-bold inline-flex items-center justify-center ring-2 ring-rose-200"
      >
        1
      </motion.span>
      <span className="w-7 h-7 rounded-full border-2 border-dashed border-rose-300 bg-rose-50/50 inline-block" />
    </div>
  );

  return (
    <LayoutGroup id={`buddy-${demo.id}`}>
      <div className="w-full max-w-4xl flex flex-col items-center justify-center gap-5">
        {/* Big Equation Display */}
        <div className="flex items-center justify-center gap-3 text-4xl font-bold tabular-nums">
          <span className="px-4 py-1.5 rounded-2xl bg-sky-100 text-sky-950">{demo.a}</span>
          <span className="text-slate-600">+</span>
          <span className="px-4 py-1.5 rounded-2xl bg-indigo-100 text-indigo-950">{demo.b}</span>
          <span className="text-slate-600">=</span>
          <motion.span
            key={`${demo.id}-${merged}`}
            initial={{ scale: 0.85, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`px-5 py-1.5 rounded-2xl min-w-[82px] text-center ${
              !merged
                ? 'bg-slate-200 text-slate-600'
                : demo.expectedParity === 'even'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-rose-600 text-white'
            }`}
          >
            {merged ? demo.a + demo.b : '?'}
          </motion.span>
        </div>

        {/* Animated Dot Pairs Stage */}
        {!merged ? (
          <div className="flex items-center justify-center gap-6 py-4 px-6 rounded-3xl bg-white/90 border border-slate-200 shadow-xs">
            {/* Group A */}
            <div className="flex flex-col items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: pairsA }, (_, i) =>
                  renderPairCol(`a-${i}`, 'bg-sky-300 border-sky-700')
                )}
                {oddA && renderLonelyCol('a')}
              </div>
              <span className="text-sm font-semibold text-slate-600 tabular-nums">
                {demo.a}: {pairsA} {tr('pairs', 'जोड़ियाँ', 'જોડી')}{oddA ? ` + 1 ${tr('lonely', 'अकेला', 'એકલું')}` : ''}
              </span>
            </div>

            <span className="text-4xl font-bold text-blue-600 mb-5">+</span>

            {/* Group B */}
            <div className="flex flex-col items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: pairsB }, (_, i) =>
                  renderPairCol(`b-${i}`, 'bg-indigo-300 border-indigo-700')
                )}
                {oddB && renderLonelyCol('b')}
              </div>
              <span className="text-sm font-semibold text-slate-600 tabular-nums">
                {demo.b}: {pairsB} {tr('pairs', 'जोड़ियाँ', 'જોડી')}{oddB ? ` + 1 ${tr('lonely', 'अकेला', 'એકલું')}` : ''}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-4 px-7 rounded-3xl bg-white/95 border-2 border-slate-200 shadow-xs">
            <div className="flex items-center justify-center gap-1.5">
              {Array.from({ length: pairsA }, (_, i) =>
                renderPairCol(`a-${i}`, 'bg-sky-300 border-sky-700')
              )}
              {Array.from({ length: pairsB }, (_, i) =>
                renderPairCol(`b-${i}`, 'bg-indigo-300 border-indigo-700')
              )}
              {oddA && oddB && (
                <div className="flex flex-col items-center gap-1.5 px-1.5 py-1 -my-1 rounded-2xl bg-emerald-100 border-2 border-emerald-500">
                  <motion.span
                    layoutId={`${demo.id}-lonely-a`}
                    transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                    className="w-7 h-7 rounded-full border-2 bg-amber-400 border-amber-700 text-amber-950 text-xs font-bold inline-flex items-center justify-center"
                  >
                    1
                  </motion.span>
                  <motion.span
                    layoutId={`${demo.id}-lonely-b`}
                    transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                    className="w-7 h-7 rounded-full border-2 bg-amber-400 border-amber-700 text-amber-950 text-xs font-bold inline-flex items-center justify-center"
                  >
                    1
                  </motion.span>
                </div>
              )}
              {oddA && !oddB && renderLonelyCol('a')}
              {!oddA && oddB && renderLonelyCol('b')}
            </div>

            <div className="text-sm font-bold tabular-nums">
              {oddA && oddB ? (
                <span className="text-emerald-700">
                  {tr('1 lonely + 1 lonely joined → New Buddy Pair! (0 lonely left)', '1 अकेला + 1 अकेला मिले → नई जोड़ी बनी! (0 अकेले बचे)', '1 એકલું + 1 એકલું મળ્યું → નવી જોડી બની! (0 એકલા બાકી)')}
                </span>
              ) : oddA || oddB ? (
                <span className="text-rose-700">
                  {tr(`${pairsA + pairsB} pairs + 1 lonely dot left over`, `${pairsA + pairsB} जोड़ियाँ + 1 अकेला बिंदु बचा`, `${pairsA + pairsB} જોડી + 1 એકલું ટપકું બાકી`)}
                </span>
              ) : (
                <span className="text-emerald-700">
                  {tr(`${pairsA + pairsB} clean pairs · 0 lonely dots`, `${pairsA + pairsB} पूरी जोड़ियाँ · 0 अकेले बिंदु`, `${pairsA + pairsB} પૂરી જોડી · 0 એકલા ટપકાં`)}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </LayoutGroup>
  );
};

const TOTAL_SLIDES = 5;

export const Page12: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { lang, tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [circledIds, setCircledIds] = useState<string[]>([]);
  const [q1Checked, setQ1Checked] = useState(false);
  const [highlightLastDigit, setHighlightLastDigit] = useState(true);

  const [add2To18, setAdd2To18] = useState(false);
  const [add2To23, setAdd2To23] = useState(false);

  const [handshakeStep, setHandshakeStep] = useState(0);

  const [q3CaseIdx, setQ3CaseIdx] = useState(0);
  const [revealedPairsMap, setRevealedPairsMap] = useState<Record<string, number>>({ a: 1, b: 1, c: 1 });
  const [q3ParityPick, setQ3ParityPick] = useState<Record<string, 'even' | 'odd' | null>>({});
  const [q3CheckedMap, setQ3CheckedMap] = useState<Record<string, boolean>>({});

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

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
    if (stage === 4 && (curQ3Right || allQ3Solved)) {
      markCompleted('page-12');
    }
  }, [stage, curQ3Right, allQ3Solved, markCompleted]);

  const curRuleIdx = Math.min(Math.floor(handshakeStep / 2), RULE_DEMO_CASES.length - 1);
  const curRuleDemo = RULE_DEMO_CASES[curRuleIdx];
  const curRuleMerged = handshakeStep % 2 === 1;

  const clueText =
    stage === 1
      ? tr('A number is even if its last digit is 0, 2, 4, 6, or 8!', 'कोई संख्या सम (Even) तभी होती है जब उसका आखिरी अंक 0, 2, 4, 6 या 8 हो!', 'છેલ્લો અંક 0, 2, 4, 6 કે 8 હોય તો જ તે બેકી (Even) સંખ્યા કહેવાય!')
      : stage === 2
        ? tr('Adding 2 adds 1 new buddy pair: 18+2=20 stays Even, 23+2=25 stays Odd!', '2 जोड़ने से 1 नई जोड़ी जुड़ती है — सम सम रहता है और विषम विषम रहता है!', '2 ઉમેરવાથી 1 નવી જોડી ઉમેરાય — બેકી બેકી રહે અને એકી એકી રહે!')
        : stage === 3
          ? pick(lang, curRuleDemo.mergedMsg.en, curRuleDemo.mergedMsg.hi, curRuleDemo.mergedMsg.gu)
          : curCase.explain;

  const answerText =
    stage === 1
      ? '498, 724, 100, 846, 222'
      : stage === 2
        ? '18 → 20 (Even) | 23 → 25 (Odd)'
        : stage === 3
          ? `${curRuleDemo.a} + ${curRuleDemo.b} = ${curRuleDemo.a + curRuleDemo.b} (${pick(lang, curRuleDemo.ruleBadge.en, curRuleDemo.ruleBadge.hi, curRuleDemo.ruleBadge.gu)})`
          : `${curCase.tag}: Always ${curCase.expectedParity === 'even' ? 'Even' : 'Odd'}`;

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-12');
      nextTopic();
    }
  };

  const backSlide = () => {
    if (stage === 3 && handshakeStep > 0) {
      setHandshakeStep((s) => s - 1);
      return;
    }
    if (stage === 4 && q3CaseIdx > 0) {
      setQ3CaseIdx((i) => i - 1);
      return;
    }
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const canCheckQ3 = stage === 4 && curParityPick !== null && !isCurQ3Checked;

  const handleDockAction = () => {
    if (stage === 3 && handshakeStep < 5) {
      setHandshakeStep((s) => s + 1);
      return;
    }
    if (stage === 4) {
      if (canCheckQ3) {
        setQ3CheckedMap((p) => ({ ...p, [curCase.id]: true }));
        return;
      }
      if (q3CaseIdx < Q3_CASES.length - 1) {
        setQ3CaseIdx((i) => i + 1);
        return;
      }
    }
    nextSlide();
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 0) {
      setCircledIds([]);
      setQ1Checked(false);
      setAdd2To18(false);
      setAdd2To23(false);
      setHandshakeStep(0);
      setQ3CaseIdx(0);
      setRevealedPairsMap({ a: 1, b: 1, c: 1 });
      setQ3ParityPick({});
      setQ3CheckedMap({});
      setVisitedSlides([1]);
    } else if (stage === 1) {
      setQ1Checked(false);
      setCircledIds([]);
    } else if (stage === 2) {
      setAdd2To18(false);
      setAdd2To23(false);
    } else if (stage === 3) {
      setHandshakeStep(0);
    } else {
      setQ3CheckedMap((p) => ({ ...p, [curCase.id]: false }));
      setQ3ParityPick((p) => ({ ...p, [curCase.id]: null }));
      setRevealedPairsMap((p) => ({ ...p, [curCase.id]: 1 }));
    }
  };

  const partLabel =
    stage === 0
      ? tr('Introduction', 'परिचय', 'પરિચય')
      : stage === 1
        ? 'Q1 · Even Numbers'
        : stage === 2
          ? 'Q2 · Add +2 Dots'
          : stage === 3
            ? `Q3 · ${curRuleDemo.tag}`
            : `Q3 ${curCase.tag}`;

  const dockActionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : stage === 3 && handshakeStep < 5
        ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
        : canCheckQ3
          ? tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')
          : stage === 4 && q3CaseIdx < Q3_CASES.length - 1
            ? tr('Next Case', 'अगला भाग', 'આગળનો ભાગ')
            : stage === TOTAL_SLIDES - 1
              ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
              : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const dockStatus: 'ready' | 'success' | 'info' | 'warning' =
    (stage === 1 && q1Solved) ||
    (stage === 2 && add2To18 && add2To23) ||
    (stage === 3 && handshakeStep === 5) ||
    (stage === 4 && curQ3Right)
      ? 'success'
      : (stage === 1 && q1Checked && !q1Solved) || (stage === 4 && isCurQ3Checked && !curQ3Right)
        ? 'warning'
        : 'info';

  const dockFeedback =
    stage === 0
      ? tr('Learn how buddy pairs reveal even and odd patterns in sums.', 'जानें कि जोड़ियाँ जोड़ते समय सम और विषम पैटर्न कैसे बनाती हैं।', 'જોડીઓ ઉમેરતી વખતે બેકી અને એકી પેટર્ન કેવી રીતે બને તે શીખો.')
      : stage === 1
        ? q1Solved
          ? tr('All 5 even numbers circled! Every even number ends in 0, 2, 4, 6, or 8.', 'सभी 5 सम संख्याएँ सही चुनीं!', 'બધી 5 બેકી સંખ્યાઓ સાચી પસંદ કરી!')
          : tr('Look only at the last digit: 0, 2, 4, 6, 8 = Even.', 'केवल आखिरी अंक देखें: 0, 2, 4, 6, 8 = सम।', 'ફક્ત છેલ્લો અંક જુઓ: 0, 2, 4, 6, 8 = બેકી.')
        : stage === 2
          ? tr('Adding +2 adds one complete pair — Even stays Even and Odd stays Odd.', '+2 जोड़ने से एक पूरी जोड़ी जुड़ती है — सम सम और विषम विषम रहता है।', '+2 ઉમેરવાથી 1 પૂરી જોડી વધે છે.')
          : stage === 3
            ? curRuleMerged
              ? pick(lang, curRuleDemo.mergedMsg.en, curRuleDemo.mergedMsg.hi, curRuleDemo.mergedMsg.gu)
              : pick(lang, curRuleDemo.setupMsg.en, curRuleDemo.setupMsg.hi, curRuleDemo.setupMsg.gu)
            : curQ3Right
              ? curCase.explain
              : tr('Try up to 5 pairs and predict whether the sum is Always Even or Always Odd.', '5 जोड़ियाँ आज़माएँ और तय करें कि जोड़ हमेशा सम है या विषम।', '5 જોડી ચકાસી નક્કી કરો કે સરવાળો હંમેશા બેકી છે કે એકી.');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={tr('Even and Odd Numbers', 'सम और विषम संख्याएँ', 'બેકી અને એકી સંખ્યાઓ')}
        partLabel={partLabel}
        subtitle={tr('Book p. 54', 'पृष्ठ 54', 'પાનું 54')}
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
          headline={tr('Even & Odd Numbers — Buddy Pairs!', 'सम और विषम संख्याएँ — जोड़ी का खेल!', 'બેકી અને એકી સંખ્યાઓ — જોડીની રમત!')}
          body={tr(
            'Arrange numbers into buddy pairs! Discover why adding 2 keeps a number even or odd, and what happens when we add Even + Even, Odd + Odd, or Odd + Even.',
            'संख्याओं की जोड़ियाँ बनाएँ! जानें कि 2 जोड़ने पर क्या होता है और सम + सम, विषम + विषम, तथा विषम + सम के जोड़ से क्या मिलता है।',
            'સંખ્યાઓની જોડીઓ બનાવો! જાણો કે 2 ઉમેરતાં શું થાય અને બેકી + બેકી, એકી + એકી તથા એકી + બેકીનો સરવાળો શું આવે.'
          )}
        />
      )}

      {stage === 1 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-end gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setHighlightLastDigit((h) => !h)}
              className="px-4 py-1.5 rounded-full text-sm font-semibold border bg-amber-100 border-amber-300 text-amber-950 cursor-pointer shrink-0"
            >
              {highlightLastDigit
                ? tr('Hide Last Digit Guide', 'हाइलाइट हटाएँ', 'હાઇલાઇટ છુપાવો')
                : tr('Highlight Last Digit', 'आखिरी अंक दिखाएँ', 'છેલ્લો અંક બતાવો')}
            </button>
          </div>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-4">
            <QuestionHeader centered>
              {tr('Q1. Circle all the even numbers in the following:', 'प्र.1 निम्नलिखित में सभी सम (Even) संख्याओं पर गोला लगाएँ:', 'પ્ર.1 નીચેનામાંથી બધી બેકી (Even) સંખ્યાઓ પસંદ કરો:')}
            </QuestionHeader>

            <div className="flex items-center gap-3">
              <span className="px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-base font-semibold">
                {tr('Even ends in: 0, 2, 4, 6, 8', 'सम आखिरी अंक: 0, 2, 4, 6, 8', 'બેકી છેલ્લો અંક: 0, 2, 4, 6, 8')}
              </span>
              <span className="px-4 py-1.5 rounded-full bg-rose-100 text-rose-900 text-base font-semibold">
                {tr('Odd ends in: 1, 3, 5, 7, 9', 'विषम आखिरी अंक: 1, 3, 5, 7, 9', 'એકી છેલ્લો અંક: 1, 3, 5, 7, 9')}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-3.5 w-full max-w-3xl">
              {Q1_NUMBERS.map((item) => {
                const selected = circledIds.includes(item.id);
                const s = item.val.toLocaleString();
                const head = s.slice(0, -1);
                const tail = s.slice(-1);

                let cls = 'bg-white border-slate-300 text-slate-900 hover:border-blue-400';
                if (selected && !q1Checked) {
                  cls = 'bg-sky-50 border-blue-600 text-blue-900 ring-2 ring-blue-100';
                } else if (q1Checked) {
                  if (selected && item.even) cls = 'bg-emerald-50 border-emerald-600 text-emerald-900 ring-2 ring-emerald-100';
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
                    className={`py-3 px-3 rounded-full border-2 text-2xl font-bold tabular-nums cursor-pointer flex items-center justify-center gap-1 transition-colors ${cls}`}
                  >
                    <span className="text-sm font-semibold text-slate-400 mr-1">({item.id})</span>
                    <span>{head}</span>
                    <span className={highlightLastDigit ? 'text-blue-700 underline decoration-amber-400 decoration-3 underline-offset-4' : ''}>
                      {tail}
                    </span>
                    {q1Checked && selected && (item.even ? <Check size={16} className="text-emerald-600 ml-1" /> : <X size={16} className="text-rose-600 ml-1" />)}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              {circledIds.length > 0 && !q1Solved && (
                <button
                  type="button"
                  onClick={() => setQ1Checked(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold cursor-pointer"
                >
                  <Check size={17} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                </button>
              )}
              {(circledIds.length > 0 || q1Checked) && (
                <button
                  type="button"
                  onClick={() => {
                    setQ1Checked(false);
                    setCircledIds([]);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-slate-300 text-slate-700 text-base font-semibold cursor-pointer"
                >
                  <RotateCcw size={15} /> {tr('Clear', 'साफ़ करें', 'સાફ કરો')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <QuestionHeader>
            {tr(
              'Q2. Arrange 18 and 23 in pairs of dots. Add 2 more dots to each — does Even or Odd stay the same?',
              'प्र.2 18 और 23 को बिंदुओं की जोड़ियों में सजाएँ। प्रत्येक में 2 बिंदु और जोड़ें — क्या सम और विषम बदलता है?',
              'પ્ર.2 18 અને 23 ને ટપકાંની જોડીમાં ગોઠવો. દરેકમાં 2 ટપકાં ઉમેરો — શું બેકી કે એકી બદલાય છે?'
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 w-full max-w-4xl mx-auto">
            <div className="w-full p-4 rounded-2xl bg-sky-50/80 border border-sky-200 flex items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xl font-bold text-slate-900 tabular-nums">
                  {add2To18 ? '18 + 2 = 20 (Even ✓)' : '18 (9 clean pairs)'}
                </div>
                <PairedDotsVisual baseCount={18} addedTwo={add2To18} />
              </div>
              <button
                type="button"
                onClick={() => setAdd2To18((s) => !s)}
                className={`px-5 py-2.5 rounded-full text-base font-semibold border cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                  add2To18
                    ? 'bg-amber-400 border-amber-500 text-amber-950'
                    : 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <Plus size={16} /> {add2To18 ? tr('Reset 18', '18 रीसेट', '18 રીસેટ') : tr('Add +2 Dots', '+2 बिंदु जोड़ें', '+2 ટપકાં ઉમેરો')}
              </button>
            </div>

            <div className="w-full p-4 rounded-2xl bg-rose-50/75 border border-rose-200 flex items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xl font-bold text-slate-900 tabular-nums">
                  {add2To23 ? '23 + 2 = 25 (Still 1 lonely dot → Odd ✓)' : '23 (11 pairs + 1 lonely dot)'}
                </div>
                <PairedDotsVisual baseCount={23} addedTwo={add2To23} />
              </div>
              <button
                type="button"
                onClick={() => setAdd2To23((s) => !s)}
                className={`px-5 py-2.5 rounded-full text-base font-semibold border cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                  add2To23
                    ? 'bg-amber-400 border-amber-500 text-amber-950'
                    : 'bg-rose-600 border-rose-600 text-white hover:bg-rose-700'
                }`}
              >
                <Plus size={16} /> {add2To23 ? tr('Reset 23', '23 रीसेट', '23 રીસેટ') : tr('Add +2 Dots', '+2 बिंदु जोड़ें', '+2 ટપકાં ઉમેરો')}
              </button>
            </div>
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 py-1">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {pick(lang, curRuleDemo.title.en, curRuleDemo.title.hi, curRuleDemo.title.gu)}
            </QuestionHeader>
            <span className="text-sm font-semibold text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
              {tr(`Step ${handshakeStep + 1} of 6`, `चरण ${handshakeStep + 1} / 6`, `પગલું ${handshakeStep + 1} / 6`)}
            </span>
          </div>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              {RULE_DEMO_CASES.map((rc, idx) => {
                const isActive = idx === curRuleIdx;
                const isVisitedDone = handshakeStep > idx * 2 + 1;
                return (
                  <button
                    key={rc.id}
                    type="button"
                    onClick={() => setHandshakeStep(idx * 2)}
                    className={`px-3.5 py-1.5 rounded-full text-sm font-semibold border cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                      isActive
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : isVisitedDone
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {rc.tag}
                    {isVisitedDone && <Check size={13} />}
                  </button>
                );
              })}
            </div>
            <StepDots total={6} current={handshakeStep} onSelect={setHandshakeStep} />
          </div>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-4">
            <BuddyPairMergeStage demo={curRuleDemo} merged={curRuleMerged} />

            {/* Single Clean Explanation Callout Card */}
            {curRuleMerged ? (
              <div
                className={`w-full max-w-2xl rounded-2xl px-5 py-3.5 shadow-xs flex items-center justify-between gap-4 border ${
                  curRuleDemo.expectedParity === 'even'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : 'bg-rose-50 border-rose-400 text-rose-950'
                }`}
              >
                <span className="text-lg font-bold">
                  {pick(lang, curRuleDemo.mergedMsg.en, curRuleDemo.mergedMsg.hi, curRuleDemo.mergedMsg.gu)}
                </span>
                <span
                  className={`px-3.5 py-1.5 rounded-xl text-white text-base font-bold whitespace-nowrap shrink-0 ${
                    curRuleDemo.expectedParity === 'even' ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}
                >
                  {pick(lang, curRuleDemo.ruleBadge.en, curRuleDemo.ruleBadge.hi, curRuleDemo.ruleBadge.gu)}
                </span>
              </div>
            ) : (
              <div className="w-full max-w-2xl bg-white/95 border border-slate-200 rounded-2xl px-5 py-3.5 shadow-xs flex items-center justify-between gap-4">
                <span className="text-lg font-semibold text-slate-900">
                  {pick(lang, curRuleDemo.setupMsg.en, curRuleDemo.setupMsg.hi, curRuleDemo.setupMsg.gu)}
                </span>
                <span className="px-3.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-base font-bold whitespace-nowrap shrink-0 tabular-nums">
                  {curRuleDemo.a} + {curRuleDemo.b}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-end gap-4 shrink-0">
            <div className="flex gap-2 shrink-0">
              {Q3_CASES.map((c, idx) => {
                const ok = q3CheckedMap[c.id] && q3ParityPick[c.id] === c.expectedParity;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setQ3CaseIdx(idx)}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold border cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                      idx === q3CaseIdx
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : ok
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {c.tag} {ok && <Check size={14} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-4">
            <QuestionHeader centered>
              {tr(`Q3 ${curCase.tag}: Test 5 pairs and predict whether the sum is always even or odd:`, `प्र.3 ${curCase.tag}: 5 जोड़ियाँ जोड़कर नियम खोजें:`, `પ્ર.3 ${curCase.tag}: 5 જોડી તપાસી નિયમ શોધો:`)}
            </QuestionHeader>

            <div className="flex flex-wrap justify-center gap-3 w-full max-w-4xl">
              {curCase.pairs.slice(0, curRevealedCount).map(([x, y], i) => (
                <div
                  key={i}
                  className="px-5 py-3 rounded-2xl bg-white/85 border border-slate-200 text-2xl font-bold text-slate-900 tabular-nums"
                >
                  {x} + {y} = <span className="text-blue-700">{x + y}</span>
                </div>
              ))}

              {curRevealedCount < 5 && (
                <button
                  type="button"
                  onClick={() =>
                    setRevealedPairsMap((p) => ({
                      ...p,
                      [curCase.id]: Math.min(5, curRevealedCount + 1),
                    }))
                  }
                  className="px-5 py-3 rounded-2xl border-2 border-dashed border-blue-400 bg-blue-50/70 hover:bg-blue-100 text-blue-800 font-semibold text-lg inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus size={18} /> {tr(`Try Pair #${curRevealedCount + 1}`, `जोड़ी #${curRevealedCount + 1} देखें`, `જોડી #${curRevealedCount + 1} જુઓ`)}
                </button>
              )}
            </div>

            <div className="flex items-center justify-center gap-3">
              <span className="text-lg font-bold text-slate-800">
                {tr('So the sum is always:', 'तो कुल जोड़ हमेशा होगा:', 'તો સરવાળો હંમેશા થશે:')}
              </span>
              {(['even', 'odd'] as const).map((opt) => {
                const sel = curParityPick === opt;
                const cls = !sel
                  ? 'bg-white border-slate-300 text-slate-800 hover:border-blue-400'
                  : !isCurQ3Checked
                    ? 'bg-blue-600 border-blue-600 text-white'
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
                    className={`px-6 py-2.5 rounded-full border-2 text-lg font-bold cursor-pointer transition-colors ${cls}`}
                  >
                    {opt === 'even' ? tr('Always Even', 'हमेशा सम (Even)', 'હંમેશા બેકી (Even)') : tr('Always Odd', 'हमेशा विषम (Odd)', 'હંમેશા એકી (Odd)')}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              {curParityPick !== null && !curQ3Right && (
                <button
                  type="button"
                  onClick={() => setQ3CheckedMap((p) => ({ ...p, [curCase.id]: true }))}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold cursor-pointer"
                >
                  <Check size={17} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                </button>
              )}
              {(curParityPick !== null || curRevealedCount > 1 || isCurQ3Checked) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-slate-300 text-slate-700 text-base font-semibold cursor-pointer"
                >
                  <RotateCcw size={15} /> {tr('Clear', 'साफ़ करें', 'સાફ કરો')}
                </button>
              )}
            </div>
          </div>
        </div>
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
