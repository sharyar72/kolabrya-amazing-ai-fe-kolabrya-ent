import { Box, Typography, Button, Divider, Chip, Grid, Menu, MenuItem, Tooltip as MuiTooltip, CircularProgress } from "@mui/material";
import { GetMenuItems } from "components/Menu-Items/menu-items";
import { DashboardLayout } from "layout";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { fetchHomeCases, selectCases } from "store/slices/case-slice";
import { selectError, selectLoading } from "store/slices/file-slice";
import { useAppDispatch } from "store/store-hooks";
import colors from "styles/color";
import { LuFolder, LuPlus, LuLayoutList, LuChartBar, LuArrowRight, LuSparkles, LuMic, LuFileText, LuCircleUser, LuCalendarDays, LuInfo, LuFileSearch, LuClock, LuWrench } from "react-icons/lu";
import { FiEdit } from "react-icons/fi";
import { FaRegTrashAlt } from "react-icons/fa";
import { useNavigate } from "@reach/router";
import routes from "router/routes";
import { set_case_uuid } from "store/slices/user-slice";
import DeleteCase from "pages/mainPage/deleteCase";
import { toast } from "react-toastify";
import { useAppSelector } from "store/store-hooks";

// Helper to check if a case is being processed
const isCaseProcessing = (caseItem: any) => {
    if (caseItem?.isDashboard === false) return true;
    if (caseItem?.isAi) {
        const requiredSections = caseItem?.caseQuery?.filter((section: any) => section.required);
        if (requiredSections?.length > 0) {
            return requiredSections.some((section: any) =>
                section.questions?.some((question: any) =>
                    !question.response?.answer || question.response.answer.trim() === ""
                )
            );
        }
    }
    return false;
};

const QuickActionCard = ({ title, subtitle, icon, isPrimary = false, onClick }: { title: string, subtitle: string, icon: any, isPrimary?: boolean, onClick?: (event: React.MouseEvent<HTMLElement>) => void }) => (
    <Box
        onClick={onClick}
        sx={{
            flex: 1,
            bgcolor: isPrimary ? colors.button : 'white',
            color: isPrimary ? 'white' : 'text.primary',
            p: 3,
            borderRadius: '16px',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            cursor: 'pointer',
            transition: 'transform 0.2s, box-shadow 0.2s',
            '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
            },
            minHeight: '160px',
            border: isPrimary ? 'none' : '1px solid #E5E7EB'
        }}>
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: '8px',
            bgcolor: isPrimary ? 'rgba(255, 255, 255, 0.2)' : '#F3F4F6',
            color: isPrimary ? 'white' : colors.button,
            mb: 2
        }}>
            {icon}
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>{title}</Typography>
        <Typography sx={{ opacity: isPrimary ? 0.8 : 0.6, fontSize: '0.875rem' }}>{subtitle}</Typography>
        {!isPrimary && (
            <Box sx={{ position: 'absolute', top: 20, right: 20, color: colors.button }}>
                <LuArrowRight size={20} />
            </Box>
        )}
        {isPrimary && (
            <LuPlus size={80} style={{ position: 'absolute', bottom: -10, right: -10, opacity: 0.1 }} />
        )}
    </Box>
);

