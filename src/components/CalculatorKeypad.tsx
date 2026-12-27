import React from 'react';
import { AngleUnit } from '../utils/calculatorEngine';

interface CalculatorKeypadProps {
  showScientific: boolean;
  showExtraBar: boolean;
  angleUnit: AngleUnit;
  hasMemory: boolean;
  darkMode: boolean;
  soundEnabled: boolean;
  useThousandSeparator: boolean;
  onDigit: (digit: string) => void;
  onComma: () => void;
  onOperator: (op: string) => void;
  onParenthesis: () => void;
  onPercent: () => void;
  onClear: () => void;
  onEquals: () => void;
  onFunction: (fn: string) => void;
  onConstant: (constant: string) => void;
  onToggleAngleUnit: () => void;
  onMemoryAction: (action: 'MC' | 'MR' | 'M+' | 'M-') => void;
  onToggleDarkMode: () => void;
  onToggleSound: () => void;
  onToggleThousandSeparator: () => void;
}

export const CalculatorKeypad: React.FC<CalculatorKeypadProps> = ({
  showScientific,
  showExtraBar,
  angleUnit,
  hasMemory,
  darkMode,
  soundEnabled,
  useThousandSeparator,
  onDigit,
  onComma,
  onOperator,
  onParenthesis,
  onPercent,
  onClear,
  onEquals,
  onFunction,
  onConstant,
  onToggleAngleUnit,
  onMemoryAction,
  onToggleDarkMode,
  onToggleSound,
  onToggleThousandSeparator,
}) => {
  const baseCellClass =
    'flex items-center justify-center bg-[#FCFBF8] dark:bg-[#14120F] hover:bg-[#F7F1E3] dark:hover:bg-[#1E1A14] active:bg-[#EFE5CD] dark:active:bg-[#272118] transition-colors duration-100 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B8891E]';

  const digitTextClass =
    'text-[24px] sm:text-[26px] font-normal text-[#1C1812] dark:text-[#F7F3E8] tabular-nums';

  const numeralKeyClass =
    'text-[30px] sm:text-[32px] font-medium font-numeral text-[#1C1812] dark:text-[#F7F3E8]';

  const goldActionClass =
    'text-[25px] sm:text-[27px] font-semibold text-[#94680E] dark:text-[#E5C158]';

  const goldOpClass =
    'text-[29px] sm:text-[31px] font-normal text-[#94680E] dark:text-[#E5C158]';

  return (
    <div className="flex flex-col border-t border-[#E6DEC8] dark:border-[#2C2519] bg-[#FCFBF8] dark:bg-[#14120F] pb-[var(--safe-bottom)] lg:pb-0">
      {/* Memory, Constants & Quick Preferences Bar (toggled by three-diamond button) */}
      {showExtraBar && (
        <div className="flex flex-col border-b border-[#E6DEC8] dark:border-[#2C2519]">
          <div className="grid grid-cols-6 gap-px bg-[#E6DEC8] dark:bg-[#2C2519] border-b border-[#E6DEC8] dark:border-[#2C2519]">
            {(['MC', 'MR', 'M+', 'M-'] as const).map((mem) => (
              <button
                key={mem}
                type="button"
                onClick={() => onMemoryAction(mem)}
                disabled={(mem === 'MC' || mem === 'MR') && !hasMemory}
                className={`h-10 text-xs font-semibold tracking-wide ${baseCellClass} ${
                  (mem === 'MC' || mem === 'MR') && !hasMemory
                    ? 'text-[#C6BCA8] dark:text-[#574E3E] cursor-not-allowed'
                    : 'text-[#94680E] dark:text-[#E5C158]'
                }`}
              >
                {mem === 'M-' ? 'M−' : mem}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onConstant('π')}
              className={`h-10 text-sm font-medium text-[#1C1812] dark:text-[#F7F3E8] ${baseCellClass}`}
            >
              π
            </button>
            <button
              type="button"
              onClick={() => onConstant('e')}
              className={`h-10 text-sm font-medium text-[#1C1812] dark:text-[#F7F3E8] ${baseCellClass}`}
            >
              e
            </button>
          </div>
          <div className="grid grid-cols-3 gap-px bg-[#E6DEC8] dark:bg-[#2C2519]">
            <button
              type="button"
              onClick={onToggleDarkMode}
              className={`h-9 text-xs font-medium text-[#6D6250] dark:text-[#AFA289] ${baseCellClass}`}
            >
              Tema: <span className="ml-1 font-semibold text-[#94680E] dark:text-[#E5C158]">{darkMode ? 'Gelap' : 'Terang'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleThousandSeparator}
              className={`h-9 text-xs font-medium text-[#6D6250] dark:text-[#AFA289] ${baseCellClass}`}
            >
              Titik: <span className="ml-1 font-semibold text-[#94680E] dark:text-[#E5C158]">{useThousandSeparator ? 'Aktif' : 'Mati'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className={`h-9 text-xs font-medium text-[#6D6250] dark:text-[#AFA289] ${baseCellClass}`}
            >
              Suara: <span className="ml-1 font-semibold text-[#94680E] dark:text-[#E5C158]">{soundEnabled ? 'Aktif' : 'Mati'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Scientific Bar (toggled by arrow button) */}
      {showScientific && (
        <div className="grid grid-cols-5 gap-px bg-[#E6DEC8] dark:bg-[#2C2519] border-b border-[#E6DEC8] dark:border-[#2C2519]">
          <button
            type="button"
            onClick={onToggleAngleUnit}
            className={`h-10 text-xs font-semibold text-[#94680E] dark:text-[#E5C158] ${baseCellClass}`}
          >
            {angleUnit}
          </button>
          <button
            type="button"
            onClick={() => onFunction('sin(')}
            className={`h-10 text-sm font-medium text-[#3B3326] dark:text-[#E7DEC8] ${baseCellClass}`}
          >
            sin
          </button>
          <button
            type="button"
            onClick={() => onFunction('cos(')}
            className={`h-10 text-sm font-medium text-[#3B3326] dark:text-[#E7DEC8] ${baseCellClass}`}
          >
            cos
          </button>
          <button
            type="button"
            onClick={() => onFunction('tan(')}
            className={`h-10 text-sm font-medium text-[#3B3326] dark:text-[#E7DEC8] ${baseCellClass}`}
          >
            tan
          </button>
          <button
            type="button"
            onClick={() => onFunction('√(')}
            className={`h-10 text-base font-medium text-[#3B3326] dark:text-[#E7DEC8] ${baseCellClass}`}
          >
            √
          </button>

          <button
            type="button"
            onClick={() => onOperator('^')}
            className={`h-10 text-sm font-medium text-[#3B3326] dark:text-[#E7DEC8] ${baseCellClass}`}
          >
            xʸ
          </button>
          <button
            type="button"
            onClick={() => onFunction('log(')}
            className={`h-10 text-sm font-medium text-[#3B3326] dark:text-[#E7DEC8] ${baseCellClass}`}
          >
            log
          </button>
          <button
            type="button"
            onClick={() => onFunction('ln(')}
            className={`h-10 text-sm font-medium text-[#3B3326] dark:text-[#E7DEC8] ${baseCellClass}`}
          >
            ln
          </button>
          <button
            type="button"
            onClick={() => onConstant('!')}
            className={`h-10 text-sm font-medium text-[#3B3326] dark:text-[#E7DEC8] ${baseCellClass}`}
          >
            x!
          </button>
          <button
            type="button"
            onClick={() => onConstant('π')}
            className={`h-10 text-sm font-medium text-[#3B3326] dark:text-[#E7DEC8] ${baseCellClass}`}
          >
            π
          </button>
        </div>
      )}

      {/* Standard 4x5 Keypad Grid with Luxury Champagne Hairline Dividers */}
      <div className="grid grid-cols-4 gap-px bg-[#E6DEC8] dark:bg-[#2C2519]">
        {/* Row 1 */}
        <button
          type="button"
          onClick={onClear}
          aria-label="Hapus semua"
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${goldActionClass}`}
        >
          C
        </button>
        <button
          type="button"
          onClick={onParenthesis}
          aria-label="Tanda kurung"
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${digitTextClass}`}
        >
          ( )
        </button>
        <button
          type="button"
          onClick={onPercent}
          aria-label="Persen"
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${digitTextClass}`}
        >
          %
        </button>
        <button
          type="button"
          onClick={() => onOperator('÷')}
          aria-label="Bagi"
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${goldOpClass}`}
        >
          ÷
        </button>

        {/* Row 2 */}
        <button
          type="button"
          onClick={() => onDigit('7')}
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${numeralKeyClass}`}
        >
          7
        </button>
        <button
          type="button"
          onClick={() => onDigit('8')}
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${numeralKeyClass}`}
        >
          8
        </button>
        <button
          type="button"
          onClick={() => onDigit('9')}
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${numeralKeyClass}`}
        >
          9
        </button>
        <button
          type="button"
          onClick={() => onOperator('×')}
          aria-label="Kali"
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${goldOpClass}`}
        >
          ×
        </button>

        {/* Row 3 */}
        <button
          type="button"
          onClick={() => onDigit('4')}
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${numeralKeyClass}`}
        >
          4
        </button>
        <button
          type="button"
          onClick={() => onDigit('5')}
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${numeralKeyClass}`}
        >
          5
        </button>
        <button
          type="button"
          onClick={() => onDigit('6')}
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${numeralKeyClass}`}
        >
          6
        </button>
        <button
          type="button"
          onClick={() => onOperator('−')}
          aria-label="Kurang"
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${goldOpClass}`}
        >
          −
        </button>

        {/* Row 4 */}
        <button
          type="button"
          onClick={() => onDigit('1')}
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${numeralKeyClass}`}
        >
          1
        </button>
        <button
          type="button"
          onClick={() => onDigit('2')}
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${numeralKeyClass}`}
        >
          2
        </button>
        <button
          type="button"
          onClick={() => onDigit('3')}
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${numeralKeyClass}`}
        >
          3
        </button>
        <button
          type="button"
          onClick={() => onOperator('+')}
          aria-label="Tambah"
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${goldOpClass}`}
        >
          +
        </button>

        {/* Row 5 */}
        <button
          type="button"
          onClick={() => onDigit('0')}
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${numeralKeyClass}`}
        >
          0
        </button>
        <button
          type="button"
          onClick={() => onDigit('00')}
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${numeralKeyClass}`}
        >
          00
        </button>
        <button
          type="button"
          onClick={onComma}
          aria-label="Koma desimal"
          className={`h-[62px] sm:h-[72px] ${baseCellClass} ${digitTextClass}`}
        >
          ,
        </button>
        <button
          type="button"
          onClick={onEquals}
          aria-label="Sama dengan"
          className="h-[62px] sm:h-[72px] flex items-center justify-center bg-gradient-to-br from-[#C99B2E] via-[#A97B16] to-[#875E0B] hover:brightness-105 active:brightness-95 text-[#FFFDF7] text-[32px] font-normal shadow-inner transition-all duration-100 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FFF3CC]"
        >
          =
        </button>
      </div>
    </div>
  );
};
