import { useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { Language, TopicId } from '../types';

export function pick<T>(lang: Language, en: T, hi: T, gu: T): T {
  if (lang === 'hi') return hi;
  if (lang === 'gu') return gu;
  return en;
}

export function useI18n() {
  const { language, cycleLanguage, setLanguage } = useAppContext();

  const tr = useCallback(
    <T,>(en: T, hi: T, gu: T): T => pick(language, en, hi, gu),
    [language]
  );

  return { lang: language, tr, cycleLanguage, setLanguage };
}

export const LANG_SHORT_LABEL: Record<Language, string> = {
  en: 'EN',
  hi: 'हिं',
  gu: 'ગુ',
};

export const LANG_TOOLTIP: Record<Language, string> = {
  en: 'Language: English (tap for हिन्दी)',
  hi: 'भाषा: हिन्दी (ગુજરાતી के लिए टैप करें)',
  gu: 'ભાષા: ગુજરાતી (English માટે ટેપ કરો)',
};

export const CHAPTER_META_I18N: Record<
  Language,
  { board: string; grade: string; subject: string; chapterCode: string; chapterTitle: string }
> = {
  en: {
    board: 'NCERT',
    grade: 'Class 5',
    subject: 'Mathematics',
    chapterCode: 'Chapter 4',
    chapterTitle: 'We the Travellers—II',
  },
  hi: {
    board: 'NCERT',
    grade: 'कक्षा 5',
    subject: 'गणित',
    chapterCode: 'अध्याय 4',
    chapterTitle: 'हम यात्री—II',
  },
  gu: {
    board: 'NCERT',
    grade: 'ધોરણ 5',
    subject: 'ગણિત',
    chapterCode: 'પ્રકરણ 4',
    chapterTitle: 'આપણે પ્રવાસીઓ—II',
  },
};

export const ROADMAP_I18N: Record<TopicId, { en: string; hi: string; gu: string }> = {
  'page-1': {
    en: 'Making Sums Equal (Balance)',
    hi: 'जोड़ बराबर करना (तराज़ू)',
    gu: 'સરવાળા સરખા કરવા (ત્રાજવું)',
  },
  'page-2': {
    en: 'Fuel Arithmetic & Regrouping',
    hi: 'ईंधन गणित और हासिल जोड़',
    gu: 'ઈંધણ ગણિત અને વદ્દીવાળા સરવાળા',
  },
  'page-3': {
    en: 'Add & Subtract Relationship',
    hi: 'जोड़ और घटाव का संबंध',
    gu: 'સરવાળા અને બાદબાકીનો સંબંધ',
  },
  'page-4': {
    en: 'More Fuel Arithmetic & Subtraction',
    hi: 'और ईंधन गणित और घटाव',
    gu: 'વધુ ઈંધણ ગણિત અને બાદબાકી',
  },
  'page-5': {
    en: 'Sums of Consecutive Numbers',
    hi: 'लगातार संख्याओं के जोड़',
    gu: 'ક્રમિક સંખ્યાઓના સરવાળા',
  },
  'page-6': {
    en: 'The Longest Land Route: Large Sums',
    hi: 'सबसे लंबा मार्ग: बड़ी संख्याओं का जोड़',
    gu: 'સૌથી લાંબો માર્ગ: મોટી સંખ્યાના સરવાળા',
  },
  'page-7': {
    en: 'The Great Indian Road Trip & Closest Sum',
    hi: 'भारत सड़क यात्रा और सबसे करीबी जोड़',
    gu: 'મહાન ભારત પ્રવાસ અને નજીકનો સરવાળો',
  },
  'page-8': {
    en: 'Subtracting Large Numbers (Ship Ports)',
    hi: 'बड़ी संख्याओं का घटाव (बंदरगाह यात्रा)',
    gu: 'મોટી સંખ્યાની બાદબાકી (બંદર મુસાફરી)',
  },
  'page-9': {
    en: 'Train Journey, Council & Truck',
    hi: 'रेल यात्रा, स्कूल फंड और ट्रक भार',
    gu: 'ટ્રેન પ્રવાસ, શાળા ફંડ અને ટ્રક વજન',
  },
  'page-10': {
    en: 'Quick Sums & Differences',
    hi: 'झटपट जोड़ और घटाव (100/1000 व -9/-99)',
    gu: 'ઝડપી સરવાળા અને બાદબાકી',
  },
  'page-11': {
    en: 'Palindromes & 3×3 Grids',
    hi: 'पैलिंड्रोम संख्याएँ और 3×3 ग्रिड',
    gu: 'પેલિન્ડ્રોમ સંખ્યાઓ અને 3×3 ગ્રીડ',
  },
  'page-12': {
    en: 'Even & Odd Numbers Lab',
    hi: 'सम और विषम संख्याओं का खेल',
    gu: 'બેકી અને એકી સંખ્યાઓની રમત',
  },
  'page-13': {
    en: 'Coins, Torch & Mountain Peaks',
    hi: 'सिक्के, टॉर्च और पर्वत शिखर',
    gu: 'સિક્કા, ટોર્ચ અને પર્વત શિખરો',
  },
  'page-14': {
    en: 'Math Metric Mela & Finale',
    hi: 'गणित मेला और अंतिम अभ्यास',
    gu: 'ગણિત મેળો અને અંતિમ મહાવરો',
  },
};
