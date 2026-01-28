import { navigate } from "@reach/router";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AuthService } from "services/authservice";
import { RouteComponentProps } from "types/common.types";
import { NetworkResponse } from "types/network.types";
import { UserService } from "../services/userservice";
import routes from "./routes";

const GuestRoute = (props: RouteComponentProps) => {
  const noToken = !UserService.GetAccessToken();
  const mutation = useMutation({
    mutationFn: () => AuthService.guestLogin(),
    onSuccess: ({ data }: NetworkResponse<{ token: string }>) => {
      UserService.SaveAccessToken(data.body.token);
      window.location.reload();
    },
    onError: () => {
      navigate(routes.login);
    },
  });

  useEffect(() => {
    if (noToken) mutation.mutate();
    return () => {
      window.addEventListener("beforeunload", (ev) => {
        localStorage.removeItem("userToken");
      });
    };
  }, []);

  // if (isReceiving) {
  //   return <></>;
  // }

  const { Component, ...rest } = props;
  return noToken ? <></> : <Component {...rest} />;
};

export default GuestRoute;
