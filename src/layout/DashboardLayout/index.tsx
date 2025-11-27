import { Box, Tooltip, Typography } from "@mui/material";
import { navigate, useLocation, useNavigate } from "@reach/router";
import DefaultModal from "components/common/DefaultModal";
import { ReactNode, useEffect, useRef, useState } from "react";
import routes from "router/routes";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { CustomStyles } from "types/common.types";
import { getStyles } from "utils/common";
import defaultStyles, { StylesClasses } from "./styles";
import LogoutButton from "components/feature/LogoutButton";
import { env } from "process";
import HelpButton from "components/feature/HelpButton";
import { agent_chat_prompt, bubble_pop_status, clearUserData, set_sidebar_value } from "store/slices/user-slice";
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import AssessmentIcon from '@mui/icons-material/Assessment';
import jwtDecode from "jwt-decode";
import AgentAi from "components/common/AgentAi/agentAiComponent";
import AutoLogout from "utils/auto-logout";
import colors from "styles/color";
import { projectName } from "utils/functions";
import CommonModal from "components/common/Modal/common-modal";


type MenuItem = {
  name: string,
  iconSrc: string,
  route?: string;
  isTooltip: boolean,
  tooltipTitle: string,
  isVisible: boolean,
  onClick?: () => void
  subscriptionRequired?: boolean;
  isNew?: boolean
};

