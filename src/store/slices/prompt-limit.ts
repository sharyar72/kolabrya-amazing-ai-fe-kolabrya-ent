import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ChatLimitState {
  count: number;
  lastUpdated: string | null; // ISO timestamp
}

const initialState: ChatLimitState = {
  count: 0,
  lastUpdated: null,
};

const LIMIT = 5;
const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

const chatLimitSlice = createSlice({
  name: "chatLimit",
  initialState,
  reducers: {
    incrementChatCount: (state) => {
      const now = new Date();
      const lastTime = new Date(state.lastUpdated || 0);
      const timeDiff = now.getTime() - lastTime.getTime();

      if (!state.lastUpdated || timeDiff > TWENTY_FOUR_HOURS) {
        state.count = 1;
        state.lastUpdated = now.toISOString();
      } else if (state.count < LIMIT) {
        state.count += 1;
      }
    },
    resetChatLimit: (state) => {
      state.count = 0;
      state.lastUpdated = null;
    },
  },
});

export const { incrementChatCount, resetChatLimit } = chatLimitSlice.actions;
export default chatLimitSlice.reducer;
export const canCallAPI = (state: { chatLimit: ChatLimitState }) => {
  const { count, lastUpdated } = state.chatLimit;
  const now = new Date();
  const lastTime = new Date(lastUpdated || 0);
  const diff = now.getTime() - lastTime.getTime();

  if (!lastUpdated || diff > 24 * 60 * 60 * 1000) return true;

  return count < LIMIT;
};
