import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Copy, Check, Trash2, Clock, Calculator } from 'lucide-react';
import { ActiveToolTab, HistoryEntry } from '../types/calculator';
import { UNIT_CATEGORIES, UnitCategoryId, convertUnitValue } from '../utils/unitConverter';
import { formatNumber } from '../utils/calculatorEngine';

interface SidePanelContentProps {
  activeTab: ActiveToolTab;
  onChangeTab: (tab: ActiveToolTab) => void;
  history: HistoryEntry[];
  useThousandSeparator: boolean;
  onSelectHistoryExpression: (entry: HistoryEntry, mode: 'expression' | 'result') => void;
  onClearHistory: () => void;
  onInsertConvertedValue: (formattedValue: string) => void;
}

export const SidePanelContent: React.FC<SidePanelContentProps> = ({
  activeTab,
  onChangeTab,
  history,
  useThousandSeparator,
  onSelectHistoryExpression,
  onClearHistory,
  onInsertConvertedValue,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Unit Converter state
  const [categoryId, setCategoryId] = useState<UnitCategoryId>('length');
  const currentCategory = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === categoryId) ?? UNIT_CATEGORIES[0],
    [categoryId]
  );

  const [fromUnitId, setFromUnitId] = useState<string>('km');
  const [toUnitId, setToUnitId] = useState<string>('m');
  const [inputAmount, setInputAmount] = useState<string>('1');

  const fromUnit =
    currentCategory.units.find((u) => u.id === fromUnitId) ?? currentCategory.units[0];
  const toUnit =
    currentCategory.units.find((u) => u.id === toUnitId) ??
    currentCategory.units[1] ??
    currentCategory.units[0];

  const handleCategoryChange = (nextId: UnitCategoryId) => {
    setCategoryId(nextId);
    const cat = UNIT_CATEGORIES.find((c) => c.id === nextId) ?? UNIT_CATEGORIES[0];
    setFromUnitId(cat.units[0].id);
    setToUnitId((cat.units[1] ?? cat.units[0]).id);
  };

  const handleSwapUnits = () => {
    setFromUnitId(toUnit.id);
    setToUnitId(fromUnit.id);
  };

  const convertedNumeric = useMemo(() => {
    const normalized = inputAmount.replace(/\./g, '').replace(',', '.');
    const parsed = Number(normalized);
    if (inputAmount.trim() === '' || Number.isNaN(parsed)) return null;
    return convertUnitValue(parsed, fromUnit, toUnit);
  }, [inputAmount, fromUnit, toUnit]);

  const convertedFormatted =
    convertedNumeric !== null
      ? formatNumber(convertedNumeric, useThousandSeparator)
      : '0';

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1400);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const formatTimeLabel = (ts: number) => {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  };

  return (
    <div className="flex flex-col h-full bg-[#FCFBF8] dark:bg-[#14120F] text-[#1C1812] dark:text-[#F7F3E8]">
      {/* Segmented Tab Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#E6DEC8] dark:border-[#2C2519]">
        <div className="flex items-center gap-1 p-1 bg-[#EFE8D6] dark:bg-[#1E1A14] rounded-lg">
          <button
            type="button"
            onClick={() => onChangeTab('history')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'history'
                ? 'bg-[#FCFBF8] dark:bg-[#14120F] text-[#94680E] dark:text-[#E5C158] shadow-xs'
                : 'text-[#6D6250] dark:text-[#AFA289] hover:text-[#1C1812] dark:hover:text-[#F7F3E8]'
            }`}
          >
            Riwayat ({history.length})
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('converter')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'converter'
                ? 'bg-[#FCFBF8] dark:bg-[#14120F] text-[#94680E] dark:text-[#E5C158] shadow-xs'
                : 'text-[#6D6250] dark:text-[#AFA289] hover:text-[#1C1812] dark:hover:text-[#F7F3E8]'
            }`}
          >
            Konverter Satuan
          </button>
        </div>

        {activeTab === 'history' && history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="min-h-[36px] px-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 rounded-md hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus
          </button>
        )}
      </div>

      {/* Content */}
      {activeTab === 'history' ? (
        <div className="flex-1 overflow-y-auto divide-y divide-[#EFE8D6] dark:divide-[#262016]">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center px-6 py-16">
              <div className="w-12 h-12 rounded-full bg-[#F4EDE0] dark:bg-[#211C15] flex items-center justify-center mb-3 text-[#94680E] dark:text-[#E5C158]">
                <Clock className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-[#3B3326] dark:text-[#E7DEC8]">
                Belum ada riwayat perhitungan
              </p>
              <p className="text-xs text-[#7D725D] dark:text-[#9D9078] mt-1 max-w-[240px]">
                Setiap perhitungan yang diselesaikan dengan tombol = akan tersimpan di sini.
              </p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="group px-4 py-3.5 hover:bg-[#F7F1E3]/70 dark:hover:bg-[#1E1A14]/60 transition-colors"
              >
                <div className="flex items-center justify-between text-xs text-[#8C7E65] dark:text-[#9D9078] mb-1">
                  <span>{formatTimeLabel(item.timestamp)}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.result)}
                      className="px-2 py-0.5 text-[11px] font-medium text-[#7D725D] dark:text-[#AFA289] hover:text-[#94680E] dark:hover:text-[#E5C158] rounded inline-flex items-center gap-1"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectHistoryExpression(item, 'expression')}
                  className="w-full text-right block cursor-pointer"
                  title="Ketuk untuk memuat ulang ekspresi"
                >
                  <div className="text-base font-numeral font-medium text-[#5A5040] dark:text-[#D5C9B0] break-all">
                    {item.expression}
                  </div>
                  <div className="text-2xl font-semibold font-numeral text-[#94680E] dark:text-[#E5C158] mt-0.5">
                    = {item.result}
                  </div>
                </button>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Category Picker */}
          <div className="flex flex-wrap gap-1.5">
            {UNIT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  categoryId === cat.id
                    ? 'bg-gradient-to-b from-[#C99B2E] to-[#986B10] border-[#B8891E] text-white shadow-xs'
                    : 'bg-white dark:bg-[#1A1611] border-[#DFCFA8] dark:border-[#342C1E] text-[#4A4131] dark:text-[#D5C9B0] hover:bg-[#F7F1E3] dark:hover:bg-[#221D16]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* From Unit */}
          <div className="space-y-2">
            <label
              htmlFor="converter-from-input"
              className="block text-xs font-medium text-[#7D725D] dark:text-[#AFA289]"
            >
              Dari Satuan
            </label>
            <div className="flex gap-2">
              <select
                value={fromUnit.id}
                onChange={(e) => setFromUnitId(e.target.value)}
                aria-label="Pilih satuan asal"
                className="w-40 px-3 py-2.5 text-sm bg-[#F7F3EA] dark:bg-[#1A1611] border border-[#DFCFA8] dark:border-[#342C1E] rounded-lg text-[#1C1812] dark:text-[#F7F3E8] focus:outline-none focus:ring-2 focus:ring-[#B8891E]"
              >
                {currentCategory.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
              <input
                id="converter-from-input"
                type="text"
                inputMode="decimal"
                value={inputAmount}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^-?[\d.,]*$/.test(val)) {
                    setInputAmount(val);
                  }
                }}
                className="flex-1 min-w-0 px-3 py-2.5 text-right text-xl font-semibold font-numeral bg-white dark:bg-[#1A1611] border border-[#DFCFA8] dark:border-[#342C1E] rounded-lg text-[#1C1812] dark:text-[#F7F3E8] focus:outline-none focus:ring-2 focus:ring-[#B8891E]"
                placeholder="0"
              />
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSwapUnits}
              aria-label="Tukar satuan"
              className="min-h-[40px] px-3.5 inline-flex items-center gap-2 text-xs font-medium text-[#94680E] dark:text-[#E5C158] bg-[#F6EFE0] dark:bg-[#221D14] hover:bg-[#EFE3CA] dark:hover:bg-[#2C251A] border border-[#E5D7B7] dark:border-[#3B3120] rounded-lg transition-colors"
            >
              <ArrowLeftRight className="w-4 h-4" />
              Tukar Satuan
            </button>
          </div>

          {/* To Unit */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#7D725D] dark:text-[#AFA289]">
              Ke Satuan
            </label>
            <div className="flex gap-2">
              <select
                value={toUnit.id}
                onChange={(e) => setToUnitId(e.target.value)}
                aria-label="Pilih satuan tujuan"
                className="w-40 px-3 py-2.5 text-sm bg-[#F7F3EA] dark:bg-[#1A1611] border border-[#DFCFA8] dark:border-[#342C1E] rounded-lg text-[#1C1812] dark:text-[#F7F3E8] focus:outline-none focus:ring-2 focus:ring-[#B8891E]"
              >
                {currentCategory.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
              <div className="flex-1 min-w-0 px-3 py-2.5 text-right text-xl font-semibold font-numeral bg-[#F7F3EA] dark:bg-[#1A1611] border border-[#E5D7B7] dark:border-[#2C2519] rounded-lg text-[#94680E] dark:text-[#E5C158] truncate">
                {convertedFormatted}
              </div>
            </div>
          </div>

          {/* Use result in calculator */}
          <button
            type="button"
            onClick={() =>
              onInsertConvertedValue(
                convertedFormatted.replace(/\./g, '')
              )
            }
            className="w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-medium text-white bg-gradient-to-r from-[#C99B2E] via-[#A97B16] to-[#875E0B] hover:brightness-105 rounded-lg transition-all shadow-sm"
          >
            <Calculator className="w-4 h-4" />
            Gunakan Hasil di Kalkulator
          </button>
        </div>
      )}
    </div>
  );
};
