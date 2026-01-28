import axios, { CancelToken } from "axios";
import { EnvironmentService } from "./environmentservice";
import { UserService } from "./userservice";
import { logout } from "utils/functions";

/* ------------------ Axios Instance ------------------ */
const apiClient = axios.create();

// 🔹 Response Interceptor for Auto Logout on 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 👇 Auto Logout logic
      logout() // apne UserService ka logout function call karo

    }
    return Promise.reject(error);
  }
);

/* ------------------ Token Refresh Wait ------------------ */
async function waitForTokenRefresh(endpoint?: string) {
  // Skip waiting if it's the refresh token call
  if (endpoint?.includes("users/refresh-token")) return;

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
}
