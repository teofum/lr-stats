import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { COMMON_FILTER_IDS, isCommonFilterId } from "@/lib/catalog";
import type {
  ChartDisplayOptions,
  FilterClause,
  FilterSet,
  ResultFilter,
  StatsQuery,
} from "@/lib/catalog";

const DEFAULT_FILTER_SET_ID = "default";
const DEFAULT_QUERY_ID = "default";

const initialFilterSet: FilterSet = {
  id: DEFAULT_FILTER_SET_ID,
  name: "Default filter set",
  filters: [],
};

const initialQuery: StatsQuery = {
  id: DEFAULT_QUERY_ID,
  name: "Stats query",
  filterSetId: DEFAULT_FILTER_SET_ID,
  xAxis: "captureYear",
  yAxis: "count",
  groupBy: null,
  display: {
    chartType: "bar",
    stacked: false,
    normalized: false,
    resultFilters: [{ id: "min-results", kind: "minResults", value: 1 }],
  },
};

let idCounter = 0;

function nextId(prefix: string): string {
  idCounter += 1;
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${idCounter}`;
}

interface QueryStoreState {
  filterSets: Record<string, FilterSet>;
  queries: Record<string, StatsQuery>;
  activeQueryId: string;
  addFilter: (filterSetId: string, propertyId: string, value: string) => void;
  upsertFilter: (filterSetId: string, filter: FilterClause) => void;
  updateFilter: (
    filterSetId: string,
    filterId: string,
    patch: Partial<Omit<FilterClause, "id">>,
  ) => void;
  removeFilter: (filterSetId: string, filterId: string) => void;
  clearCustomFilters: (filterSetId: string) => void;
  clearMetadataFilters: (filterSetId: string) => void;
  updateQuery: (
    queryId: string,
    patch: Partial<Omit<StatsQuery, "id" | "filterSetId" | "display">>,
  ) => void;
  updateDisplay: (
    queryId: string,
    patch: Partial<Omit<ChartDisplayOptions, "resultFilters">>,
  ) => void;
  addResultFilter: (queryId: string) => void;
  updateResultFilter: (
    queryId: string,
    filterId: string,
    patch: Partial<Omit<ResultFilter, "id">>,
  ) => void;
  removeResultFilter: (queryId: string, filterId: string) => void;
  setMinResultsFilter: (queryId: string, value: number | null) => void;
  openQuery: (query: StatsQuery, filterSet: FilterSet) => void;
  resetQueries: () => void;
}

function createInitialState() {
  return {
    filterSets: { [initialFilterSet.id]: initialFilterSet },
    queries: { [initialQuery.id]: initialQuery },
    activeQueryId: initialQuery.id,
  };
}

function updateDisplayForQuery(
  state: QueryStoreState,
  queryId: string,
  updater: (display: ChartDisplayOptions) => ChartDisplayOptions,
) {
  const query = state.queries[queryId];
  if (!query) {
    return state;
  }
  return {
    queries: {
      ...state.queries,
      [queryId]: {
        ...query,
        display: updater(query.display),
      },
    },
  };
}

export const useQueryStore = create<QueryStoreState>()(
  persist(
    (set) => ({
      ...createInitialState(),

      addFilter: (filterSetId, propertyId, value) => {
        const newFilter: FilterClause = {
          id: nextId("filter"),
          property: propertyId,
          operator: "eq",
          value,
        };
        set((state) => {
          const filterSet = state.filterSets[filterSetId];
          if (!filterSet) {
            return state;
          }
          return {
            filterSets: {
              ...state.filterSets,
              [filterSetId]: {
                ...filterSet,
                filters: [...filterSet.filters, newFilter],
              },
            },
          };
        });
      },

      upsertFilter: (filterSetId, filter) => {
        set((state) => {
          const filterSet = state.filterSets[filterSetId];
          if (!filterSet) {
            return state;
          }
          const exists = filterSet.filters.some((entry) => entry.id === filter.id);
          const filters = exists
            ? filterSet.filters.map((entry) =>
                entry.id === filter.id ? filter : entry,
              )
            : [...filterSet.filters, filter];
          return {
            filterSets: {
              ...state.filterSets,
              [filterSetId]: { ...filterSet, filters },
            },
          };
        });
      },

      updateFilter: (filterSetId, filterId, patch) => {
        set((state) => {
          const filterSet = state.filterSets[filterSetId];
          if (!filterSet) {
            return state;
          }
          return {
            filterSets: {
              ...state.filterSets,
              [filterSetId]: {
                ...filterSet,
                filters: filterSet.filters.map((filter) =>
                  filter.id === filterId ? { ...filter, ...patch } : filter,
                ),
              },
            },
          };
        });
      },

      removeFilter: (filterSetId, filterId) => {
        set((state) => {
          const filterSet = state.filterSets[filterSetId];
          if (!filterSet) {
            return state;
          }
          return {
            filterSets: {
              ...state.filterSets,
              [filterSetId]: {
                ...filterSet,
                filters: filterSet.filters.filter(
                  (filter) => filter.id !== filterId,
                ),
              },
            },
          };
        });
      },

      clearCustomFilters: (filterSetId) => {
        set((state) => {
          const filterSet = state.filterSets[filterSetId];
          if (!filterSet) {
            return state;
          }
          return {
            filterSets: {
              ...state.filterSets,
              [filterSetId]: {
                ...filterSet,
                filters: filterSet.filters.filter((filter) =>
                  isCommonFilterId(filter.id),
                ),
              },
            },
          };
        });
      },

      clearMetadataFilters: (filterSetId) => {
        const metadataFilterIds = new Set<string>([
          COMMON_FILTER_IDS.camera,
          COMMON_FILTER_IDS.lens,
          COMMON_FILTER_IDS.focalLength,
          COMMON_FILTER_IDS.aperture,
          COMMON_FILTER_IDS.shutterSpeed,
          COMMON_FILTER_IDS.iso,
        ]);
        set((state) => {
          const filterSet = state.filterSets[filterSetId];
          if (!filterSet) {
            return state;
          }
          return {
            filterSets: {
              ...state.filterSets,
              [filterSetId]: {
                ...filterSet,
                filters: filterSet.filters.filter(
                  (filter) => !metadataFilterIds.has(filter.id),
                ),
              },
            },
          };
        });
      },

      updateQuery: (queryId, patch) => {
        set((state) => {
          const query = state.queries[queryId];
          if (!query) {
            return state;
          }
          const nextQuery: StatsQuery = { ...query, ...patch };
          if (patch.xAxis && nextQuery.groupBy === patch.xAxis) {
            nextQuery.groupBy = null;
          }
          if (!nextQuery.groupBy) {
            nextQuery.display = {
              ...nextQuery.display,
              stacked: false,
              normalized: false,
            };
          }
          return {
            queries: {
              ...state.queries,
              [queryId]: nextQuery,
            },
          };
        });
      },

      updateDisplay: (queryId, patch) => {
        set((state) => {
          const query = state.queries[queryId];
          if (!query) {
            return state;
          }
          return updateDisplayForQuery(state, queryId, (display) => {
            const nextDisplay: ChartDisplayOptions = { ...display, ...patch };
            if (patch.chartType === "line") {
              nextDisplay.stacked = false;
            }
            if (patch.normalized && !query.groupBy) {
              nextDisplay.normalized = false;
            }
            return nextDisplay;
          });
        });
      },

      addResultFilter: (queryId) => {
        set((state) =>
          updateDisplayForQuery(state, queryId, (display) => ({
            ...display,
            resultFilters: [
              ...display.resultFilters,
              {
                id: nextId("result-filter"),
                kind: "topN",
                value: 5,
              },
            ],
          })),
        );
      },

      updateResultFilter: (queryId, filterId, patch) => {
        set((state) =>
          updateDisplayForQuery(state, queryId, (display) => ({
            ...display,
            resultFilters: display.resultFilters.map((filter) =>
              filter.id === filterId ? { ...filter, ...patch } : filter,
            ),
          })),
        );
      },

      removeResultFilter: (queryId, filterId) => {
        set((state) =>
          updateDisplayForQuery(state, queryId, (display) => ({
            ...display,
            resultFilters: display.resultFilters.filter(
              (filter) => filter.id !== filterId,
            ),
          })),
        );
      },

      setMinResultsFilter: (queryId, value) => {
        set((state) =>
          updateDisplayForQuery(state, queryId, (display) => {
            const existing = display.resultFilters.find(
              (filter) => filter.kind === "minResults",
            );
            if (value === null) {
              return {
                ...display,
                resultFilters: display.resultFilters.filter(
                  (filter) => filter.kind !== "minResults",
                ),
              };
            }
            const nextValue = Math.max(1, Math.floor(value));
            if (existing) {
              return {
                ...display,
                resultFilters: display.resultFilters.map((filter) =>
                  filter.kind === "minResults"
                    ? { ...filter, value: nextValue }
                    : filter,
                ),
              };
            }
            return {
              ...display,
              resultFilters: [
                ...display.resultFilters,
                {
                  id: nextId("result-filter"),
                  kind: "minResults",
                  value: nextValue,
                },
              ],
            };
          }),
        );
      },

      openQuery: (query, filterSet) => {
        set((state) => ({
          filterSets: {
            ...state.filterSets,
            [filterSet.id]: {
              ...filterSet,
              filters: filterSet.filters.map((filter) => ({ ...filter })),
            },
          },
          queries: {
            ...state.queries,
            [query.id]: {
              ...query,
              display: {
                ...query.display,
                resultFilters: query.display.resultFilters.map((filter) => ({
                  ...filter,
                })),
              },
            },
          },
          activeQueryId: query.id,
        }));
      },

      resetQueries: () => {
        set(createInitialState());
      },
    }),
    {
      name: "lr-stats-query-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        filterSets: state.filterSets,
        queries: state.queries,
        activeQueryId: state.activeQueryId,
      }),
    },
  ),
);
