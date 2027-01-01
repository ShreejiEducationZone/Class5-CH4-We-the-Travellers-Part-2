import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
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
import { buildAddMicroSteps, WorkedAdd14View } from '../ui/WorkedAdd14Style';

interface LText {
  en: string;
  hi: string;
  gu: string;
}

interface VehicleGuess {
  type: 'bike' | 'car' | 'truck';
  question: LText;
  answer: LText;
}

const VEHICLE_GUESSES: VehicleGuess[] = [
  {
    type: 'bike',
    question: {
      en: 'Estimate how much petrol can fit in a Motorbike’s tank?',
      hi: 'अंदाज़ा लगाओ कि एक मोटरसाइकिल के टैंक में कितना पेट्रोल आ सकता है?',
      gu: 'અંદાજ લગાવો કે મોટરસાઇકલની ટાંકીમાં કેટલું પેટ્રોલ સમાઈ શકે છે?',
    },
    answer: {
      en: '5 to 15 litres',
      hi: '5 से 15 लीटर',
      gu: '5 થી 15 લિટર',
    },
  },
  {
    type: 'car',
    question: {
      en: 'Estimate how much petrol or diesel can fit in a Car’s tank?',
      hi: 'अंदाज़ा लगाओ कि एक कार के टैंक में कितना ईंधन आ सकता है?',
      gu: 'અંદાજ લગાવો કે કારની ટાંકીમાં કેટલું ઈંધણ સમાઈ શકે છે?',
    },
    answer: {
      en: '15 to 50 litres',
      hi: '15 से 50 लीटर',
      gu: '15 થી 50 લિટર',
    },
  },
  {
    type: 'truck',
    question: {
      en: 'Estimate how much fuel can fit in a Lorry or Truck’s tank?',
      hi: 'अंदाज़ा लगाओ कि एक लॉरी या ट्रक के टैंक में कितना ईंधन आ सकता है?',
      gu: 'અંદાજ લગાવો કે લોરી કે ટ્રકની ટાંકીમાં કેટલું ઈંધણ સમાઈ શકે છે?',
    },
    answer: {
      en: '150 to 500 litres',
      hi: '150 से 500 लीटर',
      gu: '150 થી 500 લિટર',
    },
  },
];

interface AddProblem {
  id: string;
  badge: LText;
  prompt: LText;
  a: number;
  b: number;
  unit: LText;
}

