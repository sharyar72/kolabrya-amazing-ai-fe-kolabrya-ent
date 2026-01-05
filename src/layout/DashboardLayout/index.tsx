import { Box, Tooltip, Typography, Divider, IconButton } from "@mui/material";
import { navigate, useLocation, useNavigate } from "@reach/router";
// import DefaultModal from "components/common/DefaultModal";
import { useEffect, useRef, useState } from "react";
import routes from "router/routes";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { getStyles } from "utils/common";
import defaultStyles, { StylesClasses } from "./styles";
import { agent_chat_prompt, bubble_pop_status, clearUserData, set_sidebar_value } from "store/slices/user-slice";
import AutoLogout from "utils/auto-logout";
import colors from "styles/color";
import { projectName } from "utils/functions";
import CommonModal from "components/common/Modal/common-modal";
import MenuIcon from '@mui/icons-material/Menu';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import DefaultModal from "components/common/DefaultModal"; // Re-importing default modal

// --- Type Definitions ---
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
  isStandalone?: boolean;
};

type DashboardLayoutProps = {
  children: React.ReactNode;
  navigationBar?: React.ReactNode;
  customStyles?: any;
  heading?: string;
  showAgent?: boolean;
  padding?: boolean;
  menuItems: {
    menuItems: MenuItem[],
    themeColor: string,
    color: string
  };
};

