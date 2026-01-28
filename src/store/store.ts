import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import persistReducer from "redux-persist/es/persistReducer";
import storage from "redux-persist/lib/storage";
import authReducer from "./slices/auth-slice";
import sessionReducer from "./slices/session-slice";
import userReducer from "./slices/user-slice";
import keywordSuggestionSlice from "./slices/keywordSuggestion-slice";
import historySlice from "./slices/historySlice";

import fileReducer from './slices/file-slice';
import { audioReducer, casesReducer, saveResponseReducer } from "./slices/case-slice";

import payloadReducer from "./slices/payloadSlice";
import { caseDataReducer } from "./slices/caseFileSlice";
import chatLimitReducer from './slices/prompt-limit'
import { persistStore } from "redux-persist";
import jurisdictionReducer from './slices/jurdistion_law';
import setUserGotItFalse from "./slices/popup";
import textScrollingReducer from "./slices/text-scrolling-slice"


const rootPersistConfig = {
  key: "root",
  storage: storage,
  whitelist: ["userDetails", "userReducer"],
};

const userPersistConfig = {
  key: "userGotIt",
  storage,
  whitelist: ["userGotIt"],
};

const userReducerConfig = {
  key: "userReducer",
  storage: storage,

};
const jurdistion_law_things = {
  key: "jurdistion_law_things",
  storage: storage,
}
const chatLimitPersistConfig = {
  key: "chatLimit",
  storage,
};
const autoScrolling = {
  key: "autoScrolling",
  storage: storage,
}
const rootReducer = combineReducers({
  authReducer: authReducer,
  sessionReducer: sessionReducer,
  keywordSuggestionSlice: keywordSuggestionSlice,
  userReducer: persistReducer(userReducerConfig, userReducer),
  historyReducer: historySlice,
  cases: casesReducer,
  files: fileReducer,
  saveCase: saveResponseReducer,
  audioCase: audioReducer,
  payload: payloadReducer,
  fileCase: caseDataReducer,
  jurisdiction: persistReducer(jurdistion_law_things, jurisdictionReducer),
  chatLimit: persistReducer(chatLimitPersistConfig, chatLimitReducer),
  user: persistReducer(userPersistConfig, setUserGotItFalse),
  textScrolling: persistReducer(autoScrolling, textScrollingReducer),




});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
  devTools: true, // ✅ enables Redux DevTools in dev mode
});
export const persistedReducer = persistReducer(rootPersistConfig, rootReducer);
export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