const ADD_PROBLEMS: AddProblem[] = [
  {
    id: 'q1',
    badge: { en: 'Q1', hi: 'प्र.1', gu: 'પ્ર.1' },
    prompt: {
      en: '1. A lorry has 28 litres of fuel in its tank. An additional 75 litres is filled. What is the total quantity of fuel in the lorry?',
      hi: '1. एक लॉरी के टैंक में 28 लीटर ईंधन है। इसमें 75 लीटर और ईंधन भरा गया। लॉरी में कुल कितना ईंधन है?',
      gu: '1. એક લોરીની ટાંકીમાં 28 લિટર ઈંધણ છે. તેમાં વધુ 75 લિટર ઈંધણ ભરવામાં આવ્યું. લોરીમાં કુલ કેટલું ઈંધણ થયું?',
    },
    a: 28,
    b: 75,
    unit: { en: 'litres', hi: 'लीटर', gu: 'લિટર' },
  },
  {
    id: 'q2',
    badge: { en: 'Q2', hi: 'प्र.2', gu: 'પ્ર.2' },
    prompt: {
      en: '2. Find the sum of 49 and 89.',
      hi: '2. 49 और 89 का जोड़ ज्ञात कीजिए।',
      gu: '2. 49 અને 89 નો સરવાળો શોધો.',
    },
    a: 49,
    b: 89,
    unit: { en: '', hi: '', gu: '' },
  },
  {
    id: 'ex1',
    badge: { en: 'Extra 1', hi: 'अतिरिक्त 1', gu: 'વધારાનો 1' },
    prompt: {
      en: 'A tourist bus had 56 litres of diesel and added 67 litres at a highway pump. Find the total fuel.',
      hi: 'एक बस में 56 लीटर डीज़ल था और 67 लीटर और भरा गया। कुल ईंधन ज्ञात करें।',
      gu: 'એક બસમાં 56 લિટર ડીઝલ હતું અને વધુ 67 લિટર ભરાયું. કુલ ઈંધણ શોધો.',
    },
    a: 56,
    b: 67,
    unit: { en: 'litres', hi: 'लीटर', gu: 'લિટર' },
  },
  {
    id: 'ex2',
    badge: { en: 'Extra 2', hi: 'अतिरिक्त 2', gu: 'વધારાનો 2' },
    prompt: {
      en: 'A van holds 78 litres and receives 46 litres from a reserve can. What is the total sum?',
      hi: 'एक वैन में 78 लीटर ईंधन है और कैन से 46 लीटर डाला गया। कुल जोड़ कितना होगा?',
      gu: 'એક વાનમાં 78 લિટર છે અને કેનમાંથી 46 લિટર ઉમેરાયું. કુલ સરવાળો કેટલો થાય?',
    },
    a: 78,
    b: 46,
    unit: { en: 'litres', hi: 'लीटर', gu: 'લિટર' },
  },
  {
    id: 'ex3',
    badge: { en: 'Extra 3', hi: 'अतिरिक्त 3', gu: 'વધારાનો 3' },
    prompt: {
      en: 'Find the sum of 39 and 85 by regrouping Ones into Tens.',
      hi: 'इकाई को दहाई में बदलकर 39 और 85 का जोड़ ज्ञात कीजिए।',
      gu: 'એકમને દશકમાં ફેરવી 39 અને 85 નો સરવાળો શોધો.',
    },
    a: 39,
    b: 85,
    unit: { en: '', hi: '', gu: '' },
  },
  {
    id: 'ex4',
    badge: { en: 'Extra 4', hi: 'अतिरिक्त 4', gu: 'વધારાનો 4' },
    prompt: {
      en: 'A jeep used 64 litres on Monday and 78 litres on Tuesday. Find the total fuel used.',
      hi: 'एक जीप में सोमवार को 64 लीटर और मंगलवार को 78 लीटर ईंधन लगा। कुल ईंधन कितना हुआ?',
      gu: 'એક જીપમાં સોમવારે 64 લિટર અને મંગળવારે 78 લિટર ઈંધણ વપરાયું. કુલ ઈંધણ શોધો.',
    },
    a: 64,
    b: 78,
    unit: { en: 'litres', hi: 'लीटर', gu: 'લિટર' },
  },
];

const LET_US_SOLVE: AddProblem[] = [
  { id: 'lus-a', badge: { en: '(a)', hi: '(a)', gu: '(a)' }, prompt: { en: 'a. 15 + 79', hi: 'a. 15 + 79', gu: 'a. 15 + 79' }, a: 15, b: 79, unit: { en: '', hi: '', gu: '' } },
  { id: 'lus-b', badge: { en: '(b)', hi: '(b)', gu: '(b)' }, prompt: { en: 'b. 46 + 99', hi: 'b. 46 + 99', gu: 'b. 46 + 99' }, a: 46, b: 99, unit: { en: '', hi: '', gu: '' } },
  { id: 'lus-c', badge: { en: '(c)', hi: '(c)', gu: '(c)' }, prompt: { en: 'c. 38 + 35', hi: 'c. 38 + 35', gu: 'c. 38 + 35' }, a: 38, b: 35, unit: { en: '', hi: '', gu: '' } },
  { id: 'lus-d', badge: { en: '(d)', hi: '(d)', gu: '(d)' }, prompt: { en: 'd. 5 + 89', hi: 'd. 5 + 89', gu: 'd. 5 + 89' }, a: 5, b: 89, unit: { en: '', hi: '', gu: '' } },
  { id: 'lus-e', badge: { en: '(e)', hi: '(e)', gu: '(e)' }, prompt: { en: 'e. 76 + 28', hi: 'e. 76 + 28', gu: 'e. 76 + 28' }, a: 76, b: 28, unit: { en: '', hi: '', gu: '' } },
  { id: 'lus-f', badge: { en: '(f)', hi: '(f)', gu: '(f)' }, prompt: { en: 'f. 69 + 20', hi: 'f. 69 + 20', gu: 'f. 69 + 20' }, a: 69, b: 20, unit: { en: '', hi: '', gu: '' } },
];

