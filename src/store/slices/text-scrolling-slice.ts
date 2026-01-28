import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface DocumentTextScrollingState {
  documentTextScrolling: boolean;
}

const initialState: DocumentTextScrollingState = {
  documentTextScrolling: true,
};

const documentTextScrollingSlice = createSlice({
  name: "documentTextScrolling",
  initialState,
  reducers: {
    setDocumentTextScrolling: (state, action: PayloadAction<boolean>) => {
      state.documentTextScrolling = action.payload;
    },
  },
});

export const { setDocumentTextScrolling } = documentTextScrollingSlice.actions;

export default documentTextScrollingSlice.reducer;
