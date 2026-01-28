import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { Provider } from "react-redux";
import { persistStore } from "redux-persist";
import { PersistGate } from "redux-persist/integration/react";
import AppRouter from "router/AppRouter";
import { store } from "store/store";
import theme from "styles/theme";
import { ToastContainer, toast } from 'react-toastify';
import "./App.css";
import 'react-toastify/dist/ReactToastify.css';
import AutoLogout from "utils/auto-logout";
import { CircularProgress } from "@mui/material";
import { SplashScreen } from "components/common/SplashScreen/splash-screen";
import { KolabryaProvider } from "store/kolabryaContext";
import RefreshToken from "utils/refresh_token";
import { UserService } from "services/userservice";

const queryClient = new QueryClient();
export function App() {
  const persistor = persistStore(store);
  const token = UserService.GetAccessToken();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          {/* <PersistGate loading={<SplashScreen />} persistor={persistor}> */}


          <KolabryaProvider> {/* 👈 context wrapper added */}
            {token && <RefreshToken />}
            <AppRouter />

            <ToastContainer />
          </KolabryaProvider>
          {/* </PersistGate> */}
        </Provider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