type DashboardLayoutProps = {
  children: React.ReactNode;
  navigationBar?: React.ReactNode;
  customStyles?: any; // Replace with actual type if available
  heading?: string;
  showAgent?: boolean;
  menuItems: {
    menuItems: MenuItem[],
    themeColor: string,
    color: string
  }; // Array of menu items passed as props
};
const DashboardLayout = ({
  children,
  navigationBar,
  customStyles,
  heading,
  showAgent,
  menuItems

}: DashboardLayoutProps) => {
  // const [closeSideBar, setCloseSideBar] = useState(true);
  const { initials, image, isLoggedIn, email, userType, bubblePopup, agentChatPrompt, closeSideBar, subscription, subscriptionType } = useAppSelector(
    (state) => state.userReducer.value
  );
  const settingCloseBar = () => {
    dispatch(set_sidebar_value(!closeSideBar))
  }

  useEffect(() => {
    if (menuItems?.themeColor !== colors?.secondary) {
      if (closeSideBar) {
        const timeoutId = setTimeout(() => {
          dispatch(set_sidebar_value(!closeSideBar));
        }, 15000);

        // Cleanup timeout on component unmount or dependency change
        return () => clearTimeout(timeoutId);
      }
    }
  }, [closeSideBar, menuItems?.themeColor, colors?.secondary]);

  const handleMenuClick = (item: any) => {
    if (item.onClick) {
      item.onClick();
    }
  };

  const styles = getStyles<StylesClasses>(defaultStyles, customStyles);
  const historyFeature = process.env.HISTORY_PAGE_SOME_FEATURE;
  const employmentLaw = process.env.REACT_EMPLOYMENT_LAW;

  const token = localStorage.getItem("userToken");

  const [menubar, setMenuBar] = useState(false)
  const dispatch = useAppDispatch();
  const menuRef = useRef<HTMLDivElement>(null);
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);

  const handleClickOutside = (event: MouseEvent) => {
    if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
      setMenuBar(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const logout = () => {
    dispatch(clearUserData());

    const keysToPreserve = [
      "persist:chatLimit",
      "persist:jurdistion_law_things",
      "persist:userGotIt"

    ];

    Object.keys(localStorage).forEach((key) => {
      // Skip removing sessionId and any keys in keysToPreserve
      if (!keysToPreserve.includes(key) && key !== "sessionId") {
        localStorage.removeItem(key);
      }
    });

    // Check subscription status and redirect accordingly
    if (subscription === false && subscriptionType === 3) {
      navigate(routes.magicSignup);
    } else {
      navigate(routes.login);
    }
    // window.location.href = "/"
  };


  useEffect(() => {
    if (bubblePopup) {
      const timeoutId = setTimeout(() => {
        dispatch(bubble_pop_status(!bubblePopup));
      }, 20000); // 20 seconds

      return () => clearTimeout(timeoutId); // Clean up the timeout
    } else {
      const timeoutId = setTimeout(() => {
        dispatch(bubble_pop_status(false));
      }, 300000); // 5 minutes = 300,000 milliseconds

      return () => clearTimeout(timeoutId); // Clean up the timeout
    }
  }, [bubblePopup]);
  useEffect(() => {
    if (agentChatPrompt) {
      const timeoutId = setTimeout(() => {
        dispatch(agent_chat_prompt(""));
      }, 30000); // 30 seconds

      return () => clearTimeout(timeoutId); // Clean up the timeout
    }
  }, [agentChatPrompt]);

  useEffect(() => {

    dispatch(agent_chat_prompt(""));


  }, []);
  useEffect(() => {
    dispatch(set_sidebar_value(true))
  }, [])

  const handleMenuNavigation = (route: string, subscriptionRequired: boolean | undefined) => {
    if (subscriptionRequired && !subscription) {
      setSubscriptionModalOpen(true);
    } else {
      navigate(route);
    }
  };

  return (
    <Box >
      <AutoLogout />
      <Box {...styles("container")}>
        <Box {...styles("xNav")}>
          <Box
            sx={{
              display: isLoggedIn ? "none" : "block",
              m: "0 5px 0 -10px",
            }}
            component="img"
            src="/svg/dashboard-logo.svg"
          />
          <Box
            sx={{ display: 'flex', alignItems: 'center' }}

          >
            <Box
              // sx={{ mb: "30px", mt: " 10px" }}
              component="img"
              src="/images/kolabryaLogo.png"
            />
            <Box sx={{
              fontSize: "24px",
              fontWeight: 700,
              color: "#27292C",
            }}>
              {projectName} AI

            </Box>
            {/* {
              !showAgent && !(subscriptionType == 3) ?
                <Box>
                  {bubblePopup ? <p>Hello</p> : null}
                  <AgentAi />
                </Box> :
                null
            } */}
          </Box>
          <Box {...styles("xNavItems")}>{navigationBar}</Box>

          {isLoggedIn && (
            <>
              {image ? (
                <Box sx={{ mb: "40px" }} component="img" src="image" />
              ) : (
                <Box className="cursor-default relative">
                  <Box onClick={() => setMenuBar(!menubar)} sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box {...styles("initials")} > {initials}</Box>
                    <Typography sx={{ mx: 2, color: 'black', fontSize: 16 }}>{email}</Typography>
                  </Box>
                  {menubar && <Box ref={menuRef} className="absolute bg-[#fff] shadow-lg z-50  right-2  rounded-md">
                    {subscription ? <Typography onClick={() => navigate('/changePassword')} sx={{
                      width: '10rem',
                      paddingY: 1,
                      paddingX: 3,
                      '&:hover': {
                        background: "#e2e2e2",
                        cursor: "pointer"
                      },
                    }} mt={1}> Settings</Typography> : null}
                    <Typography sx={{
                      width: '10rem',
                      paddingX: 3,
                      paddingY: 1, '&:hover': {

                        background: "#e2e2e2",
                        cursor: "pointer"
                      },
                    }} onClick={logout} mt={1}>Logout</Typography>
                  </Box>}
                </Box>

              )}
            </>
          )}
        </Box>

      </Box>
      {isLoggedIn && (
        <Box {...styles("mainContainer")}>
          {closeSideBar ? (
            <Box sx={{
              width: menuItems?.themeColor === colors?.secondary ? "300px" : "200px",
              // display: "flex",
              // flexDirection: "column",
              alignItems: "center",

              borderRadius: "16px",
              position: "relative",
              // minHeight : "70vh",
              height: "85vh",
              // boxShadow: "4px 75px 8px -7px #b5b5b559",
              padding: "10px",
              // marginTop : "100px",
              backgroundColor: menuItems?.themeColor,
              paddingY: "20px",
            }}>
              <Box  {...styles("yNavItems")} >
                {menuItems?.menuItems.map((item, index) =>
                  item?.isVisible !== false && ( // Render item if shouldDisplay is true or undefined
                    <Box onClick={() => handleMenuClick(item)} key={index}>
                      <Menu
                        menuItems={menuItems}
                        settingCloseBar={settingCloseBar}
                        name={item.name}
                        isNew={item?.isNew}
                        imgSrc={item.iconSrc}
                        route={item?.route ? item.route : ''}
                        subscriptionRequired={item?.subscriptionRequired}
                        onNavigate={handleMenuNavigation}
                      />
                    </Box>
                  )
                )}
              </Box>
            </Box>
          ) : (
            <Tooltip onClick={() => dispatch(set_sidebar_value(true))} title="Open Sidebar">
              <Box className="h-[20px] w-[20px] cursor-pointer">
                <img src="/images/open.svg" alt="Open Sidebar" />
              </Box>
            </Tooltip>
          )}
          <Box {...styles('childContainer')}>{children}</Box>
        </Box>
      )}

      {subscriptionModalOpen && (
        <CommonModal open={subscriptionModalOpen} onClose={() => setSubscriptionModalOpen(false)} heading="Upgrade Required">
          <Typography>To access this feature, please contact Kolabrya at <a className="text-blue-600 underline" href="https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=info@kolabrya.com" target="blank">info@kolabrya.com</a> </Typography>
        </CommonModal>
      )}
    </Box >
  );
};



interface MenuProps {
  imgSrc: string;
  route: string;
  name: string;
  settingCloseBar: () => void;
  menuItems: {
    menuItems: MenuItem[],
    themeColor: string,
    color: string
  };
  subscriptionRequired?: boolean;
  onNavigate: (route: string, subscriptionRequired: boolean | undefined) => void;
  isNew?: boolean;
}

const Menu: React.FC<MenuProps> = ({ menuItems, imgSrc, route, name, settingCloseBar, isNew, subscriptionRequired, onNavigate }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const onClose = () => setOpen(false);

  const { inProgress } = useAppSelector((state) => state?.sessionReducer?.value);

  const handleClick = () => {
    if (subscriptionRequired) {
      onNavigate(route, subscriptionRequired);
    } else {
      if (!(location.pathname.includes("room") && inProgress)) {
        navigate(route);
        settingCloseBar();
      } else {
        setOpen(true);
      }
    }
  };

  return (
    <>
      <Box
        onClick={handleClick}
        sx={{
          backgroundColor: location.pathname === route ? menuItems?.color : "none",
          borderRadius: "20px",
          display: "flex",
          alignItems: "center",
          gap: 1,
          padding: "5px"
        }}
      >
        <Box
          component="img"
          src={imgSrc}
          className="w-[20px] h-[20px]"
          sx={{

            ...defaultStyles.menuItem,
            display: "flex",
            border: location.pathname === route ? "0px solid" : "0px",
            filter: location.pathname === route ? "invert(1) brightness(2)" : "brightness(1)"
          }}
        />
        <Typography
          color={location.pathname === route ? menuItems?.themeColor : menuItems?.color}
          fontSize="12px"
          sx={{
            fontWeight: 700,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "6px"
          }}
        >
          {name}

          {isNew && (
            <Box
              component="span"
              sx={{
                backgroundColor: "#FF4D4F",   // theme color use kar sakte ho
                color: "#fff",
                fontSize: "9px",
                fontWeight: 600,
                borderRadius: "12px",
                padding: "2px 6px",
                lineHeight: 1,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              New
            </Box>
          )}
        </Typography>

      </Box>
      <DefaultModal
        isOpen={open}
        onClose={onClose}
        onSubmit={() => navigate(route)}
        content={{
          title: "Session in progress",
          description: "Are you sure you want to leave?",
          submitLabel: "Yes",
          cancelLabel: "No"
        }}
      />
    </>
  );
};


export default DashboardLayout;
