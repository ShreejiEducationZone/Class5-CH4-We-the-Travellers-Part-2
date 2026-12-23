import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { pick, useI18n } from '../../i18n/useI18n';
import { Mascot3D } from '../mascot/Mascot3D';
import { StageTopBar } from '../ui/TravelVisuals';

const FADE = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: 0.25, ease: 'easeOut' as const },
};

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
      en: 'Estimate how much fuel can fit in a Big Truck / Lorry’s tank?',
      hi: 'अंदाज़ा लगाओ कि एक बड़े ट्रक / लॉरी के टैंक में कितना ईंधन आता है?',
      gu: 'અંદાજ લગાવો કે મોટા ટ્રક / લોરીની ટાંકીમાં કેટલું ઈંધણ સમાય છે?',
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
    badge: { en: 'Question 1', hi: 'प्रश्न 1', gu: 'પ્રશ્ન 1' },
    prompt: {
      en: 'A lorry has 28 litres of fuel in its tank. An additional 75 litres is filled. What is the total quantity of fuel in the lorry?',
      hi: 'एक लॉरी के टैंक में 28 लीटर ईंधन है। इसमें 75 लीटर और ईंधन भरा गया। लॉरी में कुल कितना ईंधन है?',
      gu: 'એક લોરીની ટાંકીમાં 28 લિટર ઈંધણ છે. તેમાં વધુ 75 લિટર ઈંધણ ભરવામાં આવ્યું. લોરીમાં કુલ કેટલું ઈંધણ થયું?',
    },
    a: 28,
    b: 75,
    unit: { en: 'litres', hi: 'लीटर', gu: 'લિટર' },
  },
  {
    id: 'q2',
    badge: { en: 'Question 2', hi: 'प्रश्न 2', gu: 'પ્રશ્ન 2' },
    prompt: {
      en: 'Find the sum of 49 and 89.',
      hi: '49 और 89 का जोड़ ज्ञात कीजिए।',
      gu: '49 અને 89 નો સરવાળો શોધો.',
    },
    a: 49,
    b: 89,
    unit: { en: '', hi: '', gu: '' },
  },
  {
    id: 'ex1',
    badge: { en: 'Extra Practice 1', hi: 'अतिरिक्त अभ्यास 1', gu: 'વધારાનો મહાવરો 1' },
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
    badge: { en: 'Extra Practice 2', hi: 'अतिरिक्त अभ्यास 2', gu: 'વધારાનો મહાવરો 2' },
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
    badge: { en: 'Extra Practice 3', hi: 'अतिरिक्त अभ्यास 3', gu: 'વધારાનો મહાવરો 3' },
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
    badge: { en: 'Extra Practice 4', hi: 'अतिरिक्त अभ्यास 4', gu: 'વધારાનો મહાવરો 4' },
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
  {
    id: 'lus-a',
    badge: { en: 'Let Us Solve · (a)', hi: 'आओ हल करें · (a)', gu: 'ચાલો ઉકેલીએ · (a)' },
    prompt: { en: 'Add: 15 + 79', hi: 'जोड़ें: 15 + 79', gu: 'સરવાળો કરો: 15 + 79' },
    a: 15,
    b: 79,
    unit: { en: '', hi: '', gu: '' },
  },
  {
    id: 'lus-b',
    badge: { en: 'Let Us Solve · (b)', hi: 'आओ हल करें · (b)', gu: 'ચાલો ઉકેલીએ · (b)' },
    prompt: { en: 'Add: 46 + 99', hi: 'जोड़ें: 46 + 99', gu: 'સરવાળો કરો: 46 + 99' },
    a: 46,
    b: 99,
    unit: { en: '', hi: '', gu: '' },
  },
  {
    id: 'lus-c',
    badge: { en: 'Let Us Solve · (c)', hi: 'आओ हल करें · (c)', gu: 'ચાલો ઉકેલીએ · (c)' },
    prompt: { en: 'Add: 38 + 35', hi: 'जोड़ें: 38 + 35', gu: 'સરવાળો કરો: 38 + 35' },
    a: 38,
    b: 35,
    unit: { en: '', hi: '', gu: '' },
  },
  {
    id: 'lus-d',
    badge: { en: 'Let Us Solve · (d)', hi: 'आओ हल करें · (d)', gu: 'ચાલો ઉકેલીએ · (d)' },
    prompt: { en: 'Add: 5 + 89', hi: 'जोड़ें: 5 + 89', gu: 'સરવાળો કરો: 5 + 89' },
    a: 5,
    b: 89,
    unit: { en: '', hi: '', gu: '' },
  },
  {
    id: 'lus-e',
    badge: { en: 'Let Us Solve · (e)', hi: 'आओ हल करें · (e)', gu: 'ચાલો ઉકેલીએ · (e)' },
    prompt: { en: 'Add: 76 + 28', hi: 'जोड़ें: 76 + 28', gu: 'સરવાળો કરો: 76 + 28' },
    a: 76,
    b: 28,
    unit: { en: '', hi: '', gu: '' },
  },
  {
    id: 'lus-f',
    badge: { en: 'Let Us Solve · (f)', hi: 'आओ हल करें · (f)', gu: 'ચાલો ઉકેલીએ · (f)' },
    prompt: { en: 'Add: 69 + 20', hi: 'जोड़ें: 69 + 20', gu: 'સરવાળો કરો: 69 + 20' },
    a: 69,
    b: 20,
    unit: { en: '', hi: '', gu: '' },
  },
];

