import { createSlice } from "@reduxjs/toolkit";

interface UserState {
  userGotIt: boolean;
}

const initialState: UserState = {
  userGotIt: true, // by default true
};



const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserGotItTrue(state) {
      state.userGotIt = true;
    },
    setUserGotItFalse(state) {
      state.userGotIt = false;
    },
    clearUserData(state) {
      const keepUserGotIt = state.userGotIt;

      // Clear all other fields except userGotIt
      Object.keys(state).forEach((key) => {
        if (key !== "userGotIt") {
          // @ts-ignore
          state[key] = initialState[key];
        }
      });

      state.userGotIt = keepUserGotIt;
    },
  },
});

export const { setUserGotItFalse, clearUserData , setUserGotItTrue} = userSlice.actions;
export default userSlice.reducer;
