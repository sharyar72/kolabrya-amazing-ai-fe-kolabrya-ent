import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "store/store";
import { LibraryItem } from "utils/interfaces";

// Define the Payload Type
export interface Payload {
  guide: boolean;
  userQuery?: string;
  question?: string;
  state: boolean | number | undefined;
  caseDetails?: any;  // Update here to allow LibraryItem
}
export interface EndpointPayload {
  endpoint: string;
  payload : Payload | null
}
// Define the Initial State Type
interface PayloadState {
 
  value: EndpointPayload  | null;
}

// Initial State
const initialState: PayloadState = {
 
  value: null,
};

// Create the Slice
const payloadSlice = createSlice({
  name: "payload",
  initialState,
  reducers: {
    setPayload: (state, action: PayloadAction<EndpointPayload>) => {
      state.value = action.payload;
    },
    clearPayload: (state) => {
      state.value = null;
    },
  },
});

// Export the actions and reducer
export const selectPayload = (state: RootState) => state.payload;
export const { setPayload, clearPayload } = payloadSlice.actions;
export default payloadSlice.reducer;