/** Clean 2D SVG Motorbike, Car, and Big Truck with animated tank liquid on reveal */
const Vehicle2DIllustration: React.FC<{ type: 'bike' | 'car' | 'truck'; filled: boolean }> = ({
  type,
  filled,
}) => {
  return (
    <div className="w-full max-w-[380px] h-[250px] flex items-center justify-center">
      {type === 'bike' && (
        <svg viewBox="0 0 360 230" className="w-full h-full drop-shadow-sm overflow-visible">
          {/* Ground shadow */}
          <ellipse cx="180" cy="202" rx="135" ry="12" fill="#E2E8F0" />
          {/* Rear & Front Wheels */}
          <circle cx="88" cy="162" r="38" fill="#1E293B" />
          <circle cx="88" cy="162" r="22" fill="#94A3B8" />
          <circle cx="88" cy="162" r="8" fill="#334155" />
          <circle cx="272" cy="162" r="38" fill="#1E293B" />
          <circle cx="272" cy="162" r="22" fill="#94A3B8" />
          <circle cx="272" cy="162" r="8" fill="#334155" />

          {/* Chassis & Fork */}
          <path d="M 88 162 L 152 152 L 222 86 L 272 162" fill="none" stroke="#475569" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          {/* Exhaust & Seat */}
          <rect x="64" y="138" width="66" height="12" rx="6" fill="#64748B" />
          <path d="M 86 108 Q 124 106 146 116 L 136 128 L 80 124 Z" fill="#1E293B" />
          {/* Handlebar & Headlight */}
          <path d="M 222 86 L 204 62 L 184 62" fill="none" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
          <circle cx="242" cy="96" r="14" fill="#FDE047" stroke="#D97706" strokeWidth="3" />

          {/* Fuel Tank Frame with Transparent Gauge */}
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
          {/* Car Body */}
          <path
            d="M 48 158 L 54 118 Q 62 104 92 102 L 126 62 Q 140 52 172 52 L 236 52 Q 262 52 278 72 L 306 102 Q 338 106 344 128 L 344 158 Q 344 168 328 168 L 62 168 Q 48 168 48 158 Z"
            fill="#3B82F6"
            stroke="#1D4ED8"
            strokeWidth="3.5"
          />
          {/* Windows */}
          <path d="M 134 66 L 184 66 L 184 102 L 106 102 Z" fill="#DBEAFE" />
          <path d="M 196 66 L 246 66 L 278 102 L 196 102 Z" fill="#DBEAFE" />
          {/* Headlight */}
          <rect x="330" y="120" width="14" height="18" rx="6" fill="#FDE047" />
          {/* Wheels */}
          <circle cx="112" cy="168" r="29" fill="#1E293B" />
          <circle cx="112" cy="168" r="14" fill="#CBD5E1" />
          <circle cx="282" cy="168" r="29" fill="#1E293B" />
          <circle cx="282" cy="168" r="14" fill="#CBD5E1" />

          {/* Transparent Fuel Tank Window on Car Side */}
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
          {/* Cargo Box */}
          <rect x="32" y="48" width="218" height="118" rx="14" fill="#0D9488" stroke="#115E59" strokeWidth="3.5" />
          <rect x="46" y="64" width="190" height="86" rx="8" fill="#14B8A6" opacity="0.45" />
          {/* Cab */}
          <path
            d="M 256 76 L 316 76 Q 338 76 350 98 L 364 128 L 364 166 L 256 166 Z"
            fill="#F59E0B"
            stroke="#B45309"
            strokeWidth="3.5"
          />
          <path d="M 272 88 L 318 88 L 336 118 L 272 118 Z" fill="#E0F2FE" />
          <rect x="352" y="138" width="12" height="14" rx="4" fill="#FEF08A" />
          {/* Flatbed bar */}
          <rect x="28" y="166" width="340" height="12" rx="6" fill="#334155" />

          {/* Wheels */}
          {[88, 168, 312].map((wx) => (
            <g key={wx}>
              <circle cx={wx} cy="182" r="28" fill="#0F172A" />
              <circle cx={wx} cy="182" r="13" fill="#CBD5E1" />
            </g>
          ))}

          {/* Big Transparent Fuel Drum under Cargo Bed */}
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
};

/** Exact NCERT Blue H|T|O Box with Purple Carry Ovals, Red Strikethrough Box & Animated Step Filling */
const HtoCarryRegroupBox: React.FC<{
  a: number;
  b: number;
  step: number; // 0 = empty, 1 = Ones solved & carried, 2 = Tens solved & carried, 3 = Hundreds drop (complete)
}> = ({ a, b, step }) => {
  const { tr } = useI18n();
  const t1 = Math.floor(a / 10);
  const o1 = a % 10;
  const t2 = Math.floor(b / 10);
  const o2 = b % 10;

  const onesSum = o1 + o2;
  const carryToT = Math.floor(onesSum / 10);
  const onesKeep = onesSum % 10;

  const tensSum = t1 + t2 + carryToT;
  const carryToH = Math.floor(tensSum / 10);
  const tensKeep = tensSum % 10;

  return (
    <div className="relative flex flex-col items-center select-none">
      <div className="relative flex items-center">
        {/* Bold '+' sign on left */}
        <span className="text-3xl sm:text-4xl font-black text-slate-800 mr-3 mt-16">+</span>

        {/* NCERT-Style Light Blue Grid */}
        <div className="bg-[#CFE2EA] border-[2.5px] border-slate-800 shadow-md rounded-md overflow-hidden">
          <div className="grid grid-cols-3 text-center w-[264px] sm:w-[312px]">
            {/* Row 1: H | T | O Headers + Purple Carry Ovals */}
            <div className="border-r-2 border-b-2 border-slate-800 py-2.5 flex flex-col items-center gap-1.5">
              <span className="text-xl sm:text-2xl font-black text-slate-900">H</span>
              <div className="w-14 h-9 rounded-full border-2 border-fuchsia-600 bg-white/60 flex items-center justify-center">
                {step >= 2 && carryToH > 0 && (
                  <motion.span
                    initial={{ scale: 0, y: 16 }}
                    animate={{ scale: 1, y: 0 }}
                    className="text-xl sm:text-2xl font-black text-slate-900"
                  >
                    {carryToH}
                  </motion.span>
                )}
              </div>
            </div>

            <div className="border-r-2 border-b-2 border-slate-800 py-2.5 flex flex-col items-center gap-1.5">
              <span className="text-xl sm:text-2xl font-black text-slate-900">T</span>
              <div className="w-14 h-9 rounded-full border-2 border-fuchsia-600 bg-white/60 flex items-center justify-center">
                {step >= 1 && carryToT > 0 && (
                  <motion.span
                    initial={{ scale: 0, y: 24 }}
                    animate={{ scale: 1, y: 0 }}
                    className="text-xl sm:text-2xl font-black text-slate-900"
                  >
                    {carryToT}
                  </motion.span>
                )}
              </div>
            </div>

            <div className="border-b-2 border-slate-800 py-2.5 flex flex-col items-center gap-1.5">
              <span className="text-xl sm:text-2xl font-black text-slate-900">O</span>
              <div className="h-9" />
            </div>

            {/* Row 2: Top Number Digits */}
            <div className="border-r-2 border-slate-800 h-12 flex items-center justify-center text-2xl sm:text-3xl font-bold text-slate-900" />
            <div
              className={`border-r-2 border-slate-800 h-12 flex items-center justify-center text-2xl sm:text-3xl font-bold transition-colors ${
                step === 2 ? 'text-indigo-800 bg-indigo-200/50' : 'text-slate-900'
              }`}
            >
              {t1 > 0 ? t1 : ''}
            </div>
            <div
              className={`h-12 flex items-center justify-center text-2xl sm:text-3xl font-bold transition-colors ${
                step === 1 ? 'text-rose-800 bg-rose-200/40' : 'text-slate-900'
              }`}
            >
              {o1}
            </div>

            {/* Row 3: Bottom Number Digits */}
            <div className="border-r-2 border-b-[2.5px] border-slate-800 h-12 flex items-center justify-center text-2xl sm:text-3xl font-bold text-slate-900" />
            <div
              className={`border-r-2 border-b-[2.5px] border-slate-800 h-12 flex items-center justify-center text-2xl sm:text-3xl font-bold transition-colors ${
                step === 2 ? 'text-indigo-800 bg-indigo-200/50' : 'text-slate-900'
              }`}
            >
              {t2 > 0 ? t2 : ''}
            </div>
            <div
              className={`border-b-[2.5px] border-slate-800 h-12 flex items-center justify-center text-2xl sm:text-3xl font-bold transition-colors ${
                step === 1 ? 'text-rose-800 bg-rose-200/40' : 'text-slate-900'
              }`}
            >
              {o2}
            </div>

            {/* Row 4: Answer Boxes (Empty initially, double line bottom) */}
            <div className="border-r-2 border-b-[5px] border-double border-slate-800 h-16 flex items-center justify-center p-1.5">
              {carryToH > 0 ? (
                step >= 3 ? (
                  <motion.span
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-3xl font-black text-emerald-800"
                  >
                    {carryToH}
                  </motion.span>
                ) : (
                  <div className="w-full h-11 rounded border border-slate-500/70 bg-white/80" />
                )
              ) : (
                <div className="w-full h-11 rounded border border-slate-400/40 bg-white/30" />
              )}
            </div>

            <div className="border-r-2 border-b-[5px] border-double border-slate-800 h-16 flex items-center justify-center p-1.5">
              {step >= 2 ? (
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-3xl font-black text-slate-900"
                >
                  {tensKeep}
                </motion.span>
              ) : (
                <div className="w-full h-11 rounded border border-slate-500/70 bg-white/80" />
              )}
            </div>

            <div className="border-b-[5px] border-double border-slate-800 h-16 flex items-center justify-center p-1.5">
              {step >= 1 ? (
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex items-center justify-center gap-1"
                >
                  {carryToT > 0 && (
                    <span className="relative inline-flex items-center justify-center w-6 h-8 border-2 border-rose-500 text-lg font-black text-slate-700">
                      {carryToT}
                      <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="w-8 h-[2px] bg-rose-600 -rotate-45 block" />
                      </span>
                    </span>
                  )}
                  <span className="text-3xl font-black text-slate-900">{onesKeep}</span>
                </motion.div>
              ) : (
                <div className="w-full h-11 rounded border border-slate-500/70 bg-white/80" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* NCERT Red Regroup Annotation below O box on step >= 1 when regroup occurs */}
      {step >= 1 && carryToT > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2.5 text-xs sm:text-sm font-extrabold text-rose-600"
        >
          {tr('Regroup: 10 Ones = 1 Ten ↑', 'पुनर्समूहन: 10 इकाई = 1 दहाई ↑', 'પુનઃસમૂહ: 10 એકમ = 1 દશક ↑')}
        </motion.div>
      )}
    </div>
  );
};

// Stage 0: Full-Screen Fuel Image + Typing
// Stages 1..3: Vehicle Guess (Bike, Car, Big Truck)
// Stages 4..9: 6 NCERT Addition Box Lessons (Q1, Q2, Extra 1..4)
// Stage 10: Let Us Solve (a..f) Practice Set in same H|T|O Tap Flow
const TOTAL_STEPS = 1 + VEHICLE_GUESSES.length + ADD_PROBLEMS.length + 1; // 11

export const Page2: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { lang, tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 0 Typewriter character count
  const [typedLen, setTypedLen] = useState(0);
  const introLine = tr(
    "Different vehicles hold different quantities of fuel. Let's calculate them!",
    'हर वाहन के टैंक में अलग-अलग मात्रा में ईंधन समाता है। आइए इनकी गणना करें!',
    'દરેક વાહનની ટાંકીમાં અલગ-અલગ પ્રમાણમાં ઈંધણ સમાય છે. ચાલો તેની ગણતરી કરીએ!'
  );

  // Stages 1..3 Vehicle Answer Reveals
  const [vehRevealed, setVehRevealed] = useState<Record<number, boolean>>({});

  // Stages 4..10 Tap-to-Step H|T|O Carry Addition (`0 -> 1 -> 2 (-> 3)`)
  const [addSteps, setAddSteps] = useState<Record<string, number>>({});
  const [solveIdx, setSolveIdx] = useState(0);

  const vehIdx = stage >= 1 && stage <= 3 ? stage - 1 : -1;
  const curVeh = vehIdx >= 0 ? VEHICLE_GUESSES[vehIdx] : null;
  const curVehRevealed = Boolean(vehRevealed[stage]);

  const isSolveStage = stage === TOTAL_STEPS - 1;
  const addIdx = stage >= 4 && !isSolveStage ? stage - 4 : -1;
  const curAdd = isSolveStage ? LET_US_SOLVE[solveIdx] : addIdx >= 0 ? ADD_PROBLEMS[addIdx] : null;
  const curAddStep = curAdd ? (addSteps[curAdd.id] ?? 0) : 0;
  const curAddMaxStep = curAdd ? (curAdd.a + curAdd.b >= 100 ? 3 : 2) : 3;

  // Typewriter effect on Stage 0
  useEffect(() => {
    if (stage !== 0) return;
    setTypedLen(0);
    const id = window.setInterval(() => {
      setTypedLen((n) => {
        if (n >= introLine.length) {
          window.clearInterval(id);
          return n;
        }
        return n + 1;
      });
    }, 32);
    return () => window.clearInterval(id);
  }, [stage, introLine]);

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
  }, [stage]);

  useEffect(() => {
    stopTimer();
    if (stage <= 3) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (curAdd) {
      const total = curAdd.a + curAdd.b;
      const o1 = curAdd.a % 10;
      const o2 = curAdd.b % 10;
      const hasCarryT = o1 + o2 >= 10;
      setMascot(
        curAddStep >= curAddMaxStep ? 'dance' : 'curious',
        curAddStep === 0
          ? tr('Tap anywhere to add the Ones (O) column first!', 'पहले इकाई (O) स्तंभ जोड़ने के लिए कहीं भी टैप करें!', 'પહેલાં એકમ (O) નું ખાનું ઉમેરવા ગમે ત્યાં ટેપ કરો!')
          : curAddStep === 1
            ? hasCarryT
              ? tr(`${o1} + ${o2} = ${o1 + o2}! Carried 1 to Tens! Tap again to add Tens (T)!`, `${o1} + ${o2} = ${o1 + o2}! दहाई में 1 हासिल गया! अब दहाई जोड़ने के लिए टैप करें!`, `${o1} + ${o2} = ${o1 + o2}! દશકમાં 1 વદ્દી ગઈ! હવે દશક ઉમેરવા ટેપ કરો!`)
              : tr(`${o1} + ${o2} = ${o1 + o2}! No carry needed — tap to add Tens (T)!`, `${o1} + ${o2} = ${o1 + o2}! हासिल नहीं है — दहाई जोड़ने के लिए टैप करें!`, `${o1} + ${o2} = ${o1 + o2}! વદ્દી નથી — દશક ઉમેરવા ટેપ કરો!`)
            : curAddStep === 2 && curAddMaxStep === 3
              ? tr('Great! Tap once more to drop the carried 1 down into Hundreds (H)!', 'बहुत अच्छे! सैकड़े (H) में 1 उतारने के लिए एक बार और टैप करें!', 'સરસ! સો (H) ના ખાનામાં 1 ઉતારવા ફરી એક વાર ટેપ કરો!')
              : tr(`${curAdd.a} + ${curAdd.b} = ${total}!`, `${curAdd.a} + ${curAdd.b} = ${total}!`, `${curAdd.a} + ${curAdd.b} = ${total}!`)
      );
    }
  }, [stage, curAdd, curAddStep, curAddMaxStep, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (isSolveStage && solveIdx === LET_US_SOLVE.length - 1 && curAddStep >= curAddMaxStep) {
      markCompleted('page-2');
    }
  }, [isSolveStage, solveIdx, curAddStep, curAddMaxStep, markCompleted]);

  const clueText = curVeh
    ? pick(lang, curVeh.answer.en, curVeh.answer.hi, curVeh.answer.gu)
    : curAdd
      ? tr('Add Ones first (put ones digit below, carry 1 to Tens), then add Tens + 1 carry!', 'पहले इकाई जोड़ें (1 दहाई में ले जाएँ), फिर दहाई + 1 हासिल जोड़ें!', 'પહેલાં એકમ ઉમેરો (1 દશકમાં લઈ જાઓ), પછી દશક + 1 વદ્દી ઉમેરો!')
      : '';

  const answerText = curVeh
    ? pick(lang, curVeh.answer.en, curVeh.answer.hi, curVeh.answer.gu)
    : curAdd
      ? `${curAdd.a} + ${curAdd.b} = ${curAdd.a + curAdd.b} ${pick(lang, curAdd.unit.en, curAdd.unit.hi, curAdd.unit.gu)}`.trim()
      : '';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-2');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  // Unified Tap-Anywhere Progression matching exact pedagogical flow!
  const handleSingleTap = () => {
    if (stage === 0) {
      next();
      return;
    }
    if (curVeh) {
      if (!curVehRevealed) {
        setVehRevealed((p) => ({ ...p, [stage]: true }));
      } else {
        next();
      }
      return;
    }
    if (curAdd) {
      if (curAddStep < curAddMaxStep) {
        setAddSteps((p) => ({ ...p, [curAdd.id]: curAddStep + 1 }));
      } else if (isSolveStage && solveIdx < LET_US_SOLVE.length - 1) {
        setSolveIdx((i) => i + 1);
      } else {
        next();
      }
    }
  };

  const rootTap = useDoubleTapHandler(handleSingleTap, back);

  return (
    <div
      onClick={rootTap}
      className="w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar px-5 sm:px-10 lg:px-14 py-4 cursor-pointer"
    >
      {/* Full-Screen Vehicle Illustration Background ONLY on Stage 0 */}
      {stage === 0 && (
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src={`${import.meta.env.BASE_URL}images/fuel-vehicles.jpg`}
            alt="Motorbike, Car, Truck and Train at Fuel Station"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent" />
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={`p2-s${stage}`}
          {...FADE}
          className="relative z-10 w-full max-w-[1440px] mx-auto flex-1 flex flex-col justify-between gap-4"
        >
          <StageTopBar
            totalSteps={TOTAL_STEPS}
            stage={stage}
            onBack={back}
            onNext={next}
            showClue={showClue}
            setShowClue={setShowClue}
            showAnswer={showAnswer}
            setShowAnswer={setShowAnswer}
            clueText={clueText}
            answerText={answerText}
            hideHelpers={stage === 0}
          />

          {/* STAGE 0: Full-Screen Vehicles Image + Typing Animation Overlay (No Box, Lighter Text) */}
          {stage === 0 && (
            <div className="flex-1 flex flex-col items-center justify-end pb-8 sm:pb-12">
              <p className="max-w-4xl text-center text-xl sm:text-3xl font-medium text-white/95 leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] min-h-[2.6em] flex items-center justify-center">
                <span>
                  {introLine.slice(0, typedLen)}
                  {typedLen < introLine.length && (
                    <span className="inline-block w-0.5 h-6 sm:h-8 bg-amber-300 ml-1 align-middle animate-pulse" />
                  )}
                </span>
              </p>
            </div>
          )}

          {/* STAGES 1..3: 2D Vehicle Drawings + Fuel Estimation Question + Tap-Reveal Box */}
          {curVeh && (
            <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-center gap-10 lg:gap-16 pb-8">
              {/* Left: 2D Vehicle Drawing with Animated Tank + Mini Zezy */}
              <div className="flex flex-col items-center justify-center gap-3 shrink-0">
                <Vehicle2DIllustration type={curVeh.type} filled={curVehRevealed} />
                <div className="-mt-6">
                  <Mascot3D mood={curVehRevealed ? 'dance' : 'curious'} width={120} height={125} />
                </div>
              </div>

              {/* Right: Big Question + Tap-Reveal Answer Box */}
              <div className="max-w-xl text-center md:text-left space-y-6">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
                  {pick(lang, curVeh.question.en, curVeh.question.hi, curVeh.question.gu)}
                </h2>

                <motion.div
                  layout
                  className={`inline-flex flex-col items-center md:items-start justify-center min-w-[260px] px-8 py-5 rounded-3xl border-2 transition-all ${
                    curVehRevealed
                      ? 'bg-emerald-50 border-emerald-500 shadow-md'
                      : 'bg-slate-100/90 border-dashed border-slate-400'
                  }`}
                >
                  {curVehRevealed ? (
                    <motion.span
                      initial={{ scale: 0.75, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-3xl sm:text-4xl font-black text-emerald-700"
                    >
                      {pick(lang, curVeh.answer.en, curVeh.answer.hi, curVeh.answer.gu)}
                    </motion.span>
                  ) : (
                    <span className="text-2xl sm:text-3xl font-black text-slate-400 tracking-wide">
                      ? {tr('litres', 'लीटर', 'લિટર')}
                    </span>
                  )}
                </motion.div>
              </div>
            </div>
          )}

          {/* STAGES 4..9: Question + NCERT Blue H|T|O Box + Step-by-Step Carry Explainer */}
          {curAdd && (
            <div className="flex-1 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-6">
              {/* Left: Question + Big Step-by-Step Arithmetic Explanation */}
              <div className="lg:col-span-6 flex flex-col gap-5 text-left">
                <span className="self-start px-3.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-sm font-extrabold">
                  {pick(lang, curAdd.badge.en, curAdd.badge.hi, curAdd.badge.gu)}
                </span>

                {isSolveStage && (
                  <div className="flex flex-wrap gap-1.5" data-no-tap="true">
                    {LET_US_SOLVE.map((item, idx) => {
                      const itemMax = item.a + item.b >= 100 ? 3 : 2;
                      const done = (addSteps[item.id] ?? 0) >= itemMax;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSolveIdx(idx)}
                          className={`px-3 py-1 rounded-full text-xs font-extrabold border cursor-pointer inline-flex items-center gap-1 transition ${
                            idx === solveIdx
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : done
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          ({String.fromCharCode(97 + idx)}) {item.a} + {item.b}
                          {done && <Check size={12} />}
                        </button>
                      );
                    })}
                  </div>
                )}

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-snug">
                  {pick(lang, curAdd.prompt.en, curAdd.prompt.hi, curAdd.prompt.gu)}
                </h2>

                {/* Live Step-by-Step Callout synced with Taps 1, 2 (, 3) */}
                {(() => {
                  const t1 = Math.floor(curAdd.a / 10);
                  const o1 = curAdd.a % 10;
                  const t2 = Math.floor(curAdd.b / 10);
                  const o2 = curAdd.b % 10;
                  const oSum = o1 + o2;
                  const cT = Math.floor(oSum / 10);
                  const oKeep = oSum % 10;
                  const tRaw = t1 + t2;
                  const tSum = tRaw + cT;
                  const cH = Math.floor(tSum / 10);
                  const tKeep = tSum % 10;
                  const total = curAdd.a + curAdd.b;
                  const unitStr = pick(lang, curAdd.unit.en, curAdd.unit.hi, curAdd.unit.gu);

                  return (
                    <div className="space-y-3 text-lg sm:text-xl font-bold">
                      {curAddStep >= 1 && (
                        <motion.div
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          className={`px-4 py-3 rounded-2xl border-l-4 ${
                            curAddStep === 1 ? 'bg-rose-50 border-rose-500 text-rose-900' : 'bg-slate-50 border-slate-300 text-slate-600'
                          }`}
                        >
                          <div className="text-2xl font-black tabular-nums">{o1} + {o2} = {oSum}</div>
                          <div className="text-base font-bold mt-0.5">
                            {cT > 0
                              ? tr(
                                  `Place ${oKeep} below in Ones (O) and carry ${cT} up to Tens (T)!`,
                                  `${oKeep} को नीचे इकाई (O) में लिखें और ${cT} को दहाई (T) में हासिल ले जाएँ!`,
                                  `${oKeep} ને નીચે એકમ (O) માં મૂકો અને ${cT} ને દશક (T) માં વદ્દી લઈ જાઓ!`
                                )
                              : tr(
                                  `No carry! Place ${oKeep} directly below in Ones (O).`,
                                  `कोई हासिल नहीं! सीधे ${oKeep} को नीचे इकाई (O) में लिखें।`,
                                  `કોઈ વદ્દી નથી! સીધા ${oKeep} ને નીચે એકમ (O) માં મૂકો.`
                                )}
                          </div>
                        </motion.div>
                      )}

                      {curAddStep >= 2 && (
                        <motion.div
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          className={`px-4 py-3 rounded-2xl border-l-4 ${
                            curAddStep === 2 ? 'bg-indigo-50 border-indigo-600 text-indigo-950' : 'bg-slate-50 border-slate-300 text-slate-600'
                          }`}
                        >
                          <div className="text-2xl font-black tabular-nums">
                            {t1} + {t2} = {tRaw}
                            {cT > 0 ? ` → ${tRaw} + ${cT} ${tr('carry', 'हासिल', 'વદ્દી')} = ${tSum}` : ''}
                          </div>
                          <div className="text-base font-bold mt-0.5">
                            {cH > 0
                              ? tr(
                                  `Place ${tKeep} below in Tens (T) and carry ${cH} up to Hundreds (H)!`,
                                  `${tKeep} को नीचे दहाई (T) में लिखें और ${cH} को सैकड़े (H) में हासिल ले जाएँ!`,
                                  `${tKeep} ને નીચે દશક (T) માં મૂકો અને ${cH} ને સો (H) માં વદ્દી લઈ જાઓ!`
                                )
                              : tr(
                                  `Place ${tKeep} below in Tens (T) — Done!`,
                                  `${tKeep} को नीचे दहाई (T) में लिखें — पूरा हुआ!`,
                                  `${tKeep} ને નીચે દશક (T) માં મૂકો — પૂર્ણ!`
                                )}
                          </div>
                        </motion.div>
                      )}

                      {curAddStep >= curAddMaxStep && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-emerald-900"
                        >
                          <span className="text-2xl font-black tabular-nums">
                            {curAdd.a} + {curAdd.b} = {total} {unitStr}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isSolveStage && solveIdx < LET_US_SOLVE.length - 1) {
                                setSolveIdx((i) => i + 1);
                              } else {
                                next();
                              }
                            }}
                            data-no-tap="true"
                            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-slate-900 hover:bg-emerald-600 text-white text-sm font-extrabold cursor-pointer transition"
                          >
                            {tr('Next', 'आगे', 'આગળ')} <ArrowRight size={16} />
                          </button>
                        </motion.div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Right: Big NCERT-Style H | T | O Box with Purple Carry Ovals */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center gap-4">
                <HtoCarryRegroupBox a={curAdd.a} b={curAdd.b} step={curAddStep} />

                {curAddStep > 0 && (
                  <button
                    type="button"
                    onClick={() => setAddSteps((p) => ({ ...p, [curAdd.id]: 0 }))}
                    data-no-tap="true"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    <RotateCcw size={13} /> {tr('Replay Steps', 'फिर से देखें', 'ફરીથી જુઓ')}
                  </button>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
