import React from 'react';
import { motion } from 'motion/react';
import { useI18n } from '../../i18n/useI18n';

const PLACE_LABELS_R2L = ['O', 'T', 'H', 'Th', 'TTh', 'L'] as const;

const PLACE_NAMES_R2L = [
  { en: 'Ones (O)', hi: 'इकाई (O)', gu: 'એકમ (O)' },
  { en: 'Tens (T)', hi: 'दहाई (T)', gu: 'દશક (T)' },
  { en: 'Hundreds (H)', hi: 'सैकड़ा (H)', gu: 'સો (H)' },
  { en: 'Thousands (Th)', hi: 'हज़ार (Th)', gu: 'હજાર (Th)' },
  { en: 'Ten Thousands (TTh)', hi: 'दस हज़ार (TTh)', gu: 'દસ હજાર (TTh)' },
  { en: 'Lakhs (L)', hi: 'लाख (L)', gu: 'લાખ (L)' },
] as const;

export interface AddMicroStep {
  activeCol: number | null;
  topNotes: (number | null)[];
  ansDigits: (number | null)[];
  bottomCarries: (number | null)[];
  rawColSum: { col: number; value: number } | null;
  highlightNoteCol: number | null;
  en: string;
  hi: string;
  gu: string;
  exprBadge: string;
}

export interface AddMicroModel {
  headers: string[];
  rowA: (number | null)[];
  rowB: (number | null)[];
  steps: AddMicroStep[];
}

export function buildAddMicroSteps(a: number, b: number): AddMicroModel {
  const ansTotal = a + b;
  const numCols = Math.max(String(a).length, String(b).length, String(ansTotal).length);
  const headers = [...PLACE_LABELS_R2L.slice(0, numCols)].reverse();

  const toCols = (n: number): (number | null)[] => {
    const s = String(n);
    const arr: (number | null)[] = Array(numCols).fill(null);
    for (let i = 0; i < s.length; i++) {
      arr[numCols - s.length + i] = Number(s[i]);
    }
    return arr;
  };

  const rowA = toCols(a);
  const rowB = toCols(b);
  const placeAt = (col: number) => PLACE_NAMES_R2L[numCols - 1 - col];

  const steps: AddMicroStep[] = [
    {
      activeCol: null,
      topNotes: Array(numCols).fill(null),
      ansDigits: Array(numCols).fill(null),
      bottomCarries: Array(numCols).fill(null),
      rawColSum: null,
      highlightNoteCol: null,
      en: 'Start from the Ones (O) column on the right.',
      hi: 'दाईं ओर इकाई (O) स्तंभ से शुरू करें।',
      gu: 'જમણી બાજુ એકમ (O) થી શરૂ કરો.',
      exprBadge: `${a.toLocaleString()} + ${b.toLocaleString()}`,
    },
  ];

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

  return { headers, rowA, rowB, steps };
}

interface WorkedAdd14ViewProps {
  idKey: string;
  a: number;
  b: number;
  model: AddMicroModel;
  step: number;
  solvedText?: string;
  rightWall?: boolean;
  hideHeaders?: boolean;
}

