export type UnitCategoryId = 'length' | 'mass' | 'temperature' | 'area' | 'time';

export interface UnitDefinition {
  id: string;
  label: string;
  symbol: string;
  toBase: (val: number) => number;
  fromBase: (base: number) => number;
}

export interface UnitCategory {
  id: UnitCategoryId;
  label: string;
  units: UnitDefinition[];
}

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    label: 'Panjang',
    units: [
      { id: 'km', label: 'Kilometer', symbol: 'km', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'm', label: 'Meter', symbol: 'm', toBase: (v) => v, fromBase: (b) => b },
      { id: 'cm', label: 'Sentimeter', symbol: 'cm', toBase: (v) => v * 0.01, fromBase: (b) => b / 0.01 },
      { id: 'mm', label: 'Milimeter', symbol: 'mm', toBase: (v) => v * 0.001, fromBase: (b) => b / 0.001 },
      { id: 'mi', label: 'Mil', symbol: 'mi', toBase: (v) => v * 1609.344, fromBase: (b) => b / 1609.344 },
      { id: 'ft', label: 'Kaki', symbol: 'ft', toBase: (v) => v * 0.3048, fromBase: (b) => b / 0.3048 },
      { id: 'in', label: 'Inci', symbol: 'in', toBase: (v) => v * 0.0254, fromBase: (b) => b / 0.0254 },
    ],
  },
  {
    id: 'mass',
    label: 'Berat',
    units: [
      { id: 't', label: 'Ton', symbol: 't', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'kg', label: 'Kilogram', symbol: 'kg', toBase: (v) => v, fromBase: (b) => b },
      { id: 'g', label: 'Gram', symbol: 'g', toBase: (v) => v * 0.001, fromBase: (b) => b / 0.001 },
      { id: 'mg', label: 'Miligram', symbol: 'mg', toBase: (v) => v * 1e-6, fromBase: (b) => b / 1e-6 },
      { id: 'lb', label: 'Pon', symbol: 'lb', toBase: (v) => v * 0.45359237, fromBase: (b) => b / 0.45359237 },
      { id: 'oz', label: 'Ons (US)', symbol: 'oz', toBase: (v) => v * 0.028349523125, fromBase: (b) => b / 0.028349523125 },
    ],
  },
  {
    id: 'temperature',
    label: 'Suhu',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (b) => b },
      { id: 'f', label: 'Fahrenheit', symbol: '°F', toBase: (v) => (v - 32) * (5 / 9), fromBase: (b) => b * (9 / 5) + 32 },
      { id: 'k', label: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (b) => b + 273.15 },
    ],
  },
  {
    id: 'area',
    label: 'Luas',
    units: [
      { id: 'km2', label: 'Kilometer Persegi', symbol: 'km²', toBase: (v) => v * 1e6, fromBase: (b) => b / 1e6 },
      { id: 'ha', label: 'Hektar', symbol: 'ha', toBase: (v) => v * 10000, fromBase: (b) => b / 10000 },
      { id: 'm2', label: 'Meter Persegi', symbol: 'm²', toBase: (v) => v, fromBase: (b) => b },
      { id: 'cm2', label: 'Sentimeter Persegi', symbol: 'cm²', toBase: (v) => v * 0.0001, fromBase: (b) => b / 0.0001 },
    ],
  },
  {
    id: 'time',
    label: 'Waktu',
    units: [
      { id: 'd', label: 'Hari', symbol: 'hari', toBase: (v) => v * 86400, fromBase: (b) => b / 86400 },
      { id: 'h', label: 'Jam', symbol: 'jam', toBase: (v) => v * 3600, fromBase: (b) => b / 3600 },
      { id: 'min', label: 'Menit', symbol: 'mnt', toBase: (v) => v * 60, fromBase: (b) => b / 60 },
      { id: 's', label: 'Detik', symbol: 'dtk', toBase: (v) => v, fromBase: (b) => b },
    ],
  },
];

export function convertUnitValue(
  value: number,
  fromUnit: UnitDefinition,
  toUnit: UnitDefinition
): number {
  const base = fromUnit.toBase(value);
  return toUnit.fromBase(base);
}
