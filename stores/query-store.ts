import { create } from "zustand";
import type {
  FilterClause,
  FilterSet,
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
  chartType: "bar",
  stacked: false,
};

let filterCounter = 0;

function nextFilterId(): string {
  filterCounter += 1;
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `filter-${Date.now()}-${filterCounter}`;
}

interface QueryStoreState {
  filterSets: Record<string, FilterSet>;
  queries: Record<string, StatsQuery>;
  activeQueryId: string;
  addFilter: (filterSetId: string) => void;
  updateFilter: (
    filterSetId: string,
    filterId: string,
    patch: Partial<Omit<FilterClause, "id">>,
  ) => void;
  removeFilter: (filterSetId: string, filterId: string) => void;
  updateQuery: (
    queryId: string,
    patch: Partial<Omit<StatsQuery, "id" | "filterSetId">>,
  ) => void;
  resetQueries: () => void;
}

function createInitialState() {
  return {
    filterSets: { [initialFilterSet.id]: initialFilterSet },
    queries: { [initialQuery.id]: initialQuery },
    activeQueryId: initialQuery.id,
  };
}

export const useQueryStore = create<QueryStoreState>()((set) => ({
  ...createInitialState(),

  addFilter: (filterSetId) => {
    const newFilter: FilterClause = {
      id: nextFilterId(),
      property: "rating",
      operator: "gte",
      value: "3",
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
      if (patch.chartType === "line") {
        nextQuery.stacked = false;
      }
      return {
        queries: {
          ...state.queries,
          [queryId]: nextQuery,
        },
      };
    });
  },

  resetQueries: () => {
    set(createInitialState());
  },
}));
