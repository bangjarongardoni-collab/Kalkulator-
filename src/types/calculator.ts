import { AngleUnit, PercentMode } from '../utils/calculatorEngine';

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  numericValue: number;
  timestamp: number;
}

export type ActiveToolTab = 'history' | 'converter';

export interface CalculatorSettings {
  useThousandSeparator: boolean;
  angleUnit: AngleUnit;
  percentMode: PercentMode;
  soundEnabled: boolean;
  darkMode: boolean;
}
