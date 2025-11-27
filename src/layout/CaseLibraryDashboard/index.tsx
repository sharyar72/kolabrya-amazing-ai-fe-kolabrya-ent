import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "@reach/router";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { FaArrowLeftLong } from "react-icons/fa6";
import { setLibraryCase } from "store/slices/file-slice";
import { clearCaseData } from "store/slices/caseFileSlice";
import { set_case_uuid } from "store/slices/user-slice";
import { Box, Typography } from "@mui/material";
import defaultStyles, { StylesClasses } from "layout/DashboardLayout/styles";
import { getStyles } from "utils/common";
import colors from "styles/color";
import routes from "router/routes";

// --- Type definitions (no changes here) ---
type MenuItem = {
    name: string;
    iconSrc: string;
    route?: string;
    isTooltip: boolean;
    tooltipTitle: string;
    isVisible: boolean;
    onClick?: () => void;
    subscriptionRequired?: boolean;
};

type DocumentNavbarProps = {
    menuItems: {
        menuItems: MenuItem[];
        themeColor?: string;
        color?: string;
    };
    children: React.ReactNode;
    isProcessing?: boolean;
};

const DocumentNavbar: React.FC<DocumentNavbarProps> = ({ menuItems, children, isProcessing = false }) => {
    // --- State and Hooks (no changes here) ---
    const { caseName, email, initials, subscriptionType } = useAppSelector((state) => state.userReducer.value);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const location = useLocation();
    const styles = getStyles<StylesClasses>(defaultStyles);
    const dispatch = useAppDispatch()
    // --- Handlers and Effects (no changes here) ---
    const handleClickOutside = (event: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
            setIsMoreMenuOpen(false);
        }
    };

    useEffect(() => {
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleMenuItemClick = (item: MenuItem) => {
        if (item.onClick) {
            item.onClick();
        }
        if (item.route) {
            navigate(item.route);
        }
        setIsMoreMenuOpen(false);
    };

    // --- Logic for splitting items (no changes here) ---
    const MAX_VISIBLE_ITEMS = 8; // You can adjust this number
    const visibleItems = menuItems.menuItems.slice(0, MAX_VISIBLE_ITEMS);
    const hiddenItems = menuItems.menuItems.slice(MAX_VISIBLE_ITEMS);
    const isMoreMenuActive = hiddenItems.some(item => location.pathname === item.route);

    return (
        <>
            <div
                className="bg-gray-100 border-b fixed top-0 left-0 w-full z-50"
                style={{ backgroundColor: menuItems.themeColor, color: menuItems.color }}
            >
                <div className="bg-white text-sm text-[#003864] p-3 flex justify-between items-center px-6">
                    <div className="flex gap-5 items-center">
                        <button onClick={() => {
                            dispatch(setLibraryCase([]));
                            subscriptionType === 3 ? navigate(routes.home) : navigate(routes?.healthInsuranceHomeInvestigation)
                            dispatch(clearCaseData())
                            dispatch(set_case_uuid(''))
                        }
                        } className="flex gap-2 items-center text-blue-600">
                            <FaArrowLeftLong />
                            Back
                        </button>
                        <span className="text-gray-400"> Case Library Dashboard {" "} {`>`}</span>{`${caseName}`}
                    </div>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      
                        <Typography sx={{ mx: 2, color: 'black', fontSize: 16 }}>{email}</Typography>
                          <Box sx={{
                            backgroundColor: colors.primary,
                            fontWeight: "bold",
                            fontSize: "16px",
                            textTransform: "uppercase",
                            padding: "12px",
                            borderRadius: "50%",
                            color: "custom.label",
                            height: "48px",
                            width: "48px",
                            textAlign: "center",
                        }}> {initials}</Box>
                    </Box>
                </div>

                {/* --- STRUCTURAL CHANGE IS HERE --- */}
                <div className="flex justify-between items-center p-2 w-full">
                    {/* Left Side: Visible menu items */}
                    <div className="flex items-center space-x-2">
                        {visibleItems.map((item) => {
                            const isActive = location.pathname === item.route;
                            const isDisabled = isProcessing && item.name.trim() !== "Generate Summaries";
                            const isGenerateSummariesActive = isProcessing && item.name.trim() === "Generate Summaries";
                            
                            return (
                                <button
                                    key={item.name}
                                    onClick={() => !isDisabled && handleMenuItemClick(item)}
                                    disabled={isDisabled}
                                    className={`flex items-center space-x-1 px-4 py-2 rounded transition-all duration-200 hover:bg-[#1a4f7a] ${
                                        isDisabled
                                            ? "bg-[#003864] text-gray-400 cursor-not-allowed opacity-50"
                                            : (isActive || isGenerateSummariesActive)
                                                ? "bg-[#1a4f7a] text-white hover:bg-[#003864] hover:shadow-sm"
                                                : "bg-[#003864] text-white shadow-sm"
                                    }`}
                                    title={isDisabled ? "Processing in progress..." : item.tooltipTitle}
                                >
                                    <img
                                        src={item.iconSrc}
                                        alt={item.name}
                                        className={`w-4 h-4 transition-all group-hover:invert group-hover:brightness-200 ${isDisabled ? "opacity-40" : ""}`}
                                    />
                                    <span className="text-sm font-medium">{item.name}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Right Side: "More" button and its dropdown */}
                    {hiddenItems.length > 0 && (
                        <div className="relative" ref={menuRef}>
                            <button
                                onClick={() => !isProcessing && setIsMoreMenuOpen((prev) => !prev)}
                                disabled={isProcessing}
                                className={`flex items-center space-x-1 px-3 py-1 rounded ${
                                    isProcessing
                                        ? "bg-gray-400 text-gray-200 cursor-not-allowed opacity-60"
                                        : isMoreMenuActive
                                            ? "bg-white border border-gray-300 text-[#003864]"
                                            : "hover:bg-white hover:border hover:border-gray-300 hover:text-[#003864] group"
                                }`}
                                title={isProcessing ? "Processing in progress..." : "More options"}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
                                </svg>
                            </button>

                            {isMoreMenuOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border">
                                    <div className="py-1">
                                        {hiddenItems.map((item) => {
                                            const isActive = location.pathname === item.route;
                                            return (
                                                <button
                                                    key={item.name}
                                                    onClick={() => handleMenuItemClick(item)}
                                                    className={`w-full text-left flex items-center space-x-2 px-4 py-2 text-sm ${isActive
                                                        ? 'bg-gray-100 text-[#003864]'
                                                        : 'text-gray-700 hover:bg-gray-100 hover:text-[#003864]'
                                                        }`}
                                                >
                                                    <img
                                                        src={item.iconSrc}
                                                        alt={item.name}
                                                        className={`w-4 h-4 transition-all ${isActive ? "invert-[0.8] sepia-[1] hue-rotate-[190deg] brightness-[0.8] contrast-[1.2]" : ""
                                                            }`}
                                                    />
                                                    <span>{item.name}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div >

            <div className="pt-36 p-5">{children}</div>
        </>
    );
};

export default DocumentNavbar;