import React, { useEffect, useRef } from 'react';
import { Undo2 } from 'lucide-react';
import { tokenizeForDisplay } from '../utils/calculatorEngine';

interface CalculatorDisplayProps {
  expression: string;
  livePreview: string;
  errorMessage: string | null;
  isEvaluated: boolean;
  useThousandSeparator: boolean;
  showScientific: boolean;
  showExtraBar: boolean;
  canUndo: boolean;
  memoryValue: number | null;
  onToggleScientific: () => void;
  onToggleExtraBar: () => void;
  onUndo: () => void;
  onBackspace: () => void;
  onClearAll: () => void;
  onCopyResult: () => void;
}

export const CalculatorDisplay: React.FC<CalculatorDisplayProps> = ({
  expression,
  livePreview,
  errorMessage,
  isEvaluated,
  useThousandSeparator,
  showScientific,
  showExtraBar,
  canUndo,
  memoryValue,
  onToggleScientific,
  onToggleExtraBar,
  onUndo,
  onBackspace,
  onClearAll,
  onCopyResult,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const longPressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [expression, isEvaluated]);

  const tokens = tokenizeForDisplay(expression, useThousandSeparator);
  const charCount = expression.length;

  const displaySizeClass =
    charCount > 18
      ? 'text-[34px] sm:text-[38px]'
      : charCount > 12
        ? 'text-[40px] sm:text-[46px]'
        : 'text-[48px] sm:text-[54px]';

  const handleBackspacePointerDown = () => {
    longPressTimerRef.current = window.setTimeout(() => {
      onClearAll();
      longPressTimerRef.current = null;
    }, 550);
  };

  const handleBackspacePointerUp = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  return (
    <div className="flex flex-col justify-between bg-[#FCFBF8] dark:bg-[#14120F] px-5 pt-3 pb-3 select-none">
      {/* Subtle memory indicator if memory has a stored value */}
      <div className="h-5 flex items-center justify-between text-xs text-[#8C7E65] dark:text-[#A39376]">
        {memoryValue !== null ? (
          <span className="font-medium text-[#8F650E] dark:text-[#E5C158]">
            Memori tersimpan:{' '}
            <span className="font-numeral text-sm font-semibold">
              {memoryValue.toString().replace('.', ',')}
            </span>
          </span>
        ) : (
          <span />
        )}
      </div>

      {/* Main Expression / Result Area */}
      <div className="flex flex-col items-end justify-end min-h-[96px] sm:min-h-[132px] py-1.5">
        <div
          ref={scrollRef}
          onClick={() => {
            if (isEvaluated && expression) onCopyResult();
          }}
          title={isEvaluated ? 'Ketuk untuk menyalin hasil' : undefined}
          className={`w-full overflow-x-auto no-scrollbar text-right whitespace-nowrap font-normal leading-tight tracking-tight tabular-nums ${displaySizeClass} ${
            isEvaluated ? 'cursor-pointer' : ''
          }`}
        >
          {expression ? (
            <span className="inline-flex items-center justify-end min-w-full">
              {tokens.map((tok, idx) => {
                const isNumeral = tok.kind === 'number';
                if (isEvaluated) {
                  return (
                    <span
                      key={idx}
                      className={`text-[#8F650E] dark:text-[#E5C158] ${
                        isNumeral ? 'font-numeral font-medium' : ''
                      }`}
                    >
                      {tok.text}
                    </span>
                  );
                }
                const colorClass =
                  tok.kind === 'operator'
                    ? 'text-[#986B10] dark:text-[#E5C158]'
                    : tok.kind === 'func'
                      ? 'text-[#986B10] dark:text-[#E5C158]'
                      : 'text-[#1C1812] dark:text-[#F7F3E8]';
                return (
                  <span
                    key={idx}
                    className={`${colorClass} ${
                      isNumeral ? 'font-numeral font-medium' : ''
                    }`}
                  >
                    {tok.text}
                  </span>
                );
              })}
              {!isEvaluated && (
                <span
                  aria-hidden="true"
                  className="inline-block w-[2px] h-[0.95em] bg-[#986B10] dark:bg-[#E5C158] ml-[2px] animate-cursor-blink align-middle"
                />
              )}
            </span>
          ) : (
            <span className="inline-flex items-center justify-end min-w-full text-[#C8BEA8] dark:text-[#574E3E]">
              <span
                aria-hidden="true"
                className="inline-block w-[2px] h-[0.95em] bg-[#986B10] dark:bg-[#E5C158] animate-cursor-blink align-middle"
              />
            </span>
          )}
        </div>

        {/* Live Preview / Error Line */}
        <div
          className="w-full text-right mt-1.5 min-h-[32px] flex items-center justify-end tabular-nums"
          aria-live="polite"
        >
          {errorMessage ? (
            <span className="text-base font-medium text-red-700 dark:text-red-400">
              {errorMessage}
            </span>
          ) : (
            <span className="text-[28px] sm:text-[30px] font-medium font-numeral text-[#7D725D] dark:text-[#AFA289] truncate">
              {livePreview}
            </span>
          )}
        </div>
      </div>

      {/* Middle Action Toolbar: Luxury Gold Medallion Controls */}
      <div className="flex items-center justify-between pt-1.5 pb-0.5">
        <div className="flex items-center gap-2">
          {/* Luxury Three-Diamond / Three-Dot Medallion Button */}
          <button
            type="button"
            onClick={onToggleExtraBar}
            aria-label="Menu memori dan konstanta"
            aria-pressed={showExtraBar}
            className={`h-[40px] px-3.5 flex items-center justify-center rounded-full border transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8891E] ${
              showExtraBar
                ? 'border-[#B8891E] bg-gradient-to-b from-[#C99B2E] to-[#986B10] text-white shadow-sm shadow-[#986B10]/25'
                : 'border-[#DFCFA8] dark:border-[#3D3321] bg-gradient-to-b from-[#FFFFFF] to-[#F7F0DF] dark:from-[#211D16] dark:to-[#181510] text-[#94680E] dark:text-[#E5C158] hover:border-[#C89D3C] shadow-xs'
            }`}
          >
            <svg
              width="24"
              height="10"
              viewBox="0 0 24 10"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d="M4 2L6.5 5L4 8L1.5 5L4 2Z" fill="currentColor" />
              <path d="M12 1.2L15 5L12 8.8L9 5L12 1.2Z" fill="currentColor" />
              <path d="M20 2L22.5 5L20 8L17.5 5L20 2Z" fill="currentColor" />
            </svg>
          </button>

          {/* Luxury Architectural Arrow Medallion Button (Scientific Mode Toggle) */}
          <button
            type="button"
            onClick={onToggleScientific}
            aria-label={showScientific ? 'Tutup mode ilmiah' : 'Buka mode ilmiah'}
            aria-expanded={showScientific}
            className={`h-[40px] w-[42px] flex items-center justify-center rounded-full border transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8891E] ${
              showScientific
                ? 'border-[#B8891E] bg-gradient-to-b from-[#C99B2E] to-[#986B10] text-white shadow-sm shadow-[#986B10]/25'
                : 'border-[#DFCFA8] dark:border-[#3D3321] bg-gradient-to-b from-[#FFFFFF] to-[#F7F0DF] dark:from-[#211D16] dark:to-[#181510] text-[#94680E] dark:text-[#E5C158] hover:border-[#C89D3C] shadow-xs'
            }`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className={`transition-transform duration-200 ${
                showScientific ? 'rotate-180' : ''
              }`}
            >
              <path
                d="M4.5 12.25L10 6.75L15.5 12.25"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M7 14.75L10 11.75L13 14.75"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.7"
              />
            </svg>
          </button>

          {/* Luxury Undo Medallion */}
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              aria-label="Urungkan perubahan terakhir"
              className="h-[40px] w-[42px] flex items-center justify-center rounded-full border border-[#DFCFA8] dark:border-[#3D3321] bg-gradient-to-b from-[#FFFFFF] to-[#F7F0DF] dark:from-[#211D16] dark:to-[#181510] text-[#94680E] dark:text-[#E5C158] hover:border-[#C89D3C] shadow-xs active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8891E]"
            >
              <Undo2 className="w-4 h-4 stroke-[2]" />
            </button>
          )}
        </div>

        {/* Sculpted Metallic Gold Backspace Badge */}
        <button
          type="button"
          onClick={onBackspace}
          onPointerDown={handleBackspacePointerDown}
          onPointerUp={handleBackspacePointerUp}
          onPointerLeave={handleBackspacePointerUp}
          aria-label="Hapus satu karakter (tahan untuk hapus semua)"
          className="min-h-[44px] min-w-[54px] flex items-center justify-end pr-0.5 rounded-lg hover:brightness-105 active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8891E]"
        >
          <svg
            width="34"
            height="24"
            viewBox="0 0 34 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="drop-shadow-xs"
          >
            <defs>
              <linearGradient id="goldBackspaceGrad" x1="2" y1="2" x2="32" y2="22" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#DFB958" />
                <stop offset="50%" stopColor="#B8891E" />
                <stop offset="100%" stopColor="#8E640C" />
              </linearGradient>
            </defs>
            <path
              d="M9.6 2.2C10.2 1.45 11.1 1 12.06 1H29.5C31.16 1 32.5 2.34 32.5 4V20C32.5 21.66 31.16 23 29.5 23H12.06C11.1 23 10.2 22.55 9.6 21.8L2.1 12.95C1.63 12.4 1.63 11.6 2.1 11.05L9.6 2.2Z"
              fill="url(#goldBackspaceGrad)"
              stroke="#F3DC96"
              strokeWidth="0.8"
            />
            <path
              d="M17.5 8.5L24.5 15.5M24.5 8.5L17.5 15.5"
              stroke="#FFFDF7"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};
