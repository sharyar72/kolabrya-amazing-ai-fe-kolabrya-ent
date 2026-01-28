import React, { useState, useRef, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { clearUserData } from "store/slices/user-slice";
import { navigate, useNavigate } from "@reach/router";
import routes from "router/routes";

const MainNavbar = () => {
    const { initials, image, email, subscription, subscriptionType } = useAppSelector(
        (state) => state.userReducer.value
    );
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [menubar, setMenuBar] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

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

    return (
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
    );
};

export default MainNavbar;
