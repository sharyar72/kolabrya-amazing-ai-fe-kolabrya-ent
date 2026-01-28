import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";

interface keywordSuggestionSlice {
  isBulbOn: boolean;
}

const initialState: keywordSuggestionSlice = {
  isBulbOn: false,
};

export const keywordSuggestionSlice = createSlice({
  name: "CanvasScreenShotState",
  initialState,
  reducers: {
    bulbOn: (state) => {
      state.isBulbOn = true;
    },
    bulbOff: (state) => {
      state.isBulbOn = false;
    },
  },
});

export const { bulbOn, bulbOff } = keywordSuggestionSlice.actions;

export default keywordSuggestionSlice.reducer;
