import axios, { CancelToken } from "axios";
import { EnvironmentService } from "./environmentservice";
import { UserService } from "./userservice";
import { logout } from "utils/functions";
import { store } from "../store/store";
import { updatedUserData } from "store/slices/user-slice";
import { socket } from "pages/common/socket";

/* ------------------ Axios Instance ------------------ */
const apiClient = axios.create();

// 🔹 Response Interceptor for Auto Logout on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        await HttpService.refreshAuthToken();
        const token = UserService.GetAccessToken();
        if (token) {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        console.error("Token refresh failed during interceptor:", refreshError);
        logout();
      }
    }
    
    if (error.response?.status === 401) {
      logout();
    }
    
    return Promise.reject(error);
  }
);

/* ------------------ Token Refresh Wait ------------------ */
async function waitForTokenRefresh(endpoint?: string) {
  // Skip waiting if it's the refresh token call
  if (endpoint?.includes("users/refresh-token")) return;

  const state = store.getState();
  const tokenExpiry = state?.userReducer?.value?.tokenExpiry;
  const refreshToken = state?.userReducer?.value?.refreshToken;

  if (tokenExpiry && refreshToken) {
    const expiryTime = new Date(tokenExpiry).getTime();
    const now = Date.now();
    
    // If token expires in less than 60 seconds, trigger refresh
    if (expiryTime - now < 60000) {
       if (!(window as any).__isTokenRefreshing) {
         HttpService.refreshAuthToken().catch(console.error);
       }
    }
  }

  while ((window as any).__isTokenRefreshing) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

/* ------------------ HttpService Class ------------------ */
export class HttpService {
  public static async Post<TRequest>(endpoint: string, body: TRequest) {
    if (endpoint.startsWith("/")) throw new Error("Endpoint should not start with /");

    await waitForTokenRefresh(endpoint);

    const token = UserService.GetAccessToken();
    return apiClient.post(
      `${EnvironmentService.getServerHost()}/${endpoint}`,
      body,
      token
        ? {
          headers: { Authorization: `Bearer ${token}` },
        }
        : {}
    );
  }

  public static async Get(endpoint: string) {
    if (endpoint.startsWith("/")) throw new Error("Endpoint should not start with /");

    await waitForTokenRefresh(endpoint);

    const token = UserService.GetAccessToken();
    return apiClient.get(
      `${EnvironmentService.getServerHost()}/${endpoint}`,
      token
        ? {
          headers: { Authorization: `Bearer ${token}` },
        }
        : {}
    );
  }

  public static async CoreApiGet(endpoint: string, parentToken?: string) {
    if (endpoint.startsWith("/")) throw new Error("Endpoint should not start with /");

    await waitForTokenRefresh(endpoint);
    const token = UserService.GetAccessToken();
    const headers = {
      headers: {
        Authorization: `Bearer ${parentToken || token}`,
      },
    };

    return apiClient.get(
      `${EnvironmentService.getCoreServerHost()}/${endpoint}`,
      parentToken || token ? headers : {}
    );
  }

  public static async CoreApiGetCalender(endpoint: string, requestBody: object | null = null) {
    if (endpoint.startsWith("/")) throw new Error("Endpoint should not start with /");

    await waitForTokenRefresh(endpoint);

    const token = UserService.GetAccessToken();
    return apiClient.get(`${EnvironmentService.getCoreServerHost()}/${endpoint}`, {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
      },
      data: requestBody,
    });
  }

  public static async CoreApiPost<TRequest>(endpoint: string, body: TRequest, parentToken?: string) {
    if (endpoint.startsWith("/")) throw new Error("Endpoint should not start with /");

    await waitForTokenRefresh(endpoint);

    const token = UserService.GetAccessToken();
    const headers = {
      headers: {
        Authorization: `Bearer ${parentToken || token}`,
      },
    };

    return apiClient.post(
      `${EnvironmentService.getCoreServerHost()}/${endpoint}`,
      body,
      parentToken || token ? headers : {}
    );
  }

  public static async CoreApiPostWithoutToken<TRequest>(endpoint: string, body: TRequest) {
    if (endpoint.startsWith("/")) throw new Error("Endpoint should not start with /");

    await waitForTokenRefresh(endpoint);

    return apiClient.post(`${EnvironmentService.getCoreServerHost()}/${endpoint}`, body, {
      headers: { "Content-Type": "application/json" },
    });
  }

  public static async CoreApiPostForCancel<TRequest>(
    endpoint: string,
    body: TRequest,
    cancelToken?: CancelToken
  ) {
    if (endpoint.startsWith("/")) throw new Error("Endpoint should not start with /");

    await waitForTokenRefresh(endpoint);

    const token = UserService.GetAccessToken();
    const config = {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
      cancelToken,
    };

    return apiClient.post(`${EnvironmentService.getCoreServerHost()}/${endpoint}`, body, config);
  }

  public static async CoreApiPostWithoutBody(endpoint: string) {
    if (endpoint.startsWith("/")) throw new Error("Endpoint should not start with /");

    await waitForTokenRefresh(endpoint);

    const token = UserService.GetAccessToken();
    return apiClient.post(`${EnvironmentService.getCoreServerHost()}/${endpoint}`, null, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  public static async publicGet(endpoint: string) {
    await waitForTokenRefresh(endpoint);

    const token = UserService.GetAccessToken();
    const sessionId = this.getSessionId();

    return apiClient.get(`${EnvironmentService.getCoreServerHost()}/${endpoint}`, {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
        ...(token ? {} : { "Session-Id": sessionId }),
      },
    });
  }

  public static async publicPost(endpoint: string, body: any) {
    await waitForTokenRefresh(endpoint);

    const sessionId = this.getSessionId();
    const token = UserService.GetAccessToken();

    return apiClient.post(`${EnvironmentService.getCoreServerHost()}/${endpoint}`, body, {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
        ...(token ? {} : { "Session-Id": sessionId }),
      },
    });
  }

  private static getSessionId() {
    const sessionId = localStorage.getItem("sessionId");
    return sessionId;
  }

  public static async Put(url: string, body: any, headers: any = {}) {
    return apiClient.put(url, body, {
      headers: {
        ...headers,
      },
    });
  }

  public static async refreshAuthToken() {
    if ((window as any).__isTokenRefreshing) {
      await waitForTokenRefresh("users/refresh-token");
      return;
    }

    (window as any).__isTokenRefreshing = true;
    try {
      const refreshToken = store.getState().userReducer.value.refreshToken;
      if (!refreshToken) throw new Error("No refresh token");

      const res = await axios.post(
        `${EnvironmentService.getCoreServerHost()}/users/refresh-token`,
        { refreshToken }
      );

      const { token, refreshToken: newRefreshToken, tokenExpiry, refreshTokenExpiry } = res.data.body;

      UserService.SaveAccessToken(token);
      store.dispatch(updatedUserData({
        refreshToken: newRefreshToken,
        tokenExpiry,
        refreshTokenExpiry
      }));

      // 🔹 Sync socket after refresh
      if (token && socket) {
        try {
          if (socket.connected) {
            socket.disconnect();
          }
          (socket as any).auth.token = token;
          socket.connect();
        } catch (socketError) {
          console.error("Socket sync failed after token refresh:", socketError);
        }
      }

    } catch (error) {
      console.error("Critical Token Refresh Failed:", error);
      throw error;
    } finally {
      (window as any).__isTokenRefreshing = false;
    }
  }
}
