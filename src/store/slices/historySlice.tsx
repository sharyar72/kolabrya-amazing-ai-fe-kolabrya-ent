import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface HistoryItem {
  id: string;
  title: string;
  date: string;
  // Add other relevant fields
}

interface HistoryState {
  data: HistoryItem[];
  loading: boolean;
  error: string | null;
}

const initialState: HistoryState = {
  data: [],
  loading: false,
  error: null,
};

const historySlice = createSlice({
  name: "history",
  initialState,
  reducers: {
    fetchHistoryStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchHistorySuccess: (state, action: PayloadAction<HistoryItem[]>) => {
      state.data = action.payload;
      state.loading = false;
    },
    fetchHistoryFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const { fetchHistoryStart, fetchHistorySuccess, fetchHistoryFailure } = historySlice.actions;

export default historySlice.reducer;
