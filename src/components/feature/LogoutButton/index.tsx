import PowerSettingsNewOutlinedIcon from "@mui/icons-material/PowerSettingsNewOutlined";
import { IconButton, Tooltip } from "@mui/material";
import { navigate } from "@reach/router";
import routes from "router/routes";
import { clearUserData, set_logo } from "store/slices/user-slice";
import { persistor } from "store/store";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { CustomStyles } from "types/common.types";

import { logout as logoutUtil } from "utils/functions";

type LogoutButtonProps = {
  customStyles?: CustomStyles<"wrapper">;
};

const LogoutButton = (props: LogoutButtonProps) => {
  const dispatch = useAppDispatch();
  const { subscription, subscriptionType } = useAppSelector(
    (state) => state.userReducer.value
  );

  const logout = () => {
    logoutUtil(
      dispatch,
      clearUserData,
      set_logo,
      persistor,
      navigate,
      routes,
      subscription,
      subscriptionType
    );
  };

  return (
    <Tooltip title="Logout">
      <IconButton
        onClick={logout}
        sx={{
          backgroundColor: "custom.chatBg",
          mb: "20px",
        }}
      >
        <PowerSettingsNewOutlinedIcon
          sx={{
            color: "primary.main",
            fontSize: "25px",
          }}
        />
      </IconButton>
    </Tooltip>
  );
};

export default LogoutButton;