export const WorkedAdd14View: React.FC<WorkedAdd14ViewProps> = ({
  idKey,
  a,
  b,
  model,
  step,
  solvedText,
  rightWall = false,
  hideHeaders = false,
}) => {
  const { lang } = useI18n();
  const maxStep = model.steps.length - 1;
  const clampedStep = Math.min(Math.max(step, 0), maxStep);
  const curMicro = model.steps[clampedStep];
  const isSolvedAll = clampedStep >= maxStep;
  const pickText = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  const colWidthRule =
    model.headers.length >= 5 ? 'minmax(66px, 78px)' : 'minmax(74px, 88px)';

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
      {/* Big Centered Column Calculation Grid (Exact 14.3 Style) */}
      <div className="flex items-center justify-center select-none tabular-nums">
        <span className="text-5xl font-bold mr-4 mt-14 text-blue-600">+</span>

        <div className="relative rounded-2xl border-2 border-slate-800 shadow-sm overflow-hidden bg-violet-50/90">
          {rightWall && (
            <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-amber-500 z-10 pointer-events-none" />
          )}
          <div
            style={{ gridTemplateColumns: `repeat(${model.headers.length}, ${colWidthRule})` }}
            className="grid text-center"
          >
            {/* Place Headers + Carry / Regroup Row */}
            {model.headers.map((h, col) => {
              const note = curMicro.topNotes[col];
              const isHighlighted = curMicro.highlightNoteCol === col;
              const isActiveCol = curMicro.activeCol === col;
              return (
                <div
                  key={h}
                  className={`${
                    col < model.headers.length - 1 ? 'border-r border-slate-300' : ''
                  } border-b-2 border-slate-800 py-2 px-1 flex flex-col items-center gap-1.5 transition-colors ${
                    isActiveCol ? 'bg-amber-100/75' : ''
                  }`}
                >
                  {!hideHeaders && <span className="text-sm font-bold text-slate-600">{h}</span>}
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
                        key={`note-${idKey}-${col}-${note}`}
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
            {model.rowA.map((d, col) => {
              const isActiveCol = curMicro.activeCol === col;
              return (
                <div
                  key={`a-${col}`}
                  className={`${
                    col < model.headers.length - 1 ? 'border-r border-slate-300' : ''
                  } h-14 flex items-center justify-center text-4xl font-bold text-slate-900 transition-colors ${
                    isActiveCol ? 'bg-amber-100/75' : ''
                  }`}
                >
                  {d !== null ? d : ''}
                </div>
              );
            })}

            {/* Row B */}
            {model.rowB.map((d, col) => {
              const isActiveCol = curMicro.activeCol === col;
              return (
                <div
                  key={`b-${col}`}
                  className={`${
                    col < model.headers.length - 1 ? 'border-r border-slate-300' : ''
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
                    col < model.headers.length - 1 ? 'border-r border-slate-300' : ''
                  } border-b-[5px] border-double border-slate-800 h-16 flex items-center justify-center text-4xl font-bold transition-colors ${
                    isActiveCol ? 'bg-amber-100/90' : 'bg-white/75'
                  }`}
                >
                  {rawSumHere !== null ? (
                    <motion.span
                      key={`raw-${idKey}-${col}`}
                      initial={{ scale: 0.75, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.16 }}
                      className="px-2 py-0.5 rounded-lg bg-amber-300 text-slate-950 text-2xl font-bold"
                    >
                      {rawSumHere}
                    </motion.span>
                  ) : d !== null ? (
                    <motion.span
                      key={`dig-${idKey}-${col}-${d}`}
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
                      <span className={isSolvedAll ? 'text-emerald-700' : 'text-blue-700'}>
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

      {/* Micro-Step Callout Card (Exact 14.3 Style) */}
      {isSolvedAll ? (
        <div className="w-full max-w-xl bg-emerald-50 border border-emerald-400 rounded-2xl px-5 py-3.5 shadow-xs flex items-center justify-between gap-4">
          <span className="text-lg font-bold text-emerald-900">
            {pickText(curMicro.en, curMicro.hi, curMicro.gu)}
          </span>
          <span className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-lg font-bold whitespace-nowrap shrink-0 tabular-nums">
            {solvedText ?? `${a.toLocaleString()} + ${b.toLocaleString()} = ${(a + b).toLocaleString()}`}
          </span>
        </div>
      ) : (
        <div className="w-full max-w-xl bg-white/95 border border-slate-200 rounded-2xl px-5 py-3.5 shadow-xs flex items-center justify-between gap-4">
          <span className="text-lg font-semibold text-slate-900">
            {pickText(curMicro.en, curMicro.hi, curMicro.gu)}
          </span>
          <span className="px-3.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-lg font-bold whitespace-nowrap shrink-0 tabular-nums">
            {curMicro.exprBadge}
          </span>
        </div>
      )}
    </div>
  );
};
