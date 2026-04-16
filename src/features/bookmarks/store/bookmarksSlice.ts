import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Story} from '../../articles/types';
import type {RootState} from '../../../store';

const STORAGE_KEY = '@bookmarks';

interface BookmarksState {
  bookmarks: Story[];
  hydrated: boolean;
}

const initialState: BookmarksState = {
  bookmarks: [],
  hydrated: false,
};

export const hydrateBookmarks = createAsyncThunk<Story[]>(
  'bookmarks/hydrate',
  async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Story[]) : [];
    } catch {
      return [];
    }
  },
);

const persist = (bookmarks: Story[]) => {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks)).catch(() => {});
};

const bookmarksSlice = createSlice({
  name: 'bookmarks',
  initialState,
  reducers: {
    addBookmark(state, action: PayloadAction<Story>) {
      if (!state.bookmarks.some(b => b.id === action.payload.id)) {
        state.bookmarks.push(action.payload);
        persist(state.bookmarks);
      }
    },
    removeBookmark(state, action: PayloadAction<number>) {
      state.bookmarks = state.bookmarks.filter(b => b.id !== action.payload);
      persist(state.bookmarks);
    },
    toggleBookmark(state, action: PayloadAction<Story>) {
      const exists = state.bookmarks.some(b => b.id === action.payload.id);
      if (exists) {
        state.bookmarks = state.bookmarks.filter(b => b.id !== action.payload.id);
      } else {
        state.bookmarks.push(action.payload);
      }
      persist(state.bookmarks);
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateBookmarks.fulfilled, (state, action) => {
        state.bookmarks = action.payload;
        state.hydrated = true;
      })
      .addCase(hydrateBookmarks.rejected, state => {
        state.hydrated = true;
      });
  },
});

export const {addBookmark, removeBookmark, toggleBookmark} = bookmarksSlice.actions;
export default bookmarksSlice.reducer;

// Selectors
export const selectBookmarks = (state: RootState) => state.bookmarks.bookmarks;
export const selectIsBookmarked = (id: number) => (state: RootState) =>
  state.bookmarks.bookmarks.some(b => b.id === id);
