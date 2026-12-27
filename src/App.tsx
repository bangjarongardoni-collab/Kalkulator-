import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  History as HistoryIcon,
  X,
} from 'lucide-react';
import { CalculatorDisplay } from './components/CalculatorDisplay';
import { CalculatorKeypad } from './components/CalculatorKeypad';
import { CalculatorSettingsView } from './components/CalculatorSettingsView';
import { SidePanelContent } from './components/SidePanelContent';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  ActiveToolTab,
  CalculatorSettings,
  HistoryEntry,
} from './types/calculator';
import {
  determineSmartParenthesis,
  evaluateExpression,
  formatNumber,
  isEvaluatableForPreview,
  isOperatorChar,
  normalizeInputChar,
} from './utils/calculatorEngine';

const HISTORY_STORAGE_KEY = 'kalkulator_riwayat_v1';
const SETTINGS_STORAGE_KEY = 'kalkulator_pengaturan_v1';

interface UndoSnapshot {
  expression: string;
  isEvaluated: boolean;
}

const DEFAULT_SETTINGS: CalculatorSettings = {
  useThousandSeparator: true,
  angleUnit: 'DEG',
  percentMode: 'value',
  soundEnabled: false,
  darkMode: false,
};

function loadInitialHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialSettings(): CalculatorSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [expression, setExpression] = useState<string>('');
  const [isEvaluated, setIsEvaluated] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [undoStack, setUndoStack] = useState<UndoSnapshot[]>([]);

  const [showScientific, setShowScientific] = useState<boolean>(false);
  const [showExtraBar, setShowExtraBar] = useState<boolean>(false);
  const [memoryValue, setMemoryValue] = useState<number | null>(null);

  const [history, setHistory] = useState<HistoryEntry[]>(loadInitialHistory);
  const [settings, setSettings] = useState<CalculatorSettings>(loadInitialSettings);

  const [activeToolTab, setActiveToolTab] = useState<ActiveToolTab>('history');
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [toastText, setToastText] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);


  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr));
    }, 1800);
  }, []);

  const playClickSound = useCallback(() => {
    if (!settings.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.035);
    } catch {
      // Ignore audio errors
    }
  }, [settings.soundEnabled]);

  const pushUndoSnapshot = useCallback(
    (expr: string, evaluated: boolean) => {
      setUndoStack((prev) => [...prev.slice(-24), { expression: expr, isEvaluated: evaluated }]);
    },
    []
  );

  // Live preview calculation while typing, or echo result when evaluated
  const livePreview = useMemo(() => {
    if (!expression) return '';
    if (isEvaluated) {
      const res = evaluateExpression(expression, {
        angleUnit: settings.angleUnit,
        useThousandSeparator: settings.useThousandSeparator,
        percentMode: settings.percentMode,
      });
      return res.ok && res.formatted ? res.formatted : '';
    }
    if (!isEvaluatableForPreview(expression)) {
      return '';
    }
    const preview = evaluateExpression(expression, {
      angleUnit: settings.angleUnit,
      useThousandSeparator: settings.useThousandSeparator,
      forLivePreview: true,
      percentMode: settings.percentMode,
    });
    if (preview.ok && preview.formatted !== undefined) {
      return preview.formatted;
    }
    return '';
  }, [
    expression,
    isEvaluated,
    settings.angleUnit,
    settings.useThousandSeparator,
    settings.percentMode,
  ]);

  const handleDigit = useCallback(
    (digit: string) => {
      playClickSound();
      setErrorMessage(null);

      if (isEvaluated) {
        pushUndoSnapshot(expression, true);
        setIsEvaluated(false);
        setExpression(digit === '00' ? '0' : digit);
        return;
      }

      setExpression((prev) => {
        // Prevent leading zeros like 00 or 05 (unless after comma)
        const lastNumberMatch = prev.match(/([0-9,]+)$/);
        const currentNum = lastNumberMatch ? lastNumberMatch[1] : '';

        if (digit === '00') {
          if (currentNum === '' || currentNum === '0') {
            return currentNum === '0' ? prev : prev + '0';
          }
          return prev + '00';
        }

        if (currentNum === '0') {
          if (digit === '0') return prev;
          return prev.slice(0, -1) + digit;
        }

        return prev + digit;
      });
    },
    [expression, isEvaluated, playClickSound, pushUndoSnapshot]
  );

  const handleComma = useCallback(() => {
    playClickSound();
    setErrorMessage(null);

    if (isEvaluated) {
      pushUndoSnapshot(expression, true);
      setIsEvaluated(false);
      setExpression('0,');
      return;
    }

    setExpression((prev) => {
      const lastNumberMatch = prev.match(/([0-9,]+)$/);
      const currentNum = lastNumberMatch ? lastNumberMatch[1] : '';
      if (currentNum.includes(',')) {
        return prev;
      }
      if (currentNum === '') {
        const lastChar = prev.slice(-1);
        if (lastChar === ')' || lastChar === '%' || lastChar === 'π' || lastChar === 'e' || lastChar === '!') {
          return prev + '×0,';
        }
        return prev + '0,';
      }
      return prev + ',';
    });
  }, [expression, isEvaluated, playClickSound, pushUndoSnapshot]);

  const handleOperator = useCallback(
    (op: string) => {
      playClickSound();
      setErrorMessage(null);

      if (isEvaluated) {
        setIsEvaluated(false);
        setExpression((prev) => (prev ? prev + op : op === '−' ? '−' : ''));
        return;
      }

      setExpression((prev) => {
        if (!prev) {
          return op === '−' ? '−' : '';
        }
        const last = prev.slice(-1);
        if (last === '(') {
          return op === '−' ? prev + '−' : prev;
        }
        if (isOperatorChar(last)) {
          // Allow replacing previous operator cleanly (avoid replacing unary minus after '(')
          if (prev.length >= 2 && prev.slice(-2, -1) === '(' && last === '−') {
            return prev;
          }
          return prev.slice(0, -1) + op;
        }
        if (last === ',') {
          return prev + '0' + op;
        }
        return prev + op;
      });
    },
    [isEvaluated, playClickSound]
  );

  const handleParenthesis = useCallback(() => {
    playClickSound();
    setErrorMessage(null);

    if (isEvaluated) {
      pushUndoSnapshot(expression, true);
      setIsEvaluated(false);
      setExpression((prev) => (prev ? `${prev}×(` : '('));
      return;
    }

    setExpression((prev) => {
      const paren = determineSmartParenthesis(prev);
      return prev + paren;
    });
  }, [expression, isEvaluated, playClickSound, pushUndoSnapshot]);

  const handlePercent = useCallback(() => {
    playClickSound();
    setErrorMessage(null);

    if (isEvaluated) {
      setIsEvaluated(false);
    }

    setExpression((prev) => {
      if (!prev) return '';
      const last = prev.slice(-1);
      if (isOperatorChar(last) || last === '(' || last === '%') {
        return prev;
      }
      return prev + '%';
    });
  }, [isEvaluated, playClickSound]);

  const handleFunction = useCallback(
    (fn: string) => {
      playClickSound();
      setErrorMessage(null);

      if (isEvaluated) {
        pushUndoSnapshot(expression, true);
        setIsEvaluated(false);
        setExpression(fn);
        return;
      }

      setExpression((prev) => prev + fn);
    },
    [expression, isEvaluated, playClickSound, pushUndoSnapshot]
  );

  const handleConstant = useCallback(
    (constant: string) => {
      playClickSound();
      setErrorMessage(null);

      if (constant === '!') {
        if (!expression) return;
        const last = expression.slice(-1);
        if (isOperatorChar(last) || last === '(') return;
        setIsEvaluated(false);
        setExpression((prev) => prev + '!');
        return;
      }

      if (isEvaluated) {
        pushUndoSnapshot(expression, true);
        setIsEvaluated(false);
        setExpression(constant);
        return;
      }

      setExpression((prev) => prev + constant);
    },
    [expression, isEvaluated, playClickSound, pushUndoSnapshot]
  );

  const handleClear = useCallback(() => {
    playClickSound();
    setErrorMessage(null);
    if (expression) {
      pushUndoSnapshot(expression, isEvaluated);
    }
    setExpression('');
    setIsEvaluated(false);
  }, [expression, isEvaluated, playClickSound, pushUndoSnapshot]);

  const handleBackspace = useCallback(() => {
    playClickSound();
    setErrorMessage(null);

    if (isEvaluated) {
      setIsEvaluated(false);
    }

    setExpression((prev) => {
      if (!prev) return '';
      const fnMatch = prev.match(/(sin\(|cos\(|tan\(|log\(|ln\(|√\()$/);
      if (fnMatch) {
        return prev.slice(0, -fnMatch[0].length);
      }
      return prev.slice(0, -1);
    });
  }, [isEvaluated, playClickSound]);

  const handleEquals = useCallback(() => {
    playClickSound();
    if (!expression) return;

    const result = evaluateExpression(expression, {
      angleUnit: settings.angleUnit,
      useThousandSeparator: settings.useThousandSeparator,
      percentMode: settings.percentMode,
    });

    if (!result.ok || result.value === undefined || result.formatted === undefined) {
      setErrorMessage(result.error ?? 'Ekspresi tidak valid');
      return;
    }

    setErrorMessage(null);
    pushUndoSnapshot(expression, isEvaluated);

    const rawFormattedForInput = formatNumber(result.value, false);
    const shouldRecordHistory =
      !isEvaluated && isEvaluatableForPreview(expression);

    if (shouldRecordHistory) {
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        expression,
        result: result.formatted,
        numericValue: result.value,
        timestamp: Date.now(),
      };
      setHistory((prev) => [entry, ...prev].slice(0, 100));
    }

    setExpression(rawFormattedForInput);
    setIsEvaluated(true);
  }, [
    expression,
    isEvaluated,
    playClickSound,
    pushUndoSnapshot,
    settings.angleUnit,
    settings.useThousandSeparator,
    settings.percentMode,
  ]);

  const handleUndo = useCallback(() => {
    playClickSound();
    setErrorMessage(null);
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setExpression(last.expression);
      setIsEvaluated(last.isEvaluated);
      return prev.slice(0, -1);
    });
  }, [playClickSound]);

  const handleMemoryAction = useCallback(
    (action: 'MC' | 'MR' | 'M+' | 'M-') => {
      playClickSound();
      if (action === 'MC') {
        setMemoryValue(null);
        showToast('Memori dihapus');
        return;
      }
      if (action === 'MR') {
        if (memoryValue === null) return;
        const formattedMem = formatNumber(memoryValue, false);
        if (isEvaluated) {
          pushUndoSnapshot(expression, true);
          setIsEvaluated(false);
          setExpression(formattedMem);
        } else {
          setExpression((prev) => prev + formattedMem);
        }
        return;
      }

      // M+ or M- evaluates current expression or live preview
      const evalTarget = evaluateExpression(expression, {
        angleUnit: settings.angleUnit,
        useThousandSeparator: settings.useThousandSeparator,
        forLivePreview: !isEvaluated,
        percentMode: settings.percentMode,
      });
      if (!evalTarget.ok || evalTarget.value === undefined) {
        showToast('Masukkan angka terlebih dahulu');
        return;
      }
      const delta = action === 'M+' ? evalTarget.value : -evalTarget.value;
      setMemoryValue((prev) => Number(((prev ?? 0) + delta).toPrecision(12)));
      showToast(action === 'M+' ? 'Ditambahkan ke memori' : 'Dikurangi dari memori');
    },
    [
      expression,
      isEvaluated,
      memoryValue,
      playClickSound,
      pushUndoSnapshot,
      settings.angleUnit,
      settings.useThousandSeparator,
      settings.percentMode,
      showToast,
    ]
  );

  const handleCopyResult = useCallback(async () => {
    const textToCopy = livePreview || expression;
    if (!textToCopy) {
      showToast('Tidak ada hasil untuk disalin');
      return;
    }
    try {
      await navigator.clipboard.writeText(textToCopy);
      showToast(`Disalin: ${textToCopy}`);
    } catch {
      showToast('Gagal menyalin ke papan klip');
    }
  }, [expression, livePreview, showToast]);

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore keyboard shortcuts while typing inside Converter input or select
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        if (expression || livePreview) {
          e.preventDefault();
          void handleCopyResult();
        }
        return;
      }

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
        return;
      }

      const norm = normalizeInputChar(e.key);
      if (norm === ',') {
        e.preventDefault();
        handleComma();
        return;
      }
      if (norm === '+' || norm === '−' || norm === '×' || norm === '÷' || norm === '^') {
        e.preventDefault();
        handleOperator(norm);
        return;
      }
      if (e.key === '%') {
        e.preventDefault();
        handlePercent();
        return;
      }
      if (e.key === '(' || e.key === ')') {
        e.preventDefault();
        setErrorMessage(null);
        if (isEvaluated) {
          pushUndoSnapshot(expression, true);
          setIsEvaluated(false);
          setExpression(e.key);
        } else {
          setExpression((prev) => prev + e.key);
        }
        return;
      }
      if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        if (e.shiftKey) {
          handleClear();
        } else {
          handleBackspace();
        }
        return;
      }
      if (settingsOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setSettingsOpen(false);
        }
        return;
      }

      if (e.key === 'Escape' || e.key === 'Delete') {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    expression,
    handleBackspace,
    handleClear,
    handleComma,
    handleCopyResult,
    handleDigit,
    handleEquals,
    handleOperator,
    handlePercent,
    handleUndo,
    isEvaluated,
    livePreview,
    pushUndoSnapshot,
    settingsOpen,
  ]);

  const handleSelectHistory = (entry: HistoryEntry) => {
    pushUndoSnapshot(expression, isEvaluated);
    setExpression(entry.expression);
    setIsEvaluated(false);
    setErrorMessage(null);
    setMobileSheetOpen(false);
  };

  const handleInsertConvertedValue = (val: string) => {
    pushUndoSnapshot(expression, isEvaluated);
    setExpression(val);
    setIsEvaluated(false);
    setErrorMessage(null);
    setMobileSheetOpen(false);
    showToast('Nilai dimasukkan ke kalkulator');
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#F4EFE6] dark:bg-[#0D0B09] flex flex-col lg:items-center lg:justify-center lg:p-8 transition-colors duration-200">
      {/* Main Responsive Shell: Edge-to-edge on mobile, balanced 2-column workspace on desktop */}
      <div className="w-full flex-1 lg:flex-none lg:max-w-5xl lg:grid lg:grid-cols-[430px_1fr] lg:rounded-2xl lg:overflow-hidden lg:border lg:border-[#DFCFA8] dark:lg:border-[#342C1E] lg:shadow-xl bg-[#FCFBF8] dark:bg-[#14120F] flex flex-col">
        {/* Left / Primary Calculator Column */}
        <div className="relative flex flex-col flex-1 lg:border-r lg:border-[#E6DEC8] dark:lg:border-[#2C2519] bg-[#FCFBF8] dark:bg-[#14120F]">
          {/* Top App Bar: Luxury Obsidian & Champagne Gold */}
          <header className="pt-[var(--safe-top)] lg:pt-0 bg-[#171410] dark:bg-[#0D0B08] border-b border-[#C89D3C]/35 text-[#FBF8F1] shrink-0 select-none">
            <div className="h-[56px] pl-5 pr-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <h1 className="text-[20px] font-medium tracking-tight text-[#FBF8F1] whitespace-nowrap truncate">
                  Kalkulator
                </h1>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <PWAInstallButton variant="icon" />
                <button
                  type="button"
                  onClick={() => {
                    setActiveToolTab('history');
                    setMobileSheetOpen(true);
                  }}
                  aria-label="Buka riwayat perhitungan"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full border border-[#C89D3C]/30 bg-[#231E17] hover:border-[#E5C158]/70 hover:bg-[#2B251B] active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158]"
                >
                  <HistoryIcon className="w-[19px] h-[19px] text-[#E5C158]" />
                </button>

                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  aria-label="Pengaturan kalkulator"
                  aria-expanded={settingsOpen}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full border border-[#C89D3C]/30 bg-[#231E17] hover:border-[#E5C158]/70 hover:bg-[#2B251B] active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158]"
                >
                  <svg
                    width="16"
                    height="18"
                    viewBox="0 0 16 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path d="M8 1.5L10.3 3.8L8 6.1L5.7 3.8L8 1.5Z" fill="#E5C158" />
                    <path d="M8 6.7L10.6 9L8 11.3L5.4 9L8 6.7Z" fill="#E5C158" />
                    <path d="M8 11.9L10.3 14.2L8 16.5L5.7 14.2L8 11.9Z" fill="#E5C158" />
                  </svg>
                </button>
              </div>
            </div>
          </header>

          {/* Display & Keypad Container */}
          <div className="flex-1 flex flex-col justify-end">
            <div className="flex-1 flex flex-col justify-end">
              <CalculatorDisplay
                expression={expression}
                livePreview={livePreview}
                errorMessage={errorMessage}
                isEvaluated={isEvaluated}
                useThousandSeparator={settings.useThousandSeparator}
                showScientific={showScientific}
                showExtraBar={showExtraBar}
                canUndo={undoStack.length > 0}
                memoryValue={memoryValue}
                onToggleScientific={() => setShowScientific((v) => !v)}
                onToggleExtraBar={() => setShowExtraBar((v) => !v)}
                onUndo={handleUndo}
                onBackspace={handleBackspace}
                onClearAll={handleClear}
                onCopyResult={() => void handleCopyResult()}
              />
            </div>

            <CalculatorKeypad
              showScientific={showScientific}
              showExtraBar={showExtraBar}
              angleUnit={settings.angleUnit}
              hasMemory={memoryValue !== null}
              darkMode={settings.darkMode}
              soundEnabled={settings.soundEnabled}
              useThousandSeparator={settings.useThousandSeparator}
              onDigit={handleDigit}
              onComma={handleComma}
              onOperator={handleOperator}
              onParenthesis={handleParenthesis}
              onPercent={handlePercent}
              onClear={handleClear}
              onEquals={handleEquals}
              onFunction={handleFunction}
              onConstant={handleConstant}
              onToggleAngleUnit={() =>
                setSettings((s) => ({
                  ...s,
                  angleUnit: s.angleUnit === 'DEG' ? 'RAD' : 'DEG',
                }))
              }
              onMemoryAction={handleMemoryAction}
              onToggleDarkMode={() =>
                setSettings((s) => ({ ...s, darkMode: !s.darkMode }))
              }
              onToggleSound={() =>
                setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))
              }
              onToggleThousandSeparator={() =>
                setSettings((s) => ({
                  ...s,
                  useThousandSeparator: !s.useThousandSeparator,
                }))
              }
            />
          </div>
        </div>

        {/* Right Companion Column on Desktop (History & Unit Converter) */}
        <aside className="hidden lg:flex flex-col h-full min-h-[620px] bg-[#FCFBF8] dark:bg-[#14120F]">
          <SidePanelContent
            activeTab={activeToolTab}
            onChangeTab={setActiveToolTab}
            history={history}
            useThousandSeparator={settings.useThousandSeparator}
            onSelectHistoryExpression={handleSelectHistory}
            onClearHistory={() => {
              setHistory([]);
              showToast('Riwayat dihapus');
            }}
            onInsertConvertedValue={handleInsertConvertedValue}
          />
        </aside>
      </div>


      {/* Mobile Bottom Sheet for History & Unit Converter */}
      {mobileSheetOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Riwayat dan konverter"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setMobileSheetOpen(false)}
          />
          <div className="relative z-10 h-[78dvh] bg-[#FCFBF8] dark:bg-[#14120F] rounded-t-3xl border-t border-[#DFCFA8] dark:border-[#342C1E] shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 pt-3 pb-1">
              <div className="w-10 h-1.5 rounded-full bg-[#DFCFA8] dark:bg-[#3D3321] mx-auto" />
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Tutup panel"
                className="absolute right-3 top-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#7D725D] hover:bg-[#F5EEDC] dark:hover:bg-[#252018]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <SidePanelContent
                activeTab={activeToolTab}
                onChangeTab={setActiveToolTab}
                history={history}
                useThousandSeparator={settings.useThousandSeparator}
                onSelectHistoryExpression={handleSelectHistory}
                onClearHistory={() => {
                  setHistory([]);
                  showToast('Riwayat dihapus');
                }}
                onInsertConvertedValue={handleInsertConvertedValue}
              />
            </div>
          </div>
        </div>
      )}

      {/* Settings View triggered by three-dots button */}
      {settingsOpen && (
        <CalculatorSettingsView
          percentMode={settings.percentMode}
          onClose={() => setSettingsOpen(false)}
          onChangePercentMode={(mode) =>
            setSettings((s) => ({ ...s, percentMode: mode }))
          }
        />
      )}

      {/* Offline connectivity indicator */}
      <OfflineIndicator />

      {/* Subtle Toast Notification */}
      {toastText && (
        <div
          role="status"
          className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-[#171410] border border-[#C89D3C]/40 text-[#FBF8F1] text-xs font-medium shadow-lg pointer-events-none"
        >
          {toastText}
        </div>
      )}
    </div>
  );
}
