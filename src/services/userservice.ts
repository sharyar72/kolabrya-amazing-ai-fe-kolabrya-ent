import jwtDecode from "jwt-decode";
import { updateToken } from "../store/slices/auth-slice";
import { store } from "../store/store";
import { LocalStorageService } from "./localstorageservice";
import { HttpService } from "./httpservice";

// Token readiness controller
let tokenReadyResolver: (() => void) | null = null;

export class UserService {
    private static tokenReady: Promise<void> = new Promise((resolve) => {
        tokenReadyResolver = resolve;
    });

    public static markTokenReady() {
        if (tokenReadyResolver) {
            tokenReadyResolver();
            tokenReadyResolver = null;
        }
    }

    public static waitForTokenReady() {
        return this.tokenReady;
    }

    public static SaveAccessToken(access_token: string) {
        LocalStorageService.Set("userToken", access_token);
        store.dispatch(updateToken(access_token));
        this.markTokenReady(); // ✅ mark token as ready after saving
    }

    public static GetAccessToken(): string | null {
        let access_token_state: string = store.getState().authReducer.value.token;
        if (access_token_state) {
            return access_token_state;
        }

        let access_token_storage = LocalStorageService.Get<string>("userToken");
        if (access_token_storage) {
            store.dispatch(updateToken(access_token_storage));
            LocalStorageService.Set("userDetail", jwtDecode(access_token_storage));
        }

        return access_token_storage;
    }

    public static async autoJoinHandler(autoJoin: number) {
        return await HttpService.CoreApiPost("users/update", {
            auto_join: autoJoin
        });
    }

    public static async changeAssistantName(botName: string) {
        return await HttpService.CoreApiPost("users/updateBotName", {
            botName
        });
    }

    public static async getAssistantName() {
        return await HttpService.CoreApiGet("users/getBotName");
    }
    public static SaveRefreshToken(token: string) {
        localStorage.setItem('refreshToken', token);
    }

    public static GetRefreshToken(): string | null {
        return localStorage.getItem('refreshToken');
    }

}
