import { io, Socket } from "socket.io-client";
import { EnvironmentService } from "../../services/environmentservice";
import {UserService} from "../../services/userservice";
export const socket: Socket = io(EnvironmentService.getServerHost(), {
  autoConnect: false,
  auth: {
    token: UserService.GetAccessToken()
  }
});
