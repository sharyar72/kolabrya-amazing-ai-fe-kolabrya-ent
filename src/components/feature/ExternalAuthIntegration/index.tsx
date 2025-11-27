import { Box } from "@mui/material";
import React from "react";
import { Styles } from "types/common.types";
import { useMutation } from "@tanstack/react-query";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import jwt_decode from "jwt-decode";
import { UserService } from "services/userservice";
import { navigate } from "@reach/router";
import { AuthService } from "services/authservice";
import { NetworkError, NetworkResponse } from "types/network.types";
import { GoogleAuthType } from "types/form.types";
import { MicrosoftLogin } from "react-microsoft-login";
import "../../../App.css";
import { updatedUserData } from "store/slices/user-slice";
import { useAppDispatch } from "store/store-hooks";
import { toast } from "react-toastify";


type ExternalAuthIntegrationProps = {
  type: "login" | "registration";
  settingError: (message: string) => void;
  userType: string
};

const ExternalAuthIntegration = ({ type, settingError, userType }: ExternalAuthIntegrationProps) => {
  const GoogleclientId = process.env.REACT_APP_GOOGLE_CLIENT_ID as string;
  const AzureclientId = process.env.REACT_APP_AZURE_CLIENT_ID as string;
  const dispatch = useAppDispatch();

  const authHandler = (err: any, data: any) => {
    const objMicrosoft = {
      email: data?.account.username,
      iss: data?.account.idTokenClaims.iss,
      family_name: data?.account.name.split(" ").pop() || "",
      given_name: data?.account.name,
      picture: data?.picture || "",
      email_verified: true,
    };
    mutationMS.mutate(objMicrosoft);
  };

  const handleGoogleAuth = (decoded: any) => {
    const objToSend: GoogleAuthType = {
      email: decoded.email,
      iss: decoded.iss,
      family_name: decoded.family_name,
      given_name: decoded.given_name,
      picture: decoded.picture,
      email_verified: true,
      subscriptionType: userType === "law" ? 2 : 1,
    };
    mutation.mutate(objToSend);
  };

  const mutation = useMutation({
    mutationFn: (authObject: GoogleAuthType) => {


      return AuthService.socialAuth(authObject);
    },
    onSuccess: ({ data }: NetworkResponse<{ subscription: boolean, token: string; email: string; auto_join: number; subscriptionType: number }>) => {
      console.log(data, "subscription");
      console.log(data?.body?.subscriptionType, "subscription type");

      UserService.SaveAccessToken(data?.body?.token);
      dispatch(updatedUserData({
        initials: data.body.email.slice(0, 2),
        auto_join: data.body.auto_join != 0,
        subscription: Boolean(data.body.subscription),
        subscriptionType: data?.body?.subscriptionType

      }));
      // 
      navigate("/");
    },
    onError: ({ response, message }: NetworkError) => {
      // alert("Something went wrong!");

      settingError(response?.data?.message ?? "")
    },
  });

  const mutationMS = useMutation({
    mutationFn: (authObject: any) => {
      return AuthService.socialAuth(authObject);
    },
    onSuccess: ({ data }: NetworkResponse<{ token: string; email: string; auto_join: number }>) => {
    
      
      UserService.SaveAccessToken(data.body.token);
      dispatch(updatedUserData({ initials: data.body.email.slice(0, 2), auto_join: data.body.auto_join != 0 }));
      navigate("/");
    },
    onError: ({ response, message }: NetworkError) => {
      // alert("Something went wrong!");

    },
  });
  return (
    <Box sx={styles.wrapper}>
      <GoogleOAuthProvider clientId={GoogleclientId}>
        <GoogleLogin
          onSuccess={(credentialResponse: any) => {
            var decoded: any = jwt_decode(credentialResponse?.credential);
            handleGoogleAuth(decoded);
          }}
          onError={() => {

          }}
        />
      </GoogleOAuthProvider>
      {/* Working fine */}
      {/* <div className="boxshadow">
        <MicrosoftLogin clientId={AzureclientId} authCallback={authHandler} >
          <div style={{
            border : "1px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 10
          }}>
            <div className="boxshadow-child">
              <img src="/svg/microsoft-logo.svg" alt="microsoft-icon" width="20" />
              <span>Sign in with Microsoft</span>
            </div>
          </div>
        </MicrosoftLogin>
      </div> */}
    </Box>
  );
};

const styles: Styles = {
  wrapper: {
    display: "flex",
    gap: "30px",
    // width: "100%",
    mb: "20px",
  },
  btn: {
    flexBasis: "50%",
    borderColor: "custom.border",
    borderWidth: "1px",
    borderStyle: "solid",
    borderRadius: "4px",
    height: "50px",
    fontSize: "16px",
    display: "flex",
    gap: "10px",
    alignItems: "center",
    padding: "15px",
    cursor: "pointer",
    justifyContent: "center",
  },
  image: {
    height: "25px",
    width: "25px",
  }
};

export default ExternalAuthIntegration;