const ActivityItem = ({ caseUuid, title, time, type, isProcessing, onEdit, onDelete, caseItem, userType }: { caseUuid: string, title: string, time: string, type: string, isProcessing?: boolean, onEdit: (row: any) => void, onDelete: (id: string, row: any) => void, caseItem: any, userType: string }) => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const canDelete = (userType === "assistant-user" && caseItem?.userType === 'Assistant Users') ||
        (["assistant", "admin", "user"].includes(userType));
    console.log({ caseUuid });

    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            py: 2.5,
            px: 3,
            cursor: 'pointer',
            borderBottom: '1px solid #F3F4F6',
            '&:last-child': { borderBottom: 'none' },
            '&:hover': { bgcolor: '#F9FAFB' },
            transition: 'background-color 0.2s'
        }}>
            <Box sx={{
                width: 40,
                height: 40,
                borderRadius: '8px',
                bgcolor: '#F3F4F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isProcessing ? '#94a3b8' : '#6B7280',
                mr: 2,
                position: 'relative'
            }}>
                {isProcessing ? (
                    <CircularProgress size={20} sx={{ color: colors.button }} />
                ) : (
                    <LuFileText size={20} />
                )}
            </Box>
            <Box sx={{ flex: 1 }}>
                <MuiTooltip title={isProcessing ? "Kolabrya is generating your dashboard. This may take several minutes." : ""}>
                    <Typography
                        onClick={() => {
                            if (!isProcessing) {
                                navigate(`/userDashboard/${caseUuid}`)
                                dispatch(set_case_uuid(caseUuid))
                            }
                        }}
                        sx={{
                            fontWeight: 600,
                            color: isProcessing ? '#94a3b8' : '#111827',
                            mb: 0.5,
                            cursor: isProcessing ? 'not-allowed' : 'pointer',
                            textDecoration: isProcessing ? 'none' : 'none',
                            '&:hover': {
                                color: isProcessing ? '#94a3b8' : colors.button
                            }
                        }}
                    >
                        {title}
                        {isProcessing && (
                            <Typography component="span" sx={{ ml: 1, fontSize: '0.7rem', color: colors.button, fontWeight: 700 }}>
                                (Processing...)
                            </Typography>
                        )}
                    </Typography>
                </MuiTooltip>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography sx={{ color: '#6B7280', fontSize: '0.75rem' }}>{time}</Typography>
                    <Chip
                        label={type}
                        size="small"
                        sx={{
                            height: '20px',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            bgcolor: '#F3F4F6',
                            color: colors.secondary
                        }}
                    />
                </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2 }}>
                <Box
                    onClick={(e) => { e.stopPropagation(); onEdit(caseItem); }}
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        p: 1,
                        borderRadius: '6px',
                        border: '1px solid #E5E7EB',
                        cursor: isProcessing ? 'not-allowed' : 'pointer',
                        opacity: isProcessing ? 0.5 : 1,
                        '&:hover': { bgcolor: isProcessing ? 'transparent' : '#F3F4F6' }
                    }}
                >
                    <FiEdit size={16} color={isProcessing ? "#94a3b8" : "#4B5563"} />
                </Box>
                {canDelete && (
                    <Box
                        onClick={(e) => { e.stopPropagation(); onDelete(caseUuid, caseItem); }}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            p: 1,
                            borderRadius: '6px',
                            border: '1px solid #E5E7EB',
                            cursor: isProcessing ? 'not-allowed' : 'pointer',
                            opacity: isProcessing ? 0.5 : 1,
                            '&:hover': { bgcolor: isProcessing ? 'transparent' : '#FEE2E2' }
                        }}
                    >
                        <FaRegTrashAlt size={14} color="#EF4444" />
                    </Box>
                )}
            </Box>
        </Box>
    );
}

const ToolListItem = ({ icon, title, subtitle, isNew = false, route }: { icon: any, title: string, subtitle: string, isNew?: boolean, route?: string }) => {
    const navigate = useNavigate();
    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            p: 2,
            borderRadius: '12px',
            cursor: 'pointer',
            '&:hover': { bgcolor: '#F3F4F6' },
            transition: 'background-color 0.2s'
        }}>
            <Box sx={{ color: '#6B7280' }}>{icon}</Box>
            <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography onClick={() => navigate(`${route}`)} sx={{ fontWeight: 600, fontSize: '0.9rem', color: '#374151' }}>{title}</Typography>

                </Box>
                <Typography sx={{ color: '#6B7280', fontSize: '0.75rem' }}>{subtitle}</Typography>
            </Box>
        </Box>
    );
}

