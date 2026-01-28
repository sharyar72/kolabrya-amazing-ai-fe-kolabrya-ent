import { Box, Typography } from "@mui/material";
import { useNavigate } from "@reach/router";
import { useRef, useState } from "react";
import routes from "router/routes";
import { UserService } from "services/userservice";
import { clearUserData } from "store/slices/user-slice";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import colors from "styles/color";

export const NavBar = () => {
  const navigate = useNavigate(); // Removed if not used directly here
  const noToken = !UserService.GetAccessToken();
  const [menubar, setMenuBar] = useState(false)
  const dispatch = useAppDispatch();
  const { initials, email, subscription, subscriptionType } = useAppSelector(
    (state) => state.userReducer.value
  );
  const menuRef = useRef<HTMLDivElement>(null);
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


  return (
    <nav className="w-full  shadow-sm z-10 relative flex-shrink-0"> {/* Added flex-shrink-0 */}
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-12">
          {/* Empty div for spacing */}
          <div className="w-24"></div>

          {/* Centered Navigation Links */}
          <div className="flex items-center justify-center space-x-16 font-ibm"> {/* Increased Spacing */}
            <a
              href="https://www.kolabrya.com/multi-llm"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-blue-100 px-4 py-2 rounded-md text-base transition duration-150 ease-in-out whitespace-nowrap"
            >
              Home
            </a>
            <a
              href="https://www.kolabrya.com/security-1"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-blue-100 px-4 py-2 rounded-md text-base transition duration-150 ease-in-out whitespace-nowrap"
            >
              Security
            </a>
            <a
              href="https://www.kolabrya.com/multillmplans"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-blue-100 px-4 py-2 rounded-md text-base transition duration-150 ease-in-out whitespace-nowrap"
            >
              Pricing
            </a>
          </div>

          {/* Login Button */}
          {noToken ? <div className="gap-2 flex justify-end">
            <a
             onClick={() => navigate(`${routes.loginWithParam?.replace(":userType", "law")}`)}
              className="bg-slate-400 hover:bg-[#003864] text-white px-5 cursor-pointer py-2 rounded-lg text-sm font-medium transition duration-150 ease-in-out"
            >
              Login
            </a>
            <a
              onClick={() => navigate(`${routes.signUp?.replace(":userType", "law")}`)}

              className="bg-white hover:bg-[#003864] hover:text-white cursor-pointer text-[0090FF] px-5 py-2 rounded-lg text-sm font-medium transition duration-150 ease-in-out"
            >
              Sign up For Free
            </a>
          </div> :
            <Box className="cursor-default relative">
              <Box onClick={() => setMenuBar(!menubar)} sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{
                  backgroundColor: colors.primary,
                  fontWeight: "bold",
                  fontSize: "16px",
                  textTransform: "uppercase",
                  padding: "5px",
                  borderRadius: "50%",
                  color: "custom.label",
                  height: "32px",
                  width: "32px",
                  textAlign: "center",
                }}  > {initials}</Box>
                <Typography sx={{ mx: 2, color: 'white', fontSize: 16 }}>{email}</Typography>
              </Box>
              {menubar && <Box ref={menuRef} className="absolute bg-[#fff] shadow-lg z-50  right-2  rounded-md">

                <Typography sx={{
                  width: '10rem',
                  paddingX: 3,
                  paddingY: 1, '&:hover': {

                    background: "#e2e2e2",
                    cursor: "pointer"
                  },
                }} onClick={logout} mt={1}>Logout</Typography>
              </Box>}
            </Box>}
        </div>
      </div>
    </nav>
  );
};