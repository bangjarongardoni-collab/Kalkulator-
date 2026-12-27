import React from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { PercentMode } from '../utils/calculatorEngine';

interface CalculatorSettingsViewProps {
  percentMode: PercentMode;
  onClose: () => void;
  onChangePercentMode: (mode: PercentMode) => void;
}

export const CalculatorSettingsView: React.FC<CalculatorSettingsViewProps> = ({
  percentMode,
  onClose,
  onChangePercentMode,
}) => {
  const previewResult = percentMode === 'value' ? '100,5' : '150';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F4EFE6] dark:bg-[#0D0B09] lg:bg-black/55 lg:backdrop-blur-[2px] lg:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pengaturan Kalkulator"
        className="w-full h-full lg:h-auto lg:max-h-[90vh] lg:max-w-[440px] bg-[#F7F3EA] dark:bg-[#12100D] text-[#1C1812] dark:text-[#F7F3E8] lg:rounded-2xl lg:border lg:border-[#DFCFA8] dark:lg:border-[#342C1E] lg:shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Bar: Luxury Obsidian & Champagne Gold */}
        <header className="pt-[var(--safe-top)] lg:pt-0 bg-[#171410] dark:bg-[#0D0B08] border-b border-[#C89D3C]/35 text-[#FBF8F1] shrink-0 select-none">
          <div className="relative h-[56px] px-3 flex items-center justify-center">
            <button
              type="button"
              onClick={onClose}
              aria-label="Kembali ke kalkulator"
              className="absolute left-3 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full border border-[#C89D3C]/35 bg-[#231E17] hover:border-[#E5C158]/75 hover:bg-[#2B251B] active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158]"
            >
              <ArrowLeft className="w-[18px] h-[18px] text-[#E5C158]" />
            </button>
            <h2 className="text-[19px] font-medium tracking-tight text-[#FBF8F1]">
              Kalkulator
            </h2>
          </div>
        </header>

        {/* Scrollable Settings Body */}
        <div className="flex-1 overflow-y-auto px-4 pt-5 pb-[calc(1.25rem+var(--safe-bottom))]">
          <p className="px-1 mb-2.5 text-[13px] font-semibold tracking-tight text-[#7A6F5A] dark:text-[#B5A88F]">
            Penambahan dan pengurangan persen
          </p>

          <div className="space-y-3">
            {/* Live Preview Card */}
            <div className="rounded-2xl bg-[#FCFBF8] dark:bg-[#191611] border border-[#E6DEC8] dark:border-[#2C2519] px-5 py-5 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-medium text-[#9A8D74] dark:text-[#8E816A]">
                  Contoh perhitungan
                </span>
                <span className="text-[12px] font-medium text-[#94680E] dark:text-[#E5C158]">
                  {percentMode === 'value' ? 'Nilai desimal' : 'Rasio persen'}
                </span>
              </div>

              <div className="text-right">
                <div className="inline-flex items-baseline justify-end text-[22px] leading-snug tracking-tight">
                  <span className="font-numeral font-medium text-[#7D725D] dark:text-[#AFA289]">
                    100
                  </span>
                  <span className="text-[#94680E] dark:text-[#E5C158] mx-0.5">+</span>
                  <span className="font-numeral font-medium text-[#7D725D] dark:text-[#AFA289]">
                    50
                  </span>
                  <span className="text-[#94680E] dark:text-[#E5C158] text-[19px] ml-0.5">
                    %
                  </span>
                </div>

                <div className="mt-1 flex items-center justify-end gap-1.5">
                  <span className="text-[30px] font-normal text-[#94680E] dark:text-[#E5C158] leading-none">
                    =
                  </span>
                  <span className="text-[46px] font-semibold font-numeral text-[#1C1812] dark:text-[#F7F3E8] leading-none tracking-tight">
                    {previewResult}
                  </span>
                </div>
              </div>
            </div>

            {/* Option 1: Berdasarkan nilai */}
            <button
              type="button"
              onClick={() => onChangePercentMode('value')}
              aria-pressed={percentMode === 'value'}
              className={`w-full text-left rounded-2xl border px-5 py-4 flex items-center justify-between gap-4 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8891E] ${
                percentMode === 'value'
                  ? 'bg-gradient-to-br from-[#FFFDF8] to-[#FAF1DC] dark:from-[#211C13] dark:to-[#17130D] border-[#C89D3C] dark:border-[#E5C158]/65 ring-1 ring-[#C89D3C]/20 shadow-xs'
                  : 'bg-[#FCFBF8] dark:bg-[#191611] border-[#E6DEC8] dark:border-[#2C2519] hover:border-[#D3C197] dark:hover:border-[#443927]'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div
                  className={`text-[15px] font-semibold leading-snug ${
                    percentMode === 'value'
                      ? 'text-[#8C610B] dark:text-[#E5C158]'
                      : 'text-[#1C1812] dark:text-[#F7F3E8]'
                  }`}
                >
                  Berdasarkan nilai
                </div>
                <p className="text-[13px] leading-relaxed text-[#675C4A] dark:text-[#AFA289]">
                  Ubah persentase menjadi desimal, lalu tambah atau kurangkan
                </p>
              </div>

              <div className="shrink-0 flex items-center justify-center">
                {percentMode === 'value' ? (
                  <span className="w-6 h-6 rounded-full bg-gradient-to-b from-[#C99B2E] to-[#986B10] text-white flex items-center justify-center shadow-2xs">
                    <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                  </span>
                ) : (
                  <span className="w-6 h-6 rounded-full border border-[#DFCFA8] dark:border-[#3A3122]" />
                )}
              </div>
            </button>

            {/* Option 2: Berdasarkan rasio */}
            <button
              type="button"
              onClick={() => onChangePercentMode('ratio')}
              aria-pressed={percentMode === 'ratio'}
              className={`w-full text-left rounded-2xl border px-5 py-4 flex items-center justify-between gap-4 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8891E] ${
                percentMode === 'ratio'
                  ? 'bg-gradient-to-br from-[#FFFDF8] to-[#FAF1DC] dark:from-[#211C13] dark:to-[#17130D] border-[#C89D3C] dark:border-[#E5C158]/65 ring-1 ring-[#C89D3C]/20 shadow-xs'
                  : 'bg-[#FCFBF8] dark:bg-[#191611] border-[#E6DEC8] dark:border-[#2C2519] hover:border-[#D3C197] dark:hover:border-[#443927]'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div
                  className={`text-[15px] font-semibold leading-snug ${
                    percentMode === 'ratio'
                      ? 'text-[#8C610B] dark:text-[#E5C158]'
                      : 'text-[#1C1812] dark:text-[#F7F3E8]'
                  }`}
                >
                  Berdasarkan rasio
                </div>
                <p className="text-[13px] leading-relaxed text-[#675C4A] dark:text-[#AFA289]">
                  Terapkan persentase ke hasil sebelumnya terlebih dahulu, lalu tambah atau kurangkan — sempurna untuk diskon
                </p>
              </div>

              <div className="shrink-0 flex items-center justify-center">
                {percentMode === 'ratio' ? (
                  <span className="w-6 h-6 rounded-full bg-gradient-to-b from-[#C99B2E] to-[#986B10] text-white flex items-center justify-center shadow-2xs">
                    <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                  </span>
                ) : (
                  <span className="w-6 h-6 rounded-full border border-[#DFCFA8] dark:border-[#3A3122]" />
                )}
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
