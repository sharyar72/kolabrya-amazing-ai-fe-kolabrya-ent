// Step 2a: Import new components for the dropdown
import { Box, Button, TextField, FormControl, Select, MenuItem } from '@mui/material';
import Table from 'components/common/table/table';
import React, { useEffect, useState, useMemo } from 'react';

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { useNavigate } from '@reach/router';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import { RoomService } from 'services/roomservice';
import { downloadMeeting } from 'store/features/example/historyAction';
import { useAppDispatch } from 'store/store-hooks';
import routes from 'router/routes';
import Input from 'components/form/Input';
import { formatDateForUI } from 'utils/common';

interface InterviewFormProps {
  onOpen: () => void,
  caseData: any[],
  caseUuid: string,
  setSingleCase: (data: any) => void,
  getInterviewData: () => void,
  setLoader: (value: boolean) => void,
}

const InterviewMain: React.FC<InterviewFormProps> = ({ setLoader, onOpen, caseData, caseUuid, setSingleCase, getInterviewData }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [filterName, setFilterName] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterDate, setFilterDate] = useState('');

  const startInterview = async (data: any) => {
    try {
      setLoading(true);
      let response = await RoomService.createRoom(
        data.title,
        data.interviewLink,
        data.otherContext,
        data.agenda,
        undefined,
        new Date().toDateString(),
        new Date().toTimeString(),
        data.requestUuid
      );
      if (response.status === 200) {
        setLoading(false);
        if (response.data) {
          navigate(`/room/${response.data?.body?.id}/${true}`);
        }
      }
      if (response.status === 400) {
        toast.error("Failed to create room.");
      }
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "An error occurred while starting the interview.");
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkCases = () => {
      const hasFalseDashboard = caseData?.length && caseData?.some((caseItem: any) =>
        ((caseItem?.isEnhanced === 0 && caseItem?.transcriptStatus === 0) || caseItem?.botStatus === 2)
      );

      if (hasFalseDashboard) {
        setLoader(true);
        getInterviewData();

        setTimeout(() => {
          setLoader(false);
        }, 3000);
      }
    };

    const intervalId = setInterval(() => {
      checkCases();
    }, 15000);

    return () => clearInterval(intervalId);
  }, [caseData, getInterviewData, setLoader]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();

      caseData.forEach((interview: any) => {
        if (interview.interviewDate) {
          const interviewDateTime = new Date(interview.interviewDate);
          const timeDifference = now.getTime() - interviewDateTime.getTime();
          const oneMinute = 60 * 1000;

          const withinOneMinuteAfter = timeDifference >= oneMinute && timeDifference <= oneMinute + 10000;

          if (withinOneMinuteAfter) {
            setLoader(true)
            getInterviewData();

            setTimeout(() => {
              setLoader(false);
            }, 3000);
          }
        }
      });
    }, 10000);

    return () => clearInterval(interval);
  }, [caseData, getInterviewData, loading]);

  const deleteInterview = async (requestUuid: string) => {
    setDeleteLoading(true);
    try {
      const response = await HttpService.CoreApiPost('case-interview/delete-interview', {
        caseUuid,
        requestUuid
      });
      setDeleteLoading(false);
      toast.success(response?.data?.body?.message);
      getInterviewData();
    } catch (error: any) {
      toast.error(error?.response?.data?.message);
      setDeleteLoading(false);
    }
  };

  const downloadTranscript = async (botId: string) => {
    dispatch(downloadMeeting(botId))
      .then((response: any) => {
        if (response.code === 200) {
          navigate(`${import.meta.env.VITE_CORE_BASE_VIDEO_URL}/transcription/${response?.body?.fileName}`);
        }
      })
      .catch((err: any) => {
        console.error("Error downloading transcript:", err);
        toast.error("Error downloading transcript.");
      });
  };

  const uniqueInterviewTypes = useMemo(() => {
    if (!caseData) return [];
    const types = new Set(caseData.map(item => item.interviewType).filter(Boolean));
    return Array.from(types);
  }, [caseData]);

  const filteredData = useMemo(() => {
    let data = caseData || [];

    if (filterName) {
      data = data.filter((item) =>
        item.interviewName?.toLowerCase().includes(filterName.toLowerCase())
      );
    }

    if (filterType) {
      data = data.filter((item) =>
        item.interviewType === filterType
      );
    }

    if (filterDate) {
      data = data.filter((item) => {
        if (!item.interviewDate) return false;
        const itemDate = new Date(item.interviewDate).toISOString().split('T')[0];
        return itemDate === filterDate;
      });
    }

    return data;
  }, [caseData, filterName, filterType, filterDate]);

  const columns = [
    {
      accessor: 'interviewName',
      label: <span className="text-sm font-semibold">Name</span>,
      header: 'Name',
      cell: (row: any) => (
        <a
          onClick={async (e) => {
            e.preventDefault();

            if (row?.botStatus === 1) return;

            if (row?.botStatus === 2) {
              try {
                const response = (row?.botId);
                if (response) {
                  navigate(`/room/${response}/true`);
                }
              } catch (error) {
                console.error("Error fetching interview ID:", error);
              }
            }

            if (row?.botStatus === 3) {
              navigate(`${routes.caseHistory?.replace(':requestUuid', row?.requestUuid)}`);
            }
          }}
          aria-disabled={row?.botStatus === 1}
          tabIndex={row?.botStatus === 1 ? -1 : 0}
          className={`text-xs underline ${row?.botStatus === 1 ? 'text-gray-600 cursor-not-allowed' : 'text-blue-500 cursor-pointer'
            }`}
        >
          {row.interviewName}
        </a>
      ),
    },
    {
      accessor: 'interviewType',
      label: <span className="text-sm font-semibold">Type</span>,
      header: 'Type',
      cell: (row: any) => <span className="text-xs">{row.interviewType}</span>,
    },
    {
      accessor: 'interviewRole',
      label: <span className="text-sm font-semibold">Role</span>,
      header: 'Role',
      cell: (row: any) => <span className="text-xs">{row.interviewRole}</span>,
    },
    {
      accessor: 'interviewDate',
      label: <span className="text-sm font-semibold">Date</span>,
      header: 'Date',
      cell: (row: any) => {
        const interviewDate = row.interviewDate ? new Date(row.interviewDate) : null;
        return (
          <span className="text-xs">
            {interviewDate ? formatDateForUI(interviewDate) : ''}
          </span>
        );
      },
    },
    {
      accessor: 'interviewTime',
      label: <span className="text-sm font-semibold">Time</span>,
      header: 'Time',
      cell: (row: any) => {
        const interviewDate = row.interviewDate ? new Date(row.interviewDate) : null;
        return (
          <span className="text-xs">
            {interviewDate ? interviewDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
          </span>
        );
      },
    },
    {
      accessor: 'actions',
      label: <span className="text-sm font-semibold">Actions</span>,
      header: 'Actions',
      cell: (row: any) => (
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            disabled={row?.botStatus !== 1}
            onClick={() => setSingleCase(row)}
            className={`${row?.botStatus === 1 ? "bg-yellow-400 px-3 py-1 rounded hover:bg-yellow-500 transition" : "bg-gray-400 text-white px-3 py-1 rounded cursor-not-allowed"}`}
          >
            Edit
          </button>
          <button
            disabled={deleteLoading}
            onClick={() => deleteInterview(row?.requestUuid)}
            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
          >
            Delete
          </button>
          {row?.interviewDate ? null : (
            <button
              disabled={loading || row?.botId}
              onClick={() => startInterview(row)}
              className={`${!(row?.botId || loading)
                ? "bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition"
                : "bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500 cursor-not-allowed"}`}
            >
              {!loading ? "Start Interview" : "Starting"}
            </button>
          )}
        </div>
      ),
    },
    {
      accessor: 'download',
      label: <span className="text-sm font-semibold">Download</span>,
      header: 'Download',
      cell: (row: any) => (
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => downloadTranscript(row?.botId)}
            disabled={row?.isEnhanced !== 1}
            className={`px-3 py-1 rounded transition ${row?.isEnhanced === 1
              ? "bg-blue-500 text-white hover:bg-blue-600"
              : "bg-gray-400 text-white hover:bg-gray-500 cursor-not-allowed"
              }`}
          >
            Transcript
          </button>
        </div>
      ),
    }
  ];

  return (
    <Box>
      {/* Header with Button + Filters */}
      <Box className="flex flex-col md:flex-row md:justify-between md:items-center gap-3  mb-5">
        <Button
          onClick={onOpen}
          sx={{
            color: "#fff",
            bgcolor: "#0090FF",
            px: 2.5,
            py: 1,
            borderRadius: "6px",
            fontSize: "0.875rem",
            textTransform: "none",
            boxShadow: "0px 2px 6px rgba(0,0,0,0.1)",
            "&:hover": {
              bgcolor: "#0077E6",
            },
          }}
        >
          <AddOutlinedIcon sx={{ fontSize: "18px", mr: 0.5 }} /> Add Interview
        </Button>

        {/* Filters */}
        <Box className="flex flex-col sm:flex-row gap-3 items-center">
          {/* Filter by Name */}
          <Input
            name=''
            placeholder="Interview Name"
            size="small"
            value={filterName}
            className='!outline-none'
            onChange={(e) => setFilterName(e.target.value)}
            sx={{
              minWidth: 160,
              "& .MuiInputBase-root": {
                borderRadius: "6px",
              },
            }}
          />

          {/* Filter by Type */}
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <Select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              displayEmpty
              sx={{
                borderRadius: "6px",
                fontSize: "0.875rem",
                outline: "none",
                border: "none"
              }}
              renderValue={(selected) => {
                if (!selected) {
                  return <span style={{ color: "#999" }}>Type</span>;
                }
                return selected;
              }}
            >
              <MenuItem value="">All Types</MenuItem>
              {uniqueInterviewTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Filter by Date */}
          <Input
            name=''
            type="date"
            mask="99-99-9999"
            placeholder="mm-dd-yyyy"
            size="small"
            value={filterDate}
            onChange={(e) => setFilterDate((e as any).target.value)}
            sx={{
              minWidth: 140,
              "& .MuiInputBase-root": {
                borderRadius: "8px",
              },
            }}

          />
        </Box>
      </Box>

      {/* Table */}
      <Box className="overflow-x-auto">
        <Table data={filteredData} columns={columns} />
      </Box>
    </Box>
  );
};

export default InterviewMain;
