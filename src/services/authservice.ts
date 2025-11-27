import { GoogleAuthType } from "types/form.types";
import { HttpService } from "./httpservice";

export class AuthService {

  public static async login(email: string, password: string) {
    return await HttpService.CoreApiPost("users/login", {
      email,
      password,
    });
  }
  public static async otpVerify(otpUuid: string, otpCode: number) {
    return await HttpService.CoreApiPost("otp/verification", {
      otpUuid,
      otpType : 1 , 
      otpCode,
    });
  }
  public static async otpResend(email: string) {
    return await HttpService.CoreApiPost("otp/resend", {
      email,
      otpType : 1 , 
    
    });
  }

  public static signup(email: string, password: string , subscriptionType : number) {
    return HttpService.CoreApiPost("users", {
      email,
      password,
      subscriptionType  ,
    });
  }

  public static verify(UUID: string) {
    return HttpService.CoreApiGet(`users/verifyUser/${UUID}`)
  }
  public static verifyEmail(obj : any) {
    return HttpService.CoreApiPost('verifyEmail' , obj)
  }

  public static socialAuth(obj: GoogleAuthType) {
    return HttpService.CoreApiPost("users/social-login", obj)
  }

  public static guestLogin() {
    return HttpService.CoreApiGet(`users/guest-login`)
  }
  public static insuranceTrialSignUp(email : string ){
    return HttpService.CoreApiPost('kolabrya/send-magic-link' , {
      email
    })
  

  }
  public static async getInsuranceTrialLink(firstId : string , secondId : string , thirdId : string) {
    return await HttpService.CoreApiPostWithoutBody(`kolabrya/verify-link/${firstId}/${secondId}/${thirdId}`)

  }

}