const EnterpriseDashboard = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const openMenu = Boolean(anchorEl);
    const [deletedCase, setDeletedCase] = useState(false);
    const [selectedCaseId, setSelectedCaseId] = useState("");

    const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleEdit = (row: any) => {
        if (isCaseProcessing(row)) {
            toast.warning("Case is currently being processed. Please wait until processing is complete.");
            return;
        }
        navigate(`/edit-case/${row.caseUuid}`);
    };

    const handleDelete = (id: string, row: any) => {
        if (isCaseProcessing(row)) {
            toast.warning("Case is currently being processed. Please wait until processing is complete.");
            return;
        }
        setSelectedCaseId(id);
        setDeletedCase(true);
    };

    const { userType } = useAppSelector((state) => state.userReducer.value);

    const casesData = useSelector(selectCases);
    const loading = useSelector(selectLoading);
    const error = useSelector(selectError);

    useEffect(() => {
        dispatch(fetchHomeCases());
    }, [dispatch]);

    useEffect(() => {
        const intervalId = setInterval(() => {
            const hasProcessingCases = casesData?.some((c: any) => c?.isDashboard === false);
            if (hasProcessingCases) {
                dispatch(fetchHomeCases());
            }
        }, 15000);

        return () => clearInterval(intervalId);
    }, [casesData, dispatch]);

    return (
        <DashboardLayout menuItems={GetMenuItems()} heading="Investigation Dashboard">
            <Box sx={{ p: 4, maxWidth: '1400px', mx: 'auto' }}>
                {/* Header Section */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 5 }}>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: colors.secondary, mb: 1.5 }}>
                            Investigation Dashboard
                        </Typography>
                        <Typography sx={{ color: '#4B5563', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 1 }}>
                            Welcome back. You have <span style={{ color: colors.button, fontWeight: 700 }}>{casesData?.length} active cases</span> requiring attention.
                        </Typography>
                    </Box>

                    {/* Active Cases Card */}
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        bgcolor: 'white',
                        p: '20px 28px',
                        borderRadius: '16px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                        borderLeft: `5px solid ${colors.button}`,
                        gap: 2.5
                    }}>
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 52,
                            height: 52,
                            borderRadius: '50%',
                            bgcolor: '#EEF2FF',
                        }}>
                            <LuFolder size={26} color={colors.button} />
                        </Box>
                        <Box>
                            <Typography sx={{
                                color: colors.button,
                                fontSize: '0.8rem',
                                fontWeight: 800,
                                letterSpacing: '0.08em',
                                mb: 0.5
                            }}>
                                ACTIVE CASES
                            </Typography>
                            <Typography sx={{
                                color: '#111827',
                                fontSize: '1.75rem',
                                fontWeight: 800,
                                lineHeight: 1
                            }}>
                                {casesData?.length}
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                <Grid container spacing={4}>
                    {/* Main Content Area */}
                    <Grid item xs={12} lg={8.5}>
                        {/* Quick Actions */}
                        <Box sx={{ mb: 5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                                <LuSparkles color={colors.button} size={22} />
                                <Typography variant="h6" sx={{ fontWeight: 700, color: colors.secondary }}>Quick Actions</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 3 }}>
                                <QuickActionCard
                                    title="New Case"
                                    subtitle="Start a new investigation"
                                    icon={<LuPlus size={24} />}
                                    isPrimary
                                    onClick={handleMenuClick}
                                />
                                <Menu
                                    anchorEl={anchorEl}
                                    open={openMenu}
                                    onClose={handleMenuClose}
                                    elevation={0}
                                    anchorOrigin={{
                                        vertical: 'bottom',
                                        horizontal: 'right',
                                    }}
                                    transformOrigin={{
                                        vertical: 'top',
                                        horizontal: 'right',
                                    }}
                                    PaperProps={{
                                        sx: {
                                            mt: 1,
                                            borderRadius: '12px',
                                            border: '1px solid #E5E7EB',
                                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                                            minWidth: '220px',
                                            overflow: 'visible',
                                            '&:before': {
                                                content: '""',
                                                display: 'block',
                                                position: 'absolute',
                                                top: 0,
                                                right: 14,
                                                width: 10,
                                                height: 10,
                                                bgcolor: 'background.paper',
                                                transform: 'translateY(-50%) rotate(45deg)',
                                                zIndex: 0,
                                            },
                                        }
                                    }}
                                >
                                    <MenuItem
                                        onClick={() => { navigate(routes.aiCaseCreation); handleMenuClose(); }}
                                        sx={{
                                            gap: 1.5,
                                            py: 1.5,
                                            px: 2,
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            color: '#374151',
                                            '&:hover': { bgcolor: '#F3F4F6' }
                                        }}
                                    >
                                        <LuSparkles style={{ color: colors?.button, fontSize: '18px' }} /> AI Powered Case Creation
                                    </MenuItem>
                                    <MenuItem
                                        onClick={() => { navigate(routes.manualCaseCreation); handleMenuClose(); }}
                                        sx={{
                                            gap: 1.5,
                                            py: 1.5,
                                            px: 2,
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            color: '#374151',
                                            borderTop: '1px solid #f3f4f6',
                                            '&:hover': { bgcolor: '#F3F4F6' }
                                        }}
                                    >
                                        <LuFileText style={{ color: '#6366f1', fontSize: '18px' }} /> Manual Case Creation
                                    </MenuItem>
                                </Menu>
                                <QuickActionCard
                                    title="Case Library"
                                    subtitle="Browse all cases"
                                    icon={<LuLayoutList size={22} />}
                                    onClick={() => navigate(routes.caseHome)}
                                />
                                <QuickActionCard
                                    title="Analytics"
                                    subtitle="View insights"
                                    icon={<LuChartBar size={22} />}
                                    onClick={() => navigate(routes.kpiAnalytics)}
                                />
                            </Box>
                        </Box>

                        {/* Recent Activity */}
                        <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                                <LuClock color={colors.secondary} size={22} />
                                <Typography variant="h6" sx={{ fontWeight: 700, color: colors.secondary }}>Recent Activity</Typography>
                            </Box>
                            <Box sx={{
                                bgcolor: 'white',
                                borderRadius: '16px',
                                border: '1px solid #E5E7EB',
                                overflow: 'hidden'
                            }}>
                                {casesData && casesData.length > 0 ? (
                                    casesData.slice(0, 3).map((caseItem: any) => {
                                        const isProcessing = isCaseProcessing(caseItem);
                                        const activeStatus = caseItem.caseStatus?.find((s: any) => s.status)?.caseType || "Pending";
                                        const createdAtDate = new Date(caseItem.createdAt);
                                        const month = String(createdAtDate.getMonth() + 1).padStart(2, '0');
                                        const day = String(createdAtDate.getDate()).padStart(2, '0');
                                        const year = createdAtDate.getFullYear();
                                        const formattedTime = `${month}-${day}-${year}`;

                                        return (
                                            <ActivityItem
                                                key={caseItem?.caseUuid}
                                                caseUuid={caseItem?.caseUuid}
                                                title={caseItem.caseName}
                                                time={formattedTime}
                                                type={activeStatus}
                                                isProcessing={isProcessing}
                                                onEdit={handleEdit}
                                                onDelete={handleDelete}
                                                caseItem={caseItem}
                                                userType={userType}
                                            />
                                        );
                                    })
                                ) : (
                                    <Box sx={{ p: 4, textAlign: 'center' }}>
                                        <Typography color="text.secondary">No recent activity found</Typography>
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    </Grid>

                    {/* Sidebar Area */}
                    <Grid item xs={12} lg={3.5}>
                        <Box sx={{
                            bgcolor: 'white',
                            borderRadius: '20px',
                            border: '1px solid #E5E7EB',
                            p: 3,
                            height: '100%',
                            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)'
                        }}>
                            <Box sx={{ mb: 4 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                                    <LuWrench color={colors.button} size={22} />
                                    <Typography sx={{ fontWeight: 700, color: colors.secondary }}>Tools & Resources</Typography>
                                </Box>
                                <Typography sx={{ color: '#6B7280', fontSize: '0.875rem' }}>AI-powered utilities</Typography>
                            </Box>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                <ToolListItem
                                    icon={<LuFileSearch size={20} />}
                                    title="Document Enhancement"
                                    subtitle="AI-powered document analysis"
                                    route={routes.insuranceReportEdit}
                                />
                                <ToolListItem
                                    icon={<LuMic size={20} />}
                                    title="Audio Transcription"
                                    subtitle="Transcribe interview recordings"
                                    route={routes.audioTranscription}
                                />
                                <ToolListItem
                                    icon={<LuFileText size={20} />}
                                    title="Document Assistant"
                                    subtitle="Smart document organization"
                                    route={routes.externalDocument}
                                />
                                <ToolListItem
                                    icon={<LuCircleUser size={20} />}
                                    title="Interview Assistant"
                                    subtitle="Manage and conduct interviews"
                                    route={routes.meetingHistory}
                                />

                            </Box>
                        </Box>
                    </Grid>
                </Grid>
            </Box>
            {deletedCase && (
                <DeleteCase
                    id={selectedCaseId}
                    emptyId={() => setSelectedCaseId('')}
                    onClose={() => setDeletedCase(false)}
                />
            )}
        </DashboardLayout>
    );
};
export default EnterpriseDashboard;

