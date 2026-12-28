// MIT License - Copyright (c) 2026 ClawHunt #11000 Contributors
// OLAP-style cross-filter store: pure reducer + preset filter helper.
import type { FilterState } from '../utils/metrics';
import { emptyFilter } from '../utils/metrics';
import seed from '../data/metrics_seed.json';
import type { Dataset } from '../utils/metrics';

export const dataset = seed as unknown as Dataset;

export type FilterAction =
  | { type: 'toggleRegion'; index: number }
  | { type: 'toggleChannel'; index: number }
  | { type: 'toggleCategory'; index: number }
  | { type: 'setDate'; field: 'startDate' | 'endDate'; value: string }
  | { type: 'setGranularity'; value: FilterState['granularity'] }
  | { type: 'setShowAnomalies'; value: boolean }
  | { type: 'setAnomalyOnly'; value: boolean }
  | { type: 'setSearch'; value: string }
  | { type: 'setSortBy'; value: string }
  | { type: 'setSortDir'; value: 'asc' | 'desc' }
  | { type: 'applyPreset'; partial: Partial<FilterState> }
  | { type: 'reset' };

function toggle(arr: number[], v: number): number[] {
  return arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
}

export function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case 'toggleRegion': return { ...state, regions: toggle(state.regions, action.index) };
    case 'toggleChannel': return { ...state, channels: toggle(state.channels, action.index) };
    case 'toggleCategory': return { ...state, categories: toggle(state.categories, action.index) };
    case 'setDate': {
      const next = { ...state, [action.field]: action.value };
      if (next.startDate > next.endDate) {
        if (action.field === 'startDate') next.endDate = action.value;
        else next.startDate = action.value;
      }
      return next;
    }
    case 'setGranularity': return { ...state, granularity: action.value };
    case 'setShowAnomalies': return { ...state, showAnomalies: action.value };
    case 'setAnomalyOnly': return { ...state, anomalyOnly: action.value };
    case 'setSearch': return { ...state, search: action.value };
    case 'setSortBy': return { ...state, sortBy: action.value };
    case 'setSortDir': return { ...state, sortDir: action.value };
    case 'applyPreset': return { ...state, ...action.partial };
    case 'reset': return { ...emptyFilter(dataset), granularity: state.granularity, showAnomalies: state.showAnomalies };
    default: return state;
  }
}