// --- DashboardLayout Component ---
const DashboardLayout = ({
  children,
  navigationBar,
  customStyles,
  heading,
  showAgent,
  menuItems,
  padding = true

}: DashboardLayoutProps) => {
  const { initials, image, isLoggedIn, email, bubblePopup, agentChatPrompt, closeSideBar, subscription, subscriptionType } = useAppSelector(
    (state) => state.userReducer.value
  );

  // Toggle sidebar function
  const settingCloseBar = () => {
    dispatch(set_sidebar_value(!closeSideBar))
  }

  // --- State and Refs for Header Menu ---
  const menuRef = useRef<HTMLDivElement>(null);
  const [menubar, setMenuBar] = useState(false)
  const dispatch = useAppDispatch();
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const styles = getStyles<StylesClasses>(defaultStyles, customStyles);

  // Function to close menu on outside click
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

  // Logout Function
  const logout = () => {
    dispatch(clearUserData());

    const keysToPreserve = [
      "persist:chatLimit",
      "persist:jurdistion_law_things",
      "persist:userGotIt"
    ];

    Object.keys(localStorage).forEach((key) => {
      if (!keysToPreserve.includes(key) && key !== "sessionId") {
        localStorage.removeItem(key);
      }
    });

    if (subscription === false && subscriptionType === 3) {
      navigate(routes.magicSignup);
    } else {
      navigate(routes.login);
    }
  };
  // ------------------------------------

  useEffect(() => {
    // Initial load: Set to open state to show full menu first (assuming 'false' means open)
    dispatch(set_sidebar_value(false))
  }, [])

  const handleMenuClick = (item: any) => {
    if (item.onClick) {
      item.onClick();
    }
  };

  const handleMenuNavigation = (route: string, subscriptionRequired: boolean | undefined) => {
    if (subscriptionRequired && !subscription) {
      setSubscriptionModalOpen(true);
    } else {
      navigate(route);
    }
  };

  // Filter items for main menu and standalone tools
  const mainItems = menuItems?.menuItems.filter(item => item.isVisible !== false && !item.isStandalone) || [];
  const standaloneItems = menuItems?.menuItems.filter(item => item.isVisible !== false && item.isStandalone) || [];


  return (
    <Box >
      <AutoLogout />

      {/* --- MAIN CONTAINER --- */}
      {isLoggedIn && (
        <Box {...styles("mainContainer")}>

          {/* --- TOP NAVBAR / HEADER --- */}
          <Box
            sx={{
              position: 'fixed',
              top: 0,
              right: 0,
              zIndex: 1000,

              height: '70px',
              backgroundColor: '#fff',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              padding: '0 20px',
              // Dynamic width and margin to fit next to the sidebar
              width: `calc(100% - ${closeSideBar ? "70px" : "260px"})`,
              // marginLeft: closeSideBar ? "70px" : "260px", 
              transition: 'margin-left 0.3s ease-in-out, width 0.3s ease-in-out',
            }}
          >
            {/* Right side items (User Profile/Logout) */}
            <Box className="cursor-default relative" sx={{ display: 'flex', alignItems: 'center' }}>

              {/* User Initials and Email Trigger */}
              <Box onClick={() => setMenuBar(!menubar)} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                {image ? (
                  <Box sx={{ width: 36, height: 36, borderRadius: '50%' }} component="img" src={image} />
                ) : (
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      backgroundColor: '#005da6', // Darker blue for profile initial bubble
                      color: 'white',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 16,
                      flexShrink: 0
                    }}
                  >
                    {initials}
                  </Box>
                )}

                {/* Email (Visible only if enough space, usually hidden) */}
                <Typography sx={{ mx: 2, color: 'black', fontSize: 16, display: { xs: 'none', md: 'block' } }}>{email}</Typography>
                <KeyboardArrowDownIcon sx={{ color: 'black', fontSize: 20 }} />
              </Box>

              {/* Dropdown Menu */}
              {menubar && (
                <Box ref={menuRef} sx={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  mt: 1,
                  backgroundColor: '#fff',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                  borderRadius: '6px',
                  zIndex: 1050,
                  minWidth: '150px'
                }}>
                  {subscription ? (
                    <Typography
                      onClick={() => { navigate('/changePassword'); setMenuBar(false); }}
                      sx={{
                        paddingY: 1,
                        paddingX: 3,
                        '&:hover': {
                          background: "#f1f5f9",
                          cursor: "pointer"
                        },
                      }}
                    >
                      Settings
                    </Typography>
                  ) : null}
                  <Typography
                    sx={{
                      paddingX: 3,
                      paddingY: 1,
                      '&:hover': {
                        background: "#f1f5f9",
                        cursor: "pointer"
                      },
                      borderTop: subscription ? '1px solid #e2e8f0' : 'none'
                    }}
                    onClick={logout}
                  >
                    Logout
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
          {/* --- END TOP NAVBAR / HEADER --- */}


          {/* --- SIDEBAR CONTAINER --- */}
          <Box sx={{
            // Dynamic width
            width: closeSideBar ? "70px" : "260px",
            transition: 'width 0.3s ease-in-out',
            height: "100vh",
            position: "fixed", // Changed to fixed to stay on the left
            left: 0,
            top: 0,
            padding: "20px 10px",
            backgroundColor: "#fff",
            borderRight: "1px solid #e2e8f0",
            boxSizing: 'border-box',
            overflowY: 'auto',
            overflowX: 'hidden',
            flexShrink: 0,

            // --- CUSTOM SCROLLBAR STYLING ---
            '&::-webkit-scrollbar': {
              width: closeSideBar ? '0px' : '6px',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#cbd5e1',
              borderRadius: '10px',
              visibility: closeSideBar ? 'hidden' : 'visible',
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: 'transparent',
            },
            // --- END CUSTOM SCROLLBAR STYLING ---

          }}>

            {/* --- 1. HEADER (Kolabrya AI / K) --- */}
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: closeSideBar ? 'center' : 'space-between',
              paddingX: closeSideBar ? '0px' : '10px',
              mb: 3
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, overflow: 'hidden' }}>
                {/* Logo Box 'K' */}
                <Box sx={{
                  width: 40,
                  height: 40,
                  // backgroundColor: '#002b5c',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '18px',
                  flexShrink: 0
                }}>
                  {!closeSideBar ? <img src="/svg/dashboard-logo.svg" /> : null}
                </Box>
                {/* Text (Hidden when sidebar is closed) */}
                {!closeSideBar && (
                  <Box sx={{ whiteSpace: 'nowrap' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2, color: '#0f172a', fontSize: '15px' }}>
                      Kolabrya AI
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748b', fontSize: '11px' }}>
                      Workplace Investigations
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* Toggle Icon */}
              <IconButton
                size="small"
                onClick={settingCloseBar}
                sx={{
                  flexShrink: 0,
                  ml: closeSideBar ? 0 : 1
                }}
              >
                <MenuIcon sx={{ fontSize: 20, color: '#64748b' }} />
              </IconButton>

            </Box>

            <Box {...styles("yNavItems")} >

              {/* --- 2. MAIN MENU ITEMS --- */}
              {mainItems.map((item, index) => (
                <Box onClick={() => handleMenuClick(item)} key={index}>
                  <Menu
                    menuItems={menuItems}
                    name={item.name}
                    isNew={item?.isNew}
                    imgSrc={item.iconSrc}
                    route={item?.route ? item.route : ''}
                    subscriptionRequired={item?.subscriptionRequired}
                    onNavigate={handleMenuNavigation}
                    closeSideBar={closeSideBar} // Pass the state
                  />
                </Box>
              ))}

              {/* --- 3. DIVIDER (Hidden when closed) --- */}
              {/* {!closeSideBar && (
                 <Divider sx={{ my: 2, borderColor: '#e2e8f0' }} />
              )} */}

              {/* --- 4. STANDALONE TOOLS HEADER (Hidden when closed) --- */}
              {/* {!closeSideBar && (
                <Box sx={{
                  mb: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer'
                }}>
                  <Typography variant="caption" sx={{
                    color: '#64748b',
                    fontWeight: 600,
                    fontSize: '11px',
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap'
                  }}>
                    STANDALONE TOOLS
                  </Typography>
                  <KeyboardArrowDownIcon sx={{ fontSize: 16, color: '#64748b' }} />
                </Box>
              )} */}

              {/* --- 5. STANDALONE TOOLS ITEMS --- */}
              {standaloneItems.map((item, index) => (
                <Box onClick={() => handleMenuClick(item)} key={index}>
                  <Menu
                    menuItems={menuItems}
                    name={item.name}
                    isNew={item?.isNew}
                    imgSrc={item.iconSrc}
                    route={item?.route ? item.route : ''}
                    subscriptionRequired={item?.subscriptionRequired}
                    onNavigate={handleMenuNavigation}
                    closeSideBar={closeSideBar} // Pass the state
                  />
                </Box>
              ))}

            </Box>
          </Box>

          {/* Main Content Area (Shifted down by header height) */}
          <Box
            {...styles('childContainer')}
            sx={{
              paddingTop: '70px', // Space for the fixed header
              width: `calc(100% - ${closeSideBar ? "70px" : "260px"})`,
              marginLeft: closeSideBar ? "70px" : "260px",
              marginTop: padding ? "80px" : "70px",
              padding: padding ? "20px" : "0px",
              transition: 'margin-left 0.3s ease-in-out, width 0.3s ease-in-out',
              height: '90vh',
              overflowY: 'auto',
              boxSizing: 'border-box',
              background: "#fff"
            }}
          >{children}</Box>
        </Box>
      )}

      {/* Subscription Modal */}
      {subscriptionModalOpen && (
        <CommonModal open={subscriptionModalOpen} onClose={() => setSubscriptionModalOpen(false)} heading="Upgrade Required">
          <Typography>To access this feature, please contact Kolabrya at <a className="text-blue-600 underline" href="https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=info@kolabrya.com" target="blank">info@kolabrya.com</a> </Typography>
        </CommonModal>
      )}
    </Box >
  );
};


