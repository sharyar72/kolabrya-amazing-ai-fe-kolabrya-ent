import React, { useEffect, useMemo } from 'react';
import { Box, Typography, Grid, Paper, useTheme, CircularProgress } from "@mui/material";
import { DashboardLayout } from "layout";
import { GetMenuItems } from "components/Menu-Items/menu-items";
import { Chart } from "react-google-charts";
import colors from "styles/color";
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AssignmentIcon from '@mui/icons-material/Assignment';
import GroupsIcon from '@mui/icons-material/Groups';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SettingsIcon from '@mui/icons-material/Settings';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { Button as MuiButton } from "@mui/material";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { fetchCases, selectCases, selectLoading } from "store/slices/case-slice";

const KpiAnalytics = () => {
    const theme = useTheme();
    const dispatch = useAppDispatch();
    const cases = useAppSelector(selectCases);
    const loading = useAppSelector(selectLoading);
    const [selectedQuarter, setSelectedQuarter] = React.useState('Q2');

    useEffect(() => {
        dispatch(fetchCases());
    }, [dispatch]);

    // Calculate Real Data from Cases
    const statsData = useMemo(() => {
        if (!Array.isArray(cases)) {
            return {
                total: 0,
                opened: 0,
                closed: 0,
                activeStatusData: [["Status", "Count"]],
                caseTrendData: [["Month", "Cases Created"]],
                taxonomyData: [["Type", "Count", { role: "style" }]]
            };
        }
        const total = cases.length || 0;
        const opened = cases.filter(c =>
            c?.caseStatus?.some(s => s?.caseType === "Initial Assessment" && s?.status === true)
        ).length || 0;
        const closed = cases.filter(c =>
            c?.caseStatus?.some(s => s?.caseType === "Closed" && s?.status === true)
        ).length || 0;

        // Calculate status distribution for chart
        const statusCounts: Record<string, number> = {};
        cases.forEach(c => {
            if (!c) return;
            // Find the "current" status (the last status that is true)
            const activeStatus = [...(Array.isArray(c?.caseStatus) ? c.caseStatus : [])].reverse().find(s => s?.status);
            if (activeStatus?.caseType) {
                statusCounts[activeStatus.caseType] = (statusCounts[activeStatus.caseType] || 0) + 1;
            }
        });

        const activeStatusData = [
            ["Status", "Count"],
            ...Object.entries(statusCounts).map(([type, count]) => [type, count])
        ];

        // Calculate Monthly Trends
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthlyCounts: Record<string, number> = {};

        // Initialize last 6 months (or just current year)
        const currentYear = new Date().getFullYear();
        for (let i = 0; i < 12; i++) {
            monthlyCounts[monthNames[i]] = 0;
        }

        cases.forEach(c => {
            if (!c?.createdAt) return;
            const date = new Date(c.createdAt);
            if (!isNaN(date.getTime())) {
                const month = monthNames[date.getMonth()];
                monthlyCounts[month]++;
            }
        });

        const caseTrendData = [
            ["Month", "Cases Created"],
            ...monthNames.map(m => [m, monthlyCounts[m]])
        ];

        // Calculate Taxonomy Breakdown (caseType)
        const taxonomyCounts: Record<string, number> = {};
        cases.forEach(c => {
            const type = c?.caseType || "Unclassified";
            taxonomyCounts[type] = (taxonomyCounts[type] || 0) + 1;
        });

        const taxonomyData = [
            ["Type", "Count", { role: "style" }],
            ...Object.entries(taxonomyCounts)
                .sort((a, b) => b[1] - a[1]) // Sort by count descending
                .map(([type, count], index) => {
                    // Create a gradient of blues/darks like the image
                    const colors = ['#101828', '#2D4396', '#4475F2', '#475467', '#98A2B3', '#F2F4F7'];
                    return [type, count, colors[index % colors.length]];
                })
        ];

        return { total, opened, closed, activeStatusData, caseTrendData, taxonomyData };
    }, [cases]);

    const caseStatusData = statsData.activeStatusData.length > 1
        ? statsData.activeStatusData
        : [["Status", "Count"], ["No Data", 1]];

    const taxonomyData = statsData.taxonomyData.length > 1
        ? statsData.taxonomyData
        : [["Type", "Count", { role: "style" }], ["No Data", 0, "#F2F4F7"]];

    const caseStatusOptions = {
        title: "Current Case Status Distribution",
        pieHole: 0.4,
        is3D: false,
        colors: ["#101828", "#2D4396", "#4475F2", "#7198F8", "#93C5FD", "#BFDBFE"],
        chartArea: { width: '90%', height: '80%' },
        legend: { position: 'bottom' },
        backgroundColor: 'transparent',
    };

    const caseTrendData = statsData.caseTrendData;

    const caseTrendOptions = {
        title: "Monthly Case Volume",
        curveType: "function",
        legend: { position: "none" },
        colors: [colors.secondary],
        vAxis: { minValue: 0 },
        chartArea: { width: '85%', height: '70%' },
        backgroundColor: 'transparent',
    };

    const taxonomyOptions = {
        title: "CASE TAXONOMY BREAKDOWN",
        subtitle: "Distribution by specific allegation type",
        hAxis: { minValue: 0, gridlines: { color: 'transparent' } },
        vAxis: { title: "" },
        legend: { position: 'none' },
        chartArea: { width: '60%', height: '80%' },
        backgroundColor: 'transparent',
        bar: { groupWidth: "50%" },
    };

    const userActivityData = [
        ["Day", "Interactions"],
        ["Mon", 120],
        ["Tue", 150],
        ["Wed", 180],
        ["Thu", 140],
        ["Fri", 200],
        ["Sat", 80],
        ["Sun", 50],
    ];

    const userActivityOptions = {
        title: "Weekly User Interactions",
        chartArea: { width: "70%", height: "70%" },
        hAxis: { title: "Total Interactions", minValue: 0 },
        vAxis: { title: "Day" },
        colors: ["#64B5F6"],
        backgroundColor: 'transparent',
    };

    const stats = [
        { label: "Total Cases", value: statsData?.total?.toString(), icon: <AssignmentIcon />, color: colors.secondary },
        { label: "Cases Opened", value: statsData?.opened?.toString(), icon: <GroupsIcon />, color: "#81C784" },
        { label: "Cases Closed", value: statsData?.closed?.toString(), icon: <TrendingUpIcon />, color: "#64B5F6" },

    ];

    return (
        <DashboardLayout menuItems={GetMenuItems()} heading="KPI & Analytics">
            <Box sx={{ p: 4, height: '85vh', overflowY: 'auto', bgcolor: '#F9FAFB' }}>
                {/* Header Section */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
                    <Box>
                        <Typography sx={{ fontSize: '1.5rem', fontWeight: 700, color: '#101828' }}>
                            Case Content Analytics
                        </Typography>
                        <Typography sx={{ color: '#667085', fontSize: '0.9rem', mt: 0.5 }}>
                            Analysis of allegation types, root causes, and incident nature.
                        </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        {/* Quarter Selector */}
                        <Box sx={{
                            display: 'flex',
                            bgcolor: '#fff',
                            border: '1px solid #D0D5DD',
                            borderRadius: '8px',
                            p: 0.5,
                            boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)'
                        }}>
                            {['Q1', 'Q2', 'Q3', 'Q4'].map((q) => (
                                <Box
                                    key={q}
                                    onClick={() => setSelectedQuarter(q)}
                                    sx={{
                                        px: 2,
                                        py: 0.75,
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontSize: '0.875rem',
                                        fontWeight: 600,
                                        color: selectedQuarter === q ? '#344054' : '#667085',
                                        bgcolor: selectedQuarter === q ? '#F2F4F7' : 'transparent',
                                        transition: 'all 0.2s',
                                        '&:hover': {
                                            bgcolor: selectedQuarter === q ? '#F2F4F7' : '#F9FAFB'
                                        }
                                    }}
                                >
                                    {q}
                                </Box>
                            ))}
                        </Box>

                        {/* View Options Button */}
                        <MuiButton
                            variant="outlined"
                            startIcon={<SettingsIcon sx={{ fontSize: '1.2rem !important' }} />}
                            sx={{
                                textTransform: 'none',
                                color: '#344054',
                                borderColor: '#D0D5DD',
                                borderRadius: '8px',
                                fontWeight: 600,
                                px: 2,
                                py: 1,
                                bgcolor: '#fff',
                                boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)',
                                '&:hover': {
                                    borderColor: '#D0D5DD',
                                    bgcolor: '#F9FAFB'
                                }
                            }}
                        >
                            View Options
                        </MuiButton>

                        {/* Export Button */}
                        <MuiButton
                            variant="contained"
                            startIcon={<FileDownloadIcon sx={{ fontSize: '1.2rem !important' }} />}
                            sx={{
                                textTransform: 'none',
                                bgcolor: '#101828',
                                color: '#fff',
                                borderRadius: '8px',
                                fontWeight: 600,
                                px: 2,
                                py: 1,
                                boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)',
                                '&:hover': {
                                    bgcolor: '#1D2939'
                                }
                            }}
                        >
                            Export
                        </MuiButton>
                    </Box>
                </Box>

                {loading && (!cases || cases.length === 0) ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        {/* Stats Summary Area */}
                        <Grid container spacing={3} sx={{ mb: 4 }}>
                            {stats.map((stat, index) => (
                                <Grid item xs={12} sm={6} md={4} key={index}>
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 3,
                                            borderRadius: "12px",
                                            border: '1px solid #EAECF0',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 2,
                                            boxShadow: '0 1px 3px rgba(16, 24, 40, 0.1)',
                                        }}
                                    >
                                        <Box sx={{
                                            p: 1.5,
                                            borderRadius: '10px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            bgcolor: `${stat.color}15`,
                                            color: stat.color
                                        }}>
                                            {stat.icon}
                                        </Box>
                                        <Box>
                                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                                {stat.label}
                                            </Typography>
                                            <Typography variant="h5" sx={{ fontWeight: 700, color: '#101828' }}>
                                                {stat.value}
                                            </Typography>
                                        </Box>
                                    </Paper>
                                </Grid>
                            ))}
                        </Grid>

                        {/* Main Charts Area */}
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={8}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 3,
                                        borderRadius: "12px",
                                        border: '1px solid #EAECF0',
                                        height: '500px',
                                        boxShadow: '0 1px 3px rgba(16, 24, 40, 0.1)',
                                    }}
                                >
                                    <Box sx={{ mb: 2 }}>
                                        <Typography sx={{ fontWeight: 700, color: '#101828', fontSize: '1rem' }}>
                                            CASE TAXONOMY BREAKDOWN
                                        </Typography>
                                        <Typography sx={{ color: '#667085', fontSize: '0.8rem' }}>
                                            Distribution by specific allegation type
                                        </Typography>
                                    </Box>
                                    <Chart
                                        chartType="BarChart"
                                        data={taxonomyData}
                                        options={taxonomyOptions}
                                        width={"100%"}
                                        height={"400px"}
                                    />
                                </Paper>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 3,
                                        borderRadius: "12px",
                                        border: '1px solid #EAECF0',
                                        height: '500px',
                                        boxShadow: '0 1px 3px rgba(16, 24, 40, 0.1)',
                                    }}
                                >
                                    <Chart
                                        chartType="PieChart"
                                        data={caseStatusData}
                                        options={caseStatusOptions}
                                        width={"100%"}
                                        height={"450px"}
                                    />
                                </Paper>
                            </Grid>

                        </Grid>
                    </>
                )}
            </Box>
        </DashboardLayout>
    );
};

export default KpiAnalytics;
