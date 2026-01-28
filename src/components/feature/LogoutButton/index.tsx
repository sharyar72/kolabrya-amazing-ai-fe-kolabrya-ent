import PowerSettingsNewOutlinedIcon from "@mui/icons-material/PowerSettingsNewOutlined";
import { IconButton, Tooltip } from "@mui/material";
import { navigate } from "@reach/router";
import routes from "router/routes";
import { clearUserData } from "store/slices/user-slice";
import { persistor } from "store/store";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { CustomStyles } from "types/common.types";

type LogoutButtonProps = {
  customStyles?: CustomStyles<"wrapper">;
};

const LogoutButton = (props: LogoutButtonProps) => {
  const dispatch = useAppDispatch();
  const { subscription, subscriptionType } = useAppSelector(
    (state) => state.userReducer.value
  );

  const logout = () => {
    dispatch(clearUserData());
    persistor.purge();
    localStorage.clear();
    
    // Check subscription status and redirect accordingly
    if (subscription === false && subscriptionType === 3) {
      navigate(routes.magicSignup);
    } else {
      navigate(routes.login);
    }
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
