import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";

interface UserSlice {
  initials: string;
  image: string;
  isLoggedIn: boolean;
  auto_join: boolean;
  tour_status_1: boolean;
  tour_status_2: boolean;
  tour_status_3: boolean;
  users_step: boolean,
  concate_step: boolean,
  continousChat: boolean,
  bubblePopup: boolean,
  email: string,
  userType: string,
  apiActivityHandling: boolean,
  continousSummaryChat: boolean,
  deleteChatLoader: boolean,
  agentChatPrompt: string,
  closeSideBar: boolean,
  caseUuid: string,
  caseName: string,
  subscription: boolean;
  subscriptionType: number;
  refreshToken: string;
  tokenExpiry: string;
  refreshTokenExpiry: string;
  logo: string;

}

interface UserState {
  value: UserSlice;
}

const initialStateValue: UserSlice = {
  initials: "",
  image: "",
  isLoggedIn: false,
  auto_join: true,
  tour_status_1: false,
  tour_status_2: false,
  tour_status_3: false,
  users_step: false,
  concate_step: false,
  bubblePopup: false,
  continousChat: false,
  userType: '',
  email: "",
  apiActivityHandling: false,
  continousSummaryChat: false,
  deleteChatLoader: false,
  agentChatPrompt: "",
  closeSideBar: true,
  caseName: "",
  caseUuid: '',
  subscription: false,
  subscriptionType: 0,
  refreshToken: "",
  tokenExpiry: "",
  refreshTokenExpiry: "",
  logo: ""

};

const initialState: UserState = {
  value: initialStateValue,
};

export const userSlice = createSlice({
  name: "UserState",
  initialState,
  reducers: {
    clearUserData: (state) => {
      state.value = initialStateValue;
    },
    updatedUserData: (state, action: PayloadAction<Partial<UserSlice>>) => {
      state.value = { ...state.value, ...action.payload };
      state.value.isLoggedIn = true;
    },
    // meeting room first tour
    tourData_1: (state, action: PayloadAction<boolean>) => {
      state.value = { ...state.value, tour_status_1: action.payload };
    },
    // meeting room second tour
    tourData_2: (state, action: PayloadAction<boolean>) => {
      state.value = { ...state.value, tour_status_2: action.payload };
    },

    tourData_3: (state, action: PayloadAction<boolean>) => {
      state.value = { ...state.value, tour_status_3: action.payload };
    },
    users_step_status: (state, action: PayloadAction<boolean>) => {
      state.value = { ...state.value, users_step: action.payload };
    },
    concate_status: (state, action: PayloadAction<boolean>) => {
      state.value = { ...state.value, concate_step: action.payload };
    },
    continous_status: (state, action: PayloadAction<boolean>) => {
      state.value = { ...state.value, continousChat: action.payload };
    },
    bubble_pop_status: (state, action: PayloadAction<boolean>) => {
      state.value = { ...state.value, bubblePopup: action.payload };
    },
    api_hitting_status: (state, action: PayloadAction<boolean>) => {
      state.value = { ...state.value, apiActivityHandling: action.payload };
    },
    continous_summary_status: (state, action: PayloadAction<boolean>) => {
      state.value = { ...state.value, continousSummaryChat: action.payload };
    },
    delete_loader_status: (state, action: PayloadAction<boolean>) => {
      state.value = { ...state.value, deleteChatLoader: action.payload };
    },
    agent_chat_prompt: (state, action: PayloadAction<string>) => {
      state.value = { ...state.value, agentChatPrompt: action.payload };
    },
    set_sidebar_value: (state, action: PayloadAction<boolean>) => {
      state.value = { ...state.value, closeSideBar: action.payload }
    },
    set_case_uuid: (state, action: PayloadAction<string>) => {
      state.value = { ...state.value, caseUuid: action.payload }
    },
    set_case_name: (state, action: PayloadAction<string>) => {
      state.value = { ...state.value, caseName: action.payload }
    },
    set_subscription_type: (state, action: PayloadAction<number>) => {
      state.value = { ...state.value, subscriptionType: action.payload }
    },
    set_refresh_token: (state, action: PayloadAction<string>) => {
      state.value = { ...state.value, refreshToken: action.payload }
    },
    set_logo: (state, action: PayloadAction<string>) => {
      state.value = { ...state.value, logo: action.payload }
    },


  },
});

export const { set_subscription_type, set_sidebar_value, clearUserData, updatedUserData, tourData_1, tourData_2, tourData_3, users_step_status, concate_status, continous_status, bubble_pop_status, api_hitting_status, continous_summary_status, delete_loader_status, agent_chat_prompt, set_case_uuid, set_case_name, set_refresh_token, set_logo } = userSlice.actions;

export default userSlice.reducer;