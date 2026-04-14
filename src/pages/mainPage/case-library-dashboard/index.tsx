import { Box, Typography, Button } from '@mui/material';
import { useNavigate, useParams } from '@reach/router';
import Accordion from 'components/common/Accordian/AccordianComponent';
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards';
import Loader from 'components/common/Loader/loader';
import TimelineGraph from 'components/common/TimelineGraph/timeline-graph';
import UserInput from 'components/userInput/userInput';
import { DashboardLayout } from 'layout';
import React, { useEffect, useState } from 'react';
import { HttpService } from 'services/httpservice';
import colors from 'styles/color';
import ReactMarkdown from 'react-markdown';
import GenerateReport from '../generate-report';
import { formatDateForUI } from 'utils/common';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import { setLibraryCase } from 'store/slices/file-slice';
import { GetDashboardMenuItems } from 'components/Menu-Items/menu-items';
import DocumentNavbar from 'layout/CaseLibraryDashboard';
import { set_case_name } from 'store/slices/user-slice';
import { MdOutlineDescription } from 'react-icons/md';
const CaseLibraryDashboard = () => {
  const libraryName = useAppSelector(state => state.files.libraryCase);
  const dispatch = useAppDispatch();
  const { id } = useParams();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<any>();
  const [dashboardLoader, setDashboardLoader] = useState(false);
  const [timeLineData, setTimelineData] = useState<any>([]);
  const [selectedTextFieldIndex, setSelectedTextFieldIndex] = useState(0);
  const [selectedTableDataIndex, setSelectedTableDataIndex] = useState(0);
  const [viewReport, setViewReport] = useState(false);

  const getData = async (id: string) => {
    setDashboardLoader(true);
    try {
      const response = await HttpService.CoreApiPostWithoutBody(
        `case-dashboard-map/get/${id}?group=${true}`
      );

      setDashboardLoader(false);
      setDashboardData(response?.data?.body);
      // setDashboardData(data);
      const timelineData = response?.data?.body?.dashboardData?.timelineLinegraph?.graphData || [];
      setTimelineData(timelineData);
    } catch (error) {
      setDashboardLoader(false);
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    getData(id);
  }, [id]);

  useEffect(() => {
    if (dashboardData) {
      const firstTextFieldWithData = textFieldData.findIndex(item =>
        item?.data?.graphData &&
        (Array.isArray(item.data.graphData) ? item.data.graphData.length > 0 : String(item.data.graphData).trim() !== '')
      );
      setSelectedTextFieldIndex(firstTextFieldWithData !== -1 ? firstTextFieldWithData : 0);

      const firstTableWithData = tableData.findIndex(item =>
        item?.data?.graphData &&
        (Array.isArray(item.data.graphData) ? item.data.graphData.length > 0 : String(item.data.graphData).trim() !== '')
      );
      setSelectedTableDataIndex(firstTableWithData !== -1 ? firstTableWithData : 0);
    }
  }, [dashboardData]);

  const textFieldData = [
    {
      data: dashboardData?.dashboardData?.mandateSummary,
      background: "#ffffff",
    },
    {
      data: dashboardData?.dashboardData?.additionalDetails,
      background: "#ffffff",
    },
    // Add more dynamic items if needed
  ];

  const tableData = [
    {
      data: dashboardData?.dashboardData?.allegationTable,
      background: "#f8f9fa",
      isInput: true,
    },
    {
      data: dashboardData?.dashboardData?.complainantTable,
      background: "#f8f9fa",
      isInput: true,
    },
    {
      data: dashboardData?.dashboardData?.respondentTable,
      background: "#f8f9fa",
      isInput: true,
    },
    {
      data: dashboardData?.dashboardData?.witnessTable,
      background: "#f8f9fa",
      isInput: true,
    },

  ];
  useEffect(() => {
    if (dashboardData?.caseName) {
      dispatch(set_case_name(dashboardData?.caseName))
    }
  }, [dashboardData])
  const handleReportEdit = () => {
    setViewReport(true);
  };

  const handleAnalysisComponent = () => {
    if (libraryName?.[0]?.caseUuid) {
      if (libraryName[0]?.caseUuid !== id) {
        dispatch(setLibraryCase([]));
      }
    }
    navigate('/workplaceInvestigation');
  };

  return (
    <>
      <DocumentNavbar menuItems={GetDashboardMenuItems(id)}>
        <Box>
          {dashboardData && Object.values(dashboardData).some(val => val !== "" && val !== null && val !== undefined) && (
            <Accordion
              open={true}
              title="Basic Case Information"
              icon={<MdOutlineDescription />}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-8">
                {[
                  { label: "Case Name", value: dashboardData?.caseName },
                  { label: "Case Number", value: dashboardData?.caseNumber },
                  { label: "Location", value: dashboardData?.location },
                  { label: "Department", value: dashboardData?.department },
                  { label: "Case Type", value: dashboardData?.caseType },
                  {
                    label: "Date Reported",
                    value: (dashboardData?.dateReported || dashboardData?.dateReceived || dashboardData?.dashboardData?.dateReported)
                      ? (() => {
                        const rawDate = dashboardData?.dateReported || dashboardData?.dateReceived || dashboardData?.dashboardData?.dateReported;
                        return formatDateForUI(rawDate);
                      })()
                      : null
                  },
                  { label: "Intake Method", value: dashboardData?.intakeMethod }
                ]
                  .filter(item => item.value && item.value !== "" && item.value !== '—')
                  .map((item, idx) => (
                    <div key={idx} className="group">
                      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2 transition-colors group-hover:text-blue-500">
                        {item?.label}
                      </p>
                      <p className="text-[15px] font-semibold text-[#334155] leading-snug break-words">
                        {item?.value}
                      </p>
                    </div>
                  ))}
              </div>
            </Accordion>
          )}

          {/* Conditionally Render Timeline Graph Accordion */}
          {timeLineData && timeLineData.length > 0 && (
            <Accordion open={true} title="Timeline Graph">
              <TimelineGraph data={timeLineData} />
            </Accordion>
          )}

          <Box className="grid grid-cols-1 gap-6 p-5">
            {/* Conditionally Render Text Field Data Section */}
            {textFieldData.some(item =>
              item.data?.graphData &&
              (Array.isArray(item.data.graphData) ? item.data.graphData.length > 0 : String(item.data.graphData).trim() !== '')
            ) && (
                <Box>
                  {textFieldData.map((item, index) =>
                    item?.data?.graphName && item?.data?.graphData &&
                      (Array.isArray(item.data.graphData) ? item.data.graphData.length > 0 : String(item.data.graphData).trim() !== '') ? (
                      <Button
                        key={index}
                        onClick={() => setSelectedTextFieldIndex(index)}
                        variant={selectedTextFieldIndex === index ? "contained" : "outlined"}
                        sx={{
                          margin: "8px",
                          background: selectedTextFieldIndex === index ? colors.secondary : "#ffffff",
                        }}
                      >
                        {item.data.graphName}
                      </Button>
                    ) : null
                  )}
                  <Box sx={{ marginTop: "20px" }}>
                    {textFieldData[selectedTextFieldIndex]?.data?.graphData ? (
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          width: "100%",
                          padding: "16px",
                          margin: "0 auto",
                          background: textFieldData[selectedTextFieldIndex]?.background,
                          borderRadius: "8px",
                          boxShadow: "0 4px 12px rgba(0, 56, 100, 0.1)",
                          transition: "transform 0.3s ease, box-shadow 0.3s ease",
                          "&:hover": {
                            boxShadow: "0 8px 20px rgba(0, 56, 100, 0.2)",
                            transform: "scale(1.02)",
                          },
                          overflow: "hidden",
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: "14px",
                            color: "#4f4f4f",
                            lineHeight: "1.6",
                            fontWeight: "400",
                            padding: "8px 0",
                            transition: "color 0.3s ease",
                            "&:hover": {
                              color: "#333333",
                            },
                          }}
                        >
                          <ReactMarkdown>
                            {typeof textFieldData?.[selectedTextFieldIndex]?.data?.graphData === "string" &&
                              textFieldData?.[selectedTextFieldIndex]?.data?.graphData?.length > 0
                              ? textFieldData[selectedTextFieldIndex].data.graphData.replace(/\n\n/g, "\n")
                              : ""}
                          </ReactMarkdown>
                        </Typography>
                      </Box>
                    ) : (
                      <Typography
                        sx={{
                          fontSize: "16px",
                          color: "#888",
                          fontWeight: "400",
                          textAlign: "center",
                          padding: "16px",
                        }}
                      >
                        No data found
                      </Typography>
                    )}
                  </Box>
                </Box>
              )}

            {/* Conditionally Render Table Data Section */}
            {tableData.some(item =>
              item.data?.graphData &&
              (Array.isArray(item.data.graphData) ? item.data.graphData.length > 0 : String(item.data.graphData).trim() !== '')
            ) && (
                <Box>
                  {tableData.map((item, index) =>
                    item?.data?.graphName && item?.data?.graphData &&
                      (Array.isArray(item.data.graphData) ? item.data.graphData.length > 0 : String(item.data.graphData).trim() !== '') ? (
                      <Button
                        key={index}
                        onClick={() => setSelectedTableDataIndex(index)}
                        variant={selectedTableDataIndex === index ? "contained" : "outlined"}
                        sx={{
                          margin: "8px",
                          background:
                            selectedTableDataIndex === index ? colors.secondary : "#ffffff",
                        }}
                      >
                        {item.data.graphName}
                      </Button>
                    ) : null
                  )}
                  <Box sx={{ marginTop: "16px" }}>
                    {tableData[selectedTableDataIndex]?.data?.graphData ? (
                      <UserInput userInput={tableData[selectedTableDataIndex].data.graphData} />
                    ) : (
                      <Typography
                        sx={{
                          fontSize: "16px",
                          color: "#888",
                          fontWeight: "400",
                          textAlign: "center",
                          padding: "16px",
                        }}
                      >
                        No data available
                      </Typography>
                    )}
                  </Box>
                </Box>
              )}
          </Box>

          {viewReport && (
            <GenerateReport
              caseUuid={id}
              viewReport={viewReport}
              onClose={() => setViewReport(false)}
            />
          )}
        </Box>
      </DocumentNavbar>
    </>
  );


};

export default CaseLibraryDashboard;
