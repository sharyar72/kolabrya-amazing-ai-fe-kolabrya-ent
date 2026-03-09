import { navigate } from "@reach/router";
import { useEffect } from "react";
import { clearUserData, set_logo } from "store/slices/user-slice";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { RouteComponentProps } from "types/common.types";
import { UserService } from "../services/userservice";
import routes from "./routes";

const ProtectedRoute = (props: RouteComponentProps) => {
  const { isLoggedIn } = useAppSelector((state) => state.userReducer.value);

  const dispatch = useAppDispatch();

  useEffect(() => {
    let token = UserService.GetAccessToken();

    if (!isLoggedIn || !token) {
      dispatch(set_logo(""));
      dispatch(clearUserData());
      navigate(routes.login);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isLoggedIn) {
    return <></>;
  }

  const { Component, ...rest } = props;
  return <Component {...rest} />;
};

export default ProtectedRoute;