const Vehicle2DIllustration: React.FC<{ type: 'bike' | 'car' | 'truck'; filled: boolean }> = ({
  type,
  filled,
}) => (
  <div className="w-[360px] h-[235px] flex items-center justify-center shrink-0">
    {type === 'bike' && (
      <svg viewBox="0 0 360 230" className="w-full h-full drop-shadow-sm overflow-visible">
        <ellipse cx="180" cy="202" rx="135" ry="12" fill="#E2E8F0" />
        <circle cx="88" cy="162" r="38" fill="#1E293B" />
        <circle cx="88" cy="162" r="22" fill="#94A3B8" />
        <circle cx="88" cy="162" r="8" fill="#334155" />
        <circle cx="272" cy="162" r="38" fill="#1E293B" />
        <circle cx="272" cy="162" r="22" fill="#94A3B8" />
        <circle cx="272" cy="162" r="8" fill="#334155" />
        <path d="M 88 162 L 152 152 L 222 86 L 272 162" fill="none" stroke="#475569" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="64" y="138" width="66" height="12" rx="6" fill="#64748B" />
        <path d="M 86 108 Q 124 106 146 116 L 136 128 L 80 124 Z" fill="#1E293B" />
        <path d="M 222 86 L 204 62 L 184 62" fill="none" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
        <circle cx="242" cy="96" r="14" fill="#FDE047" stroke="#D97706" strokeWidth="3" />
        <path d="M 142 112 Q 168 82 212 96 L 202 128 L 146 128 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
        <defs>
          <clipPath id="bikeTankClip">
            <rect x="155" y="96" width="42" height="24" rx="6" />
          </clipPath>
        </defs>
        <rect x="155" y="96" width="42" height="24" rx="6" fill="#FFFFFF" stroke="#991B1B" strokeWidth="2" />
        <g clipPath="url(#bikeTankClip)">
          <motion.rect
            x="155"
            width="42"
            animate={{ y: filled ? 102 : 120, height: filled ? 18 : 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            fill="#F59E0B"
          />
        </g>
      </svg>
    )}
    {type === 'car' && (
      <svg viewBox="0 0 380 230" className="w-full h-full drop-shadow-sm overflow-visible">
        <ellipse cx="190" cy="198" rx="155" ry="12" fill="#E2E8F0" />
        <path
          d="M 48 158 L 54 118 Q 62 104 92 102 L 126 62 Q 140 52 172 52 L 236 52 Q 262 52 278 72 L 306 102 Q 338 106 344 128 L 344 158 Q 344 168 328 168 L 62 168 Q 48 168 48 158 Z"
          fill="#3B82F6"
          stroke="#1D4ED8"
          strokeWidth="3.5"
        />
        <path d="M 134 66 L 184 66 L 184 102 L 106 102 Z" fill="#DBEAFE" />
        <path d="M 196 66 L 246 66 L 278 102 L 196 102 Z" fill="#DBEAFE" />
        <rect x="330" y="120" width="14" height="18" rx="6" fill="#FDE047" />
        <circle cx="112" cy="168" r="29" fill="#1E293B" />
        <circle cx="112" cy="168" r="14" fill="#CBD5E1" />
        <circle cx="282" cy="168" r="29" fill="#1E293B" />
        <circle cx="282" cy="168" r="14" fill="#CBD5E1" />
        <defs>
          <clipPath id="carTankClip">
            <rect x="132" y="116" width="54" height="32" rx="8" />
          </clipPath>
        </defs>
        <rect x="132" y="116" width="54" height="32" rx="8" fill="#EFF6FF" stroke="#1E40AF" strokeWidth="2.5" />
        <g clipPath="url(#carTankClip)">
          <motion.rect
            x="132"
            width="54"
            animate={{ y: filled ? 123 : 148, height: filled ? 25 : 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            fill="#F59E0B"
          />
        </g>
      </svg>
    )}
    {type === 'truck' && (
      <svg viewBox="0 0 400 240" className="w-full h-full drop-shadow-sm overflow-visible">
        <ellipse cx="200" cy="206" rx="170" ry="12" fill="#E2E8F0" />
        <rect x="32" y="48" width="218" height="118" rx="14" fill="#0D9488" stroke="#115E59" strokeWidth="3.5" />
        <rect x="46" y="64" width="190" height="86" rx="8" fill="#14B8A6" opacity="0.45" />
        <path
          d="M 256 76 L 316 76 Q 338 76 350 98 L 364 128 L 364 166 L 256 166 Z"
          fill="#F59E0B"
          stroke="#B45309"
          strokeWidth="3.5"
        />
        <path d="M 272 88 L 318 88 L 336 118 L 272 118 Z" fill="#E0F2FE" />
        <rect x="352" y="138" width="12" height="14" rx="4" fill="#FEF08A" />
        <rect x="28" y="166" width="340" height="12" rx="6" fill="#334155" />
        {[88, 168, 312].map((wx) => (
          <g key={wx}>
            <circle cx={wx} cy="182" r="28" fill="#0F172A" />
            <circle cx={wx} cy="182" r="13" fill="#CBD5E1" />
          </g>
        ))}
        <defs>
          <clipPath id="truckTankClip">
            <rect x="200" y="130" width="50" height="32" rx="8" />
          </clipPath>
        </defs>
        <rect x="200" y="130" width="50" height="32" rx="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
        <g clipPath="url(#truckTankClip)">
          <motion.rect
            x="200"
            width="50"
            animate={{ y: filled ? 134 : 162, height: filled ? 28 : 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            fill="#F59E0B"
          />
        </g>
      </svg>
    )}
  </div>
);

const TOTAL_SLIDES = 1 + VEHICLE_GUESSES.length + ADD_PROBLEMS.length + 1; // 11

export const Page2: React.FC = () => {
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { lang, tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [vehRevealed, setVehRevealed] = useState<Record<number, boolean>>({});
  const [addSteps, setAddSteps] = useState<Record<string, number>>({});
  const [solveIdx, setSolveIdx] = useState(0);

  const goToStage = (nextStage: number) => {
    setStage(nextStage);
    setVisitedSlides((prev) => (prev.includes(nextStage + 1) ? prev : [...prev, nextStage + 1]));
  };

  const vehIdx = stage >= 1 && stage <= 3 ? stage - 1 : -1;
  const curVeh = vehIdx >= 0 ? VEHICLE_GUESSES[vehIdx] : null;
  const curVehRevealed = Boolean(vehRevealed[stage]);

  const isSolveStage = stage === TOTAL_SLIDES - 1;
  const addIdx = stage >= 4 && !isSolveStage ? stage - 4 : -1;
  const curAdd = isSolveStage ? LET_US_SOLVE[solveIdx] : addIdx >= 0 ? ADD_PROBLEMS[addIdx] : null;
  const microData = curAdd ? buildAddMicroSteps(curAdd.a, curAdd.b) : null;
  const curAddStep = curAdd ? (addSteps[curAdd.id] ?? 0) : 0;
  const curAddMaxStep = microData ? microData.steps.length - 1 : 3;
  const curMicro = microData ? microData.steps[Math.min(curAddStep, curAddMaxStep)] : null;

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
  }, [stage]);

  useEffect(() => {
    if (isSolveStage && solveIdx === LET_US_SOLVE.length - 1 && curAddStep >= curAddMaxStep) {
      markCompleted('page-2');
    }
  }, [isSolveStage, solveIdx, curAddStep, curAddMaxStep, markCompleted]);

  const clueText = curVeh
    ? pick(lang, curVeh.answer.en, curVeh.answer.hi, curVeh.answer.gu)
    : curAdd
      ? tr('Add Ones first (put ones digit below, carry 1 to Tens), then add Tens + carry!', 'पहले इकाई जोड़ें (1 दहाई में ले जाएँ), फिर दहाई + हासिल जोड़ें!', 'પહેલાં એકમ ઉમેરો (1 દશકમાં લઈ જાઓ), પછી દશક + વદ્દી ઉમેરો!')
      : '';

  const answerText = curVeh
    ? pick(lang, curVeh.answer.en, curVeh.answer.hi, curVeh.answer.gu)
    : curAdd
      ? `${curAdd.a} + ${curAdd.b} = ${curAdd.a + curAdd.b} ${pick(lang, curAdd.unit.en, curAdd.unit.hi, curAdd.unit.gu)}`.trim()
      : '';

  const nextSlide = () => {
    if (stage < TOTAL_SLIDES - 1) goToStage(stage + 1);
    else {
      markCompleted('page-2');
      nextTopic();
    }
  };

  const backSlide = () => {
    if (curAdd && curAddStep > 0) {
      setAddSteps((p) => ({ ...p, [curAdd.id]: curAddStep - 1 }));
      return;
    }
    if (isSolveStage && solveIdx > 0) {
      setSolveIdx((i) => i - 1);
      return;
    }
    if (stage > 0) goToStage(stage - 1);
    else prevTopic();
  };

  const handleDockAction = () => {
    if (stage === 0) {
      nextSlide();
      return;
    }
    if (curVeh) {
      if (!curVehRevealed) {
        setVehRevealed((p) => ({ ...p, [stage]: true }));
      } else {
        nextSlide();
      }
      return;
    }
    if (curAdd) {
      if (curAddStep < curAddMaxStep) {
        setAddSteps((p) => ({ ...p, [curAdd.id]: curAddStep + 1 }));
      } else if (isSolveStage && solveIdx < LET_US_SOLVE.length - 1) {
        setSolveIdx((i) => i + 1);
      } else {
        nextSlide();
      }
    }
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 0) {
      setVehRevealed({});
      setAddSteps({});
      setSolveIdx(0);
      setVisitedSlides([1]);
    } else if (curVeh) {
      setVehRevealed((p) => ({ ...p, [stage]: false }));
    } else if (curAdd) {
      setAddSteps((p) => ({ ...p, [curAdd.id]: 0 }));
    }
  };

  const partLabel = isSolveStage
    ? 'Let Us Solve'
    : curAdd
      ? pick(lang, curAdd.badge.en, curAdd.badge.hi, curAdd.badge.gu)
      : 'Fuel Tanks';

  const hasSubSteps =
    (curVeh && !curVehRevealed) ||
    (curAdd && (curAddStep < curAddMaxStep || (isSolveStage && solveIdx < LET_US_SOLVE.length - 1)));

  const actionLabel =
    stage === 0
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : hasSubSteps
        ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
        : stage === TOTAL_SLIDES - 1
          ? tr('Next Page', 'अगला पृष्ठ', 'આગળનું પૃષ્ઠ')
          : tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ');

  const feedbackText =
    stage === 0
      ? tr('Tap Start Activity to estimate vehicle fuel tank sizes.', 'वाहन टैंक का अनुमान लगाने के लिए गतिविधि शुरू करें।', 'વાહનની ટાંકીનું માપ અંદાજવા પ્રવૃત્તિ શરૂ કરો.')
      : curVeh
        ? curVehRevealed
          ? tr(`Tank capacity: ${pick(lang, curVeh.answer.en, curVeh.answer.hi, curVeh.answer.gu)}`, `क्षमता: ${pick(lang, curVeh.answer.en, curVeh.answer.hi, curVeh.answer.gu)}`, `ક્ષમતા: ${pick(lang, curVeh.answer.en, curVeh.answer.hi, curVeh.answer.gu)}`)
          : tr('Click the box or Next Step to reveal the fuel capacity.', 'क्षमता देखने के लिए बॉक्स या Next Step दबाएँ।', 'ક્ષમતા જોવા બોક્સ અથવા Next Step દબાવો.')
        : curMicro
          ? pick(lang, curMicro.en, curMicro.hi, curMicro.gu)
          : '';

  const isDone = Boolean((curVeh && curVehRevealed) || (curAdd && curAddStep >= curAddMaxStep));

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={isSolveStage ? 'Let Us Solve' : 'Fuel Arithmetic'}
        partLabel={partLabel}
        subtitle="Book p. 43"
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
              src={`${import.meta.env.BASE_URL}images/fuel-vehicles.jpg`}
              alt="Motorbike, Car, Truck and Train at Fuel Station"
              className="w-72 h-48 object-cover rounded-2xl border border-white/80 shadow-md"
            />
          }
          headline={tr('Fuel Arithmetic', 'ईंधन गणित', 'ઈંધણ ગણિત')}
          body={tr(
            'Different vehicles need different quantities of fuel — 5 to 15 litres for motorbikes, 15 to 50 litres for cars, 150 to 500 litres for lorries and trucks, and 5,000 litres for a train.',
            'अलग-अलग वाहनों को अलग-अलग मात्रा में ईंधन चाहिए — मोटरसाइकिल 5–15 लीटर, कार 15–50 लीटर, लॉरी/ट्रक 150–500 लीटर और ट्रेन 5,000 लीटर।',
            'અલગ-અલગ વાહનોને અલગ-અલગ ઈંધણ જોઈએ — મોટરસાઇકલ 5–15 લિટર, કાર 15–50 લિટર, લોરી/ટ્રક 150–500 લિટર અને ટ્રેન 5,000 લિટર.'
          )}
        />
      )}

      {curVeh && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <QuestionHeader>
            {pick(lang, curVeh.question.en, curVeh.question.hi, curVeh.question.gu)}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-14 px-6">
            <Vehicle2DIllustration type={curVeh.type} filled={curVehRevealed} />

            <button
              type="button"
              onClick={() => setVehRevealed((p) => ({ ...p, [stage]: true }))}
              className={`min-w-[300px] px-8 py-6 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                curVehRevealed
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                  : 'bg-white/90 border-dashed border-slate-400 hover:border-blue-500 text-slate-500'
              }`}
            >
              <div className="text-base font-medium text-slate-600 mb-1.5">
                {tr('Typical Tank Capacity', 'टैंक की अनुमानित क्षमता', 'ટાંકીની અંદાજિત ક્ષમતા')}
              </div>
              <div className="text-3xl font-bold tabular-nums">
                {curVehRevealed
                  ? pick(lang, curVeh.answer.en, curVeh.answer.hi, curVeh.answer.gu)
                  : `? ${tr('litres (click to reveal)', 'लीटर (देखने के लिए क्लिक करें)', 'લિટર (જોવા ક્લિક કરો)')}`}
              </div>
            </button>
          </div>
        </div>
      )}

      {curAdd && microData && curMicro && (
        <div className="flex-1 min-h-0 flex flex-col justify-between py-1">
          <div className="flex items-center justify-between gap-4">
            <QuestionHeader>
              {isSolveStage
                ? tr(
                    `Let Us Solve ${curAdd.prompt.en}: Add ${curAdd.a} + ${curAdd.b}`,
                    `आओ हल करें ${curAdd.prompt.hi}: जोड़ें ${curAdd.a} + ${curAdd.b}`,
                    `ચાલો ઉકેલીએ ${curAdd.prompt.gu}: ઉમેરો ${curAdd.a} + ${curAdd.b}`
                  )
                : pick(lang, curAdd.prompt.en, curAdd.prompt.hi, curAdd.prompt.gu)}
            </QuestionHeader>
            <span className="text-sm font-semibold text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
              {tr(`Step ${curAddStep} of ${curAddMaxStep}`, `चरण ${curAddStep} / ${curAddMaxStep}`, `પગલું ${curAddStep} / ${curAddMaxStep}`)}
            </span>
          </div>

          {isSolveStage && (
            <div className="flex items-center justify-center gap-2 pt-1">
              <StepDots total={LET_US_SOLVE.length} current={solveIdx} onSelect={setSolveIdx} />
              <div className="flex items-center gap-1.5 ml-3">
                {LET_US_SOLVE.map((item, idx) => {
                  const itemMax = buildAddMicroSteps(item.a, item.b).steps.length - 1;
                  const done = (addSteps[item.id] ?? 0) >= itemMax;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSolveIdx(idx)}
                      className={`px-3 py-1 rounded-full text-sm font-semibold border tabular-nums cursor-pointer inline-flex items-center gap-1 transition-colors ${
                        idx === solveIdx
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : done
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      ({String.fromCharCode(97 + idx)}) {item.a}+{item.b}
                      {done && <Check size={13} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <WorkedAdd14View
            idKey={curAdd.id}
            a={curAdd.a}
            b={curAdd.b}
            model={microData}
            step={curAddStep}
            solvedText={`${curAdd.a} + ${curAdd.b} = ${curAdd.a + curAdd.b} ${pick(lang, curAdd.unit.en, curAdd.unit.hi, curAdd.unit.gu)}`.trim()}
          />
        </div>
      )}

      <BottomActionDock
        showMiniMascot={stage > 0}
        mascotMood={isDone ? 'dance' : 'curious'}
        status={isDone ? 'success' : 'info'}
        feedbackText={feedbackText}
        onPrevious={stage > 0 ? backSlide : undefined}
        actionLabel={actionLabel}
        onAction={handleDockAction}
      />
    </LessonStage>
  );
};
