// MIT License - Copyright (c) 2026 ClawHunt #11000 Contributors
// Typed TypeScript facade re-exporting the shared pure ESM implementation (metrics.js).
// @ts-ignore - plain JS module with identical semantics tested by Node & Playwright
import * as core from './metrics.js';

export type Granularity = 'day' | 'week' | 'month';
export interface FilterState {
  regions: number[];
  channels: number[];
  categories: number[];
  startDate: string;
  endDate: string;
  granularity: Granularity;
  showAnomalies: boolean;
  anomalyOnly: boolean;
  search: string;
  sortBy: string;
  sortDir: 'asc' | 'desc';
}
export interface Dataset {
  meta: Record<string, unknown>;
  regions: string[];
  channels: string[];
  categories: { code: string; name: string }[];
  dates: string[];
  rows: number[][];
}
export interface KpiSummary {
  revenue: number; orders: number; onTimeRate: number; stockoutRate: number; avgOrderValue: number;
  momRevenue: number | null; yoyRevenue: number | null; momOrders: number | null; yoyOrders: number | null;
  prevRevenue: number; yoyRevenueBase: number; prevOnTimeRate: number; prevRowsCount: number;
}
export interface SeriesPoint { key: string; revenue: number; orders: number; onTimeRate: number }
export interface CategoryRow { key: number; code: string; name: string; label: string; revenue: number; orders: number; onTimeRate: number; stockoutRate: number; avgOrderValue: number }

export const DAY_MS: number = core.DAY_MS;
export const CSV_HEADERS: string[] = core.CSV_HEADERS;
export const monthKey: (s: string) => string = core.monthKey;
export const weekKey: (s: string) => string = core.weekKey;
export const bucketKey: (s: string, g: string) => string = core.bucketKey;
export const emptyFilter: (ds: Dataset) => FilterState = core.emptyFilter;
export const filterRows: (ds: Dataset, f: FilterState, opts?: { anomalyBuckets?: Set<string> }) => number[][] = core.filterRows;
export const sumMetrics: (rows: number[][]) => { revenue: number; orders: number; onTimeRate: number; stockoutRate: number; avgOrderValue: number } = core.sumMetrics;
export const round2: (x: number) => number = core.round2;
export const pctChange: (cur: number, prev: number | null | undefined) => number | null = core.pctChange;
export const computeKpis: (ds: Dataset, f: FilterState) => KpiSummary = core.computeKpis;
export const buildTimeSeries: (ds: Dataset, f: FilterState) => SeriesPoint[] = core.buildTimeSeries;
export const computeAnomalies: (ds: Dataset, f: FilterState, series?: SeriesPoint[]) => { set: Set<string>; detail: Record<string, { value: number; low: number; high: number; direction: string; z: number }>; bounds: { low: number; high: number } } = core.computeAnomalies;
export const aggregateCategories: (ds: Dataset, f: FilterState) => CategoryRow[] = core.aggregateCategories;
export const searchAndSort: <T extends Record<string, unknown>>(list: T[], f: FilterState, fields?: string[]) => T[] = core.searchAndSort;
export const buildHeatmap: (ds: Dataset, f: FilterState) => { rows: number[]; cols: string[]; cells: { regionIndex: number; region: string; month: string; value: number }[]; max: number } = core.buildHeatmap;
export const buildCsvRows: (ds: Dataset, f: FilterState) => string[] = core.buildCsvRows;
export const buildCsv: (ds: Dataset, f: FilterState) => string = core.buildCsv;
export const formatMoney: (n: number) => string = core.formatMoney;