// --- MENU Component Definition ---

interface MenuProps {
  imgSrc: string;
  route: string;
  name: string;
  menuItems: {
    menuItems: MenuItem[],
    themeColor: string,
    color: string
  };
  subscriptionRequired?: boolean;
  onNavigate: (route: string, subscriptionRequired: boolean | undefined) => void;
  isNew?: boolean;
  closeSideBar: boolean; // Prop for minimized state
}

const Menu: React.FC<MenuProps> = ({ menuItems, imgSrc, route, name, isNew, subscriptionRequired, onNavigate, closeSideBar }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const onClose = () => setOpen(false);
  const { inProgress } = useAppSelector((state) => state?.sessionReducer?.value);

  const isActive = location.pathname === route;

  const handleClick = () => {
    if (subscriptionRequired) {
      onNavigate(route, subscriptionRequired);
    } else {
      if (!(location.pathname.includes("room") && inProgress)) {
        navigate(route);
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
          backgroundColor: isActive ? '#005da6' : 'transparent',
          borderRadius: "8px",
          display: "flex",
          flexDirection: closeSideBar ? 'column' : 'row',
          alignItems: 'center',
          gap: closeSideBar ? 0.5 : 1.5,
          padding: closeSideBar ? "10px 0px" : "10px 8px",
          justifyContent: closeSideBar ? 'center' : 'flex-start',
          cursor: "pointer",
          mb: closeSideBar ? '16px' : '4px',
          '&:hover': {
            backgroundColor: isActive ? '#004a87' : '#f1f5f9',
          },
          width: '100%',
          flexShrink: 0,
          position: 'relative',
        }}
      >
        {/* Icon */}
        <Box
          component="img"
          src={imgSrc}
          className="w-[20px] h-[20px]"
          sx={{
            width: "20px",
            height: "20px",
            filter: isActive ? "brightness(0) invert(1)" : "none",
            opacity: isActive ? 1 : 0.7,
            flexShrink: 0
          }}
        />

        {/* Text and Badge (Hidden when sidebar is closed) */}
        {!closeSideBar && (
          <Typography
            color={isActive ? '#fff' : '#334155'}
            fontSize="14px"
            sx={{
              fontWeight: isActive ? 600 : 500,
              flexGrow: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: 'space-between',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {name}

            {isNew && (
              <Box
                component="span"
                sx={{
                  backgroundColor: "#ffedd5",
                  color: "#c2410c",
                  fontSize: "10px",
                  fontWeight: 700,
                  borderRadius: "4px",
                  padding: "2px 6px",
                  lineHeight: 1,
                  ml: 1
                }}
              >
                NEW
              </Box>
            )}
          </Typography>
        )}

        {/* Minimized Active State Background */}
        {closeSideBar && isActive && (
          <Box sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: '#005da6',
            borderRadius: '8px',
            zIndex: -1
          }} />
        )}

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