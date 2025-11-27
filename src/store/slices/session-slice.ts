import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";

interface SessionSlice {
  inProgress: boolean;
  isPaused: boolean;
  beginSession: boolean;
}

interface SessionState {
  value: SessionSlice;
}

const initialStateValue: SessionSlice = {
  inProgress: false,
  isPaused: false,
  beginSession: false, // To store begin meeting directly from MeetingForm
};

const initialState: SessionState = {
  value: initialStateValue,
};

export const sessionSlice = createSlice({
  name: "SessionState",
  initialState,
  reducers: {
    clearSessionData: (state) => {
      state.value = initialStateValue;
    },
    updateSessionData: (
      state,
      action: PayloadAction<Partial<SessionSlice>>
    ) => {
      state.value = { ...state.value, ...action.payload };
    },
  },
});

export const { clearSessionData, updateSessionData } = sessionSlice.actions;

export default sessionSlice.reducer;
