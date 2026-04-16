import {createAsyncThunk, createSelector, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {fetchTopStories} from '../api/hackernews';
import {Story, SortMode} from '../types';
import type {RootState} from '../../../store';

interface ArticlesState {
  stories: Story[];
  loading: boolean;
  error: string | null;
  sortMode: SortMode;
  searchQuery: string;
  scrollOffset: number;
}

const initialState: ArticlesState = {
  stories: [],
  loading: false,
  error: null,
  sortMode: 'score',
  searchQuery: '',
  scrollOffset: 0,
};

export const loadStories = createAsyncThunk<Story[], void, {rejectValue: string}>(
  'articles/loadStories',
  async (_, {rejectWithValue}) => {
    try {
      return await fetchTopStories();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred';
      return rejectWithValue(message);
    }
  },
);

const articlesSlice = createSlice({
  name: 'articles',
  initialState,
  reducers: {
    setSortMode(state, action: PayloadAction<SortMode>) {
      state.sortMode = action.payload;
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setScrollOffset(state, action: PayloadAction<number>) {
      state.scrollOffset = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loadStories.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadStories.fulfilled, (state, action) => {
        state.loading = false;
        state.stories = action.payload;
      })
      .addCase(loadStories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'An unknown error occurred';
      });
  },
});

export const {setSortMode, setSearchQuery, setScrollOffset} = articlesSlice.actions;
export default articlesSlice.reducer;

// Selectors
const selectStories = (state: RootState) => state.articles.stories;
const selectSortMode = (state: RootState) => state.articles.sortMode;
const selectSearchQuery = (state: RootState) => state.articles.searchQuery;

export const selectSortedFilteredStories = createSelector(
  [selectStories, selectSortMode, selectSearchQuery],
  (stories, sortMode, searchQuery) => {
    let result = stories;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        s => s.title.toLowerCase().includes(q) || s.by.toLowerCase().includes(q),
      );
    }
    return [...result].sort((a, b) =>
      sortMode === 'score' ? b.score - a.score : b.time - a.time,
    );
  },
);
