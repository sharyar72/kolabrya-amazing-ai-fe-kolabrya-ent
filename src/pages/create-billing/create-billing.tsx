import { Box, MenuItem, Select, FormControl } from '@mui/material'
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards'
import Table from 'components/common/table/table'
import { GetMenuItems } from 'components/Menu-Items/menu-items'
import { DashboardLayout } from 'layout'
import React, { useEffect, useState } from 'react'
import { HttpService } from 'services/httpservice'

// --- 1. Date Calculation Logic ---
const calculateDateRange = (type: 'current' | 'previous') => {
    const now = new Date();
    // Set to first day of the current month
    let targetDate = new Date(now.getFullYear(), now.getMonth(), 1);

    // If 'previous', subtract one month
    if (type === 'previous') {
        targetDate.setMonth(targetDate.getMonth() - 1);
    }

    const year = targetDate.getFullYear();
    const month = targetDate.getMonth();

    // First day of the month
    const firstDay = new Date(year, month, 1);
    // Last day of the month (0th day of next month gives last day of current)
    const lastDay = new Date(year, month + 1, 0);

    // Helper to format Date as YYYY-MM-DD strictly
    const formatDate = (date: Date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    return {
        startDate: formatDate(firstDay),
        endDate: formatDate(lastDay),
        monthName: firstDay.toLocaleString('default', { month: 'long' }),
        year: year
    };
};

const columns = [
    {
        accessor: 'fileName',
        label: 'Document Name',
        header: 'Document Name',
    },
    {
        accessor: 'createdAt',
        label: 'Date Processed',
        header: 'Date Processed',
    },
    {
        accessor: 'pageCount',
        label: 'Pages',
        header: 'Pages',
    },
    {
        accessor: 'cost',
        label: 'Cost',
        header: 'Cost',
        cell: (row: any) => <p>${row?.cost}</p>
    },
]

const CreateBilling = () => {
    const [data, setData] = useState<any>();
    
    // Default to 'current' month
    const [filterType, setFilterType] = useState<'current' | 'previous'>('current');
    const [dateRange, setDateRange] = useState(calculateDateRange('current'));

    // --- 2. API Call with Query Parameters ---
    const getData = async (start: string, end: string) => {
        try {
            // This constructs: inc-case/invoice?startDate=2025-11-01&endDate=2025-11-30
            const url = `inc-case/invoice?startDate=${start}&endDate=${end}`;
            console.log("Fetching URL:", url); // For debugging
            
            const res = await HttpService.CoreApiGet(url);
            setData(res?.data?.body);
        } catch (error) {
            console.error("Error fetching billing data:", error);
        }
    }

    // --- 3. Handle Dropdown Change ---
    const handleFilterChange = (e: any) => {
        const selectedValue = e.target.value;
        setFilterType(selectedValue);
        
        // Update dates, which will trigger the useEffect
        const newDates = calculateDateRange(selectedValue);
        setDateRange(newDates);
    };

    // --- 4. Effect to call API when dates change ---
    useEffect(() => {
        if (dateRange.startDate && dateRange.endDate) {
            getData(dateRange.startDate, dateRange.endDate);
        }
    }, [dateRange]);

    return (
        <DashboardLayout menuItems={GetMenuItems()}>
            <DashboardLayoutCard title='Billing'>
                <Box>
                    <p className='text-xl font-semibold '>Client Billing</p>
                    <p className='text-[#4A5565] mt-2'>Review pages processed and generate client invoices</p>

                    <div className="p-6 bg-gray-50 text-gray-800 mt-5 rounded-md shadow-sm">
                        
                        {/* --- Header: Dates (Left) & Dropdown (Right) --- */}
                        <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-6 pb-4 border-b border-gray-200">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Billing Summary</h2>
                                {/* Shows: November 2025 */}
                                <p className="text-sm text-gray-500 mt-1 font-medium">
                                    {dateRange.monthName} {dateRange.year}
                                </p>
                                {/* Shows: 2025-11-01 to 2025-11-30 */}
                                <p className="text-xs text-gray-400">
                                    {dateRange.startDate} to {dateRange.endDate}
                                </p>
                            </div>

                            <div className="mt-4 md:mt-0 min-w-[180px]">
                                <FormControl fullWidth size="small">
                                    <Select
                                        value={filterType}
                                        onChange={handleFilterChange}
                                        displayEmpty
                                        className="bg-white"
                                    >
                                        <MenuItem value="current">Current Month</MenuItem>
                                        <MenuItem value="previous">Previous Month</MenuItem>
                                    </Select>
                                </FormControl>
                            </div>
                        </div>

                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                            <div className=" shadow rounded-xl p-4 bg-[#EFF6FF] border border-[#BEDBFF]">
                                <p className="text-sm">Total Pages Processed</p>
                                <h3 className="text-2xl font-bold">{data?.billSummary?.totalPagesProcessed || 0}</h3>
                            </div>

                            <div className="bg-[#F9FAFB] border border-[#E5E7EB] shadow rounded-xl p-4">
                                <p className="text-sm">Rate per Page</p>
                                <h3 className="text-2xl font-bold">${data?.billSummary?.ratePerPage?.toFixed(2) || '0.00'}</h3>
                            </div>

                            <div className="text-center shadow rounded-xl bg-[#F0FDF4] border border-[#B9F8CF] p-4 ">
                                <p className="text-sm">Total Cost to Date</p>
                                <h3 className="text-2xl font-bold text-[#0068B4]">${data?.billSummary?.totalCostToDate?.toFixed(2) || '0.00'}</h3>
                            </div>
                        </div>

                        {/* Documents Table */}
                        <div className="bg-white shadow rounded-xl p-4">
                            <h3 className="text-lg font-semibold mb-4">Documents Processed</h3>
                            <Table columns={columns} data={data?.documentsProcessed || []} />
                        </div>
                    </div>

                </Box>
            </DashboardLayoutCard>
        </DashboardLayout>
    )
}

export default CreateBilling