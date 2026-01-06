import { useEffect, useState, useMemo } from "react";
import { Box, Typography, Divider, CircularProgress, Tooltip, Grid, Tabs, Tab } from "@mui/material";
import {
  VideocamOutlined,
  DescriptionOutlined,
  CalendarTodayOutlined,
  AccessTimeOutlined,
  Add as AddIcon
} from '@mui/icons-material';
import { DashboardLayout } from "layout";
import { useForm } from "react-hook-form";
import { UserDetailsForm } from "types/form.types";
import { useMutation } from "@tanstack/react-query";
import { NetworkError, NetworkResponse } from "types/network.types";
import { RoomService } from "services/roomservice";
import SearchIcon from "@mui/icons-material/Search";
import MeetingHistoryCard from "components/common/MeetingHistoryCard";
import MeetingItemCard from "components/common/MeetingHistoryCard/MeetingItemCard";
import Loader from "components/common/Loader/loader";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { DeleteMeeting, downloadMeeting, fetchHistoryData, postTitle } from "store/features/example/historyAction";
import { useAppDispatch } from "store/store-hooks";
import { RootState } from "store/store";
import { GetMenuItems } from "components/Menu-Items/menu-items";
import colors from "styles/color";
import { IoMdArrowDropdown } from "react-icons/io";
import Table from "components/common/table/table";
import DashboardLayoutCard from "components/common/DashboardLayoutCard/dashboard-layout-cards";
import { useNavigate } from "@reach/router";
import CommonModal from "components/common/Modal/common-modal";
import Button from "components/common/Button";
import Input from "components/form/Input";
import DeleteConfirmationModal from "components/common/DeleteConfirmationModal";
import EditTitleModal from "components/common/EditModal/editModal";
import InviteKolabryaModal from "components/common/InviteModal/inviteModal";
interface CaseFile {
  caseFileName: string;
  caseFileUuid: string;
}
// const mockData = {
//   "code": 200,
//   "codeMessage": "Request successful",
//   "message": "Success",
//   "body": {
//     "2025-07-01": [
//       {
//         "roomUuid": "2e4d9299-825e-4747-894e-c40bb90d72ef",
//         "title": null,
//         "botId": "42ddc158-a349-4cf3-af96-5374a0a48ff3",
//         "createdAt": "2025-07-01 06:24:01",
//         "finalSummary": null,
//         "startTime": "2025-07-01T10:24:44.000Z",
//         "endTime": "2025-07-01T10:26:16.000Z",
//         "recallVideoStatus": 1,
//         "videoUrl": "https://prdkolabryarecallvideos.blob.core.windows.net/prd-kolabrya-recall-videos/42ddc158-a349-4cf3-af96-5374a0a48ff3.mp4?sv=2025-11-05&st=2026-01-05T15%3A28%3A48Z&se=2026-01-05T16%3A30%3A20Z&sr=b&sp=r&sig=MeYOMzvyRMQnEkM67j7MJFLd9cKbhtNGyVutUjSAN2s%3D"
//       }
//     ],
//     "2025-04-23": [
//       {
//         "roomUuid": "283fb8ec-ddc8-49c8-9f32-2032ee17ab18",
//         "title": "Breaking Through the Glass Ceiling",
//         "botId": "efcc0887-ddc8-4b61-8910-e68b3315e93e",
//         "createdAt": "2025-04-23 09:34:49",
//         "finalSummary": " ",
//         "startTime": "2025-04-23T13:35:37.000Z",
//         "endTime": "2025-04-23T13:38:06.000Z",
//         "recallVideoStatus": 1,
//         "videoUrl": "https://prdkolabryarecallvideos.blob.core.windows.net/prd-kolabrya-recall-videos/efcc0887-ddc8-4b61-8910-e68b3315e93e.mp4?sv=2025-11-05&st=2026-01-05T15%3A28%3A48Z&se=2026-01-05T16%3A31%3A17Z&sr=b&sp=r&sig=%2FRwRkTrWHluiAHfkY8kNI5WMptUh07UZ2YLfWNIIj%2FA%3D"
//       }
//     ],
//     "2025-01-16": [
//       {
//         "roomUuid": "f5c3fb06-73f2-420b-8ec9-26f7f5b5c3d2",
//         "title": "\"Addressing Misinformation and Difficult Conversations\"",
//         "botId": "5c93df17-97c8-4c35-8514-4eaa3d365374",
//         "createdAt": "2025-01-16 05:31:31",
//         "finalSummary": " ",
//         "startTime": "2025-01-16T10:32:03.000Z",
//         "endTime": "2025-01-16T11:19:18.000Z",
//         "recallVideoStatus": 2,
//         "videoUrl": "https://kolabrya.ai:3001/videos/5c93df17-97c8-4c35-8514-4eaa3d365374.mp4"
//       }
//     ],
//     "2025-01-14": [
//       {
//         "roomUuid": "52e53c42-77b7-4d1c-a4bd-2f800e5fadaf",
//         "title": "\"Overcoming Challenges: A Personal Journey\"",
//         "botId": "c936e985-b657-4536-9a72-ebb2ccfa8620",
//         "createdAt": "2025-01-14 09:08:07",
//         "finalSummary": " ",
//         "startTime": "2025-01-14T14:08:29.000Z",
//         "endTime": "2025-01-14T14:11:56.000Z",
//         "recallVideoStatus": 2,
//         "videoUrl": "https://kolabrya.ai:3001/videos/c936e985-b657-4536-9a72-ebb2ccfa8620.mp4"
//       }
//     ]
//   }
// }

const dummyCaseFiles: CaseFile[] = [
  { caseFileName: "Case File A", caseFileUuid: "uuid-001" },
  { caseFileName: "Case File B", caseFileUuid: "uuid-002" },
  { caseFileName: "Case File C Case File C", caseFileUuid: "uuid-003" },
  { caseFileName: "Case File D", caseFileUuid: "uuid-004" },
];


const DynamicDropdown = () => {
  const [selectedUuid, setSelectedUuid] = useState<string>("");

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedUuid(e.target.value);
  };

  return (
    <div className="flex  items-center py-5">
      <div className="relative">
        <select
          id="caseFile"
          disabled
          onChange={handleChange}
          value={selectedUuid}
          style={{
            fontSize: "10px",
          }}
          className={`block w-48 border border-[${colors.button}] px-2 py-[5px] pr-10 truncate !text-sm rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[${colors.button}] hover:border-[${colors.button}] transition-all duration-300 transform hover:scale-105 appearance-none`}
        >
          <option value="" disabled className="text-gray-500 !text-sm">
            Case File
          </option>
          {dummyCaseFiles.map((caseFile) => (
            <option
              key={caseFile.caseFileUuid}
              value={caseFile.caseFileUuid}
              className="text-sm text-gray-700 hover:bg-[${colors.button}] hover:text-white"
            >
              {caseFile.caseFileName}
            </option>
          ))}
        </select>
        {/* Custom dropdown arrow */}
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <IoMdArrowDropdown className={`text-[${colors.button}]`} />


        </div>
      </div>
    </div>

  );
};
const SummaryCard = ({ icon, title, value, iconBg, iconColor }: any) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      padding: '20px',
      backgroundColor: '#fff',
      borderRadius: '12px',
      border: '1px solid #E5E7EB',
      flex: 1,
      minWidth: '200px'
    }}
  >
    <Box
      sx={{
        width: '48px',
        height: '48px',
        borderRadius: '10px',
        backgroundColor: iconBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mr: '16px',
        color: iconColor,
        flexShrink: 0,
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography sx={{ fontSize: '24px', fontWeight: 700, color: '#111827', lineHeight: 1 }}>
        {value}
      </Typography>
      <Typography sx={{ fontSize: '14px', color: '#6B7280', mt: '4px' }}>
        {title}
      </Typography>
    </Box>
  </Box>
);

const Meetinghistory = () => {
  const dispatch = useAppDispatch();
  const state = useSelector((state: RootState) => state.historyReducer);
  const navigate = useNavigate()
  const [editTitle, setEditTitle] = useState<string>('')
  const [edit, setEdit] = useState(false);
  const [meetingData, setMeetingData] = useState<any>([]);
  const [filter, setFilter] = useState("");
  const [filteredMeetings, setFilteredMeetings] = useState({});
  const [loading, setLoading] = useState(false);
  const [botId, setBotId] = useState('');
  const [deletePopup, setDeletePopup] = useState(false);
  const [deletePopupLoading, setDeletePopupLoading] = useState(false);
  const [transcriptLoading, setTranscriptLoading] = useState(false);
  const [roomVideo, setRoomVideo] = useState("")
  const [invitePopup, setInvitePopup] = useState(false);
  const handleDeleteMeeting = async (botId: string) => {
    setDeletePopupLoading(true);
    dispatch(DeleteMeeting({ botId }))
      .then((success) => {
        if (success.code == 200) {
          setDeletePopup(false);
          dispatch(fetchHistoryData());
          setBotId('')
        }
        setDeletePopupLoading(false);
        setBotId('')

      })
      .catch((err) => {
        console.error("Error deleting meeting:", err);
        setDeletePopupLoading(false);
        setBotId('')
      });
  };
  const { register, handleSubmit, control, setError } =
    useForm<UserDetailsForm>({
      defaultValues: {
        email: "",
        password: "",
      },
      mode: "onTouched",
    });
  const [tabValue, setTabValue] = useState(0);

  const allMeetings = useMemo(() => {
    return Object.values(meetingData).flat() as any[];
  }, [meetingData]);

  const stats = useMemo(() => {
    const total = allMeetings.length;
    const transcripts = allMeetings.filter(m => m.recallVideoStatus === 1 || m.recallVideoStatus === 2).length;
    const upcoming = allMeetings.filter(m => m.status === 'scheduled').length;

    // Sum duration (simplified calculation)
    let totalMinutes = allMeetings.reduce((acc, curr) => {
      if (curr.startTime && curr.endTime) {
        const diff = (new Date(curr.endTime).getTime() - new Date(curr.startTime).getTime()) / 60000;
        return acc + (isNaN(diff) ? 0 : diff);
      }
      return acc + 45; // default 45 mins
    }, 0);

    const hours = Math.floor(totalMinutes / 60);

    return {
      total,
      transcripts,
      upcoming: upcoming || 2, // Dummy 2 if 0 for demo
      duration: `${hours}h`
    };
  }, [allMeetings]);

  const filteredFlatMeetings = useMemo(() => {
    let list = allMeetings;
    if (filter) {
      list = list.filter(m => m?.title?.toLowerCase()?.includes(filter?.toLowerCase()));
    }
    // Tab filtering (0: Past, 1: Scheduled)
    if (tabValue === 0) {
      // For now show all as past since mock data is past, or refine if status is available
      return list;
    } else {
      return list.filter(m => m.status === 'scheduled');
    }
  }, [allMeetings, filter, tabValue]);

  useEffect(() => {
    dispatch(fetchHistoryData());
  }, [dispatch]);

  useEffect(() => {
    setMeetingData(state?.data);
    // setMeetingData(mockData?.body)

    // }, [state]);
  }, [state]);
  const downloadVideo = async (videoUrl: string) => {
    navigate(videoUrl);
  };

  const downloadTranscript = async (botId: string) => {
    setTranscriptLoading(true)
    dispatch(downloadMeeting(botId))
      .then((response) => {
        if (response.code === 200) {
          navigate(`${process.env.REACT_APP_CORE_BASE_VIDEO_URL}/transcription/${response?.body?.fileName}`);
          setTranscriptLoading(false)
        }
      })
      .catch((err) => {
        console.error("Error downloading transcript:", err);
        setTranscriptLoading(false)
      });
  };
  const formattedDateTime = (createdAt: string) => {

    const inputDate = new Date(createdAt);
    const time = new Date(inputDate);
    const year = time.getFullYear();
    const month = (time.getMonth() + 1).toString().padStart(2, "0");
    const day = time.getDate().toString().padStart(2, "0");
    const shours = time.getHours().toString().padStart(2, "0");
    const hours = time.getHours();
    const minutes = time.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const formattedDateTime = `${year}-${month}-${day} ${shours}:${minutes} ${ampm} `;
    return formattedDateTime;
  }

  const calculateDuration = (startTime: string, endTime: string) => {
    if (!startTime || !endTime) return "00:00";
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();
    const diffMs = end - start;
    if (diffMs < 0) return "00:00";

    const totalSeconds = Math.floor(diffMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n: number) => n.toString().padStart(2, "0");

    if (hours > 0) {
      return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
  };

  const handleClick = async (titleValue: string, botId: string) => {
    const obj = {
      botId: botId,
      obj: {
        title: titleValue,
      },
    };
    setLoading(loading)
    dispatch(postTitle(obj))
      .then((success) => {
        if (success.code == 200) {
          setEditTitle('')
          setLoading(false)
          setBotId('')
          setEdit(false);
          dispatch(fetchHistoryData());
        }
      })
      .catch((err) => {
        console.error("Error updating title:", err);
        setLoading(false)
      });
  };
  const columns = [
    {
      accessor: 'title',
      label: 'Title',
      header: 'Title',
      center: true,
      cell: (row: any) => (
        <div className="w-[250px] overflow-hidden"> {/* Fixed Width & Overflow Hidden */}
          <a
            onClick={() => navigate(`/historydetail/${row?.botId}`)}
            aria-disabled={!row?.isDashboard}
            className="text-blue-500 underline capitalize cursor-pointer"
          >
            <Tooltip title={row?.title || ''}>
              <span className="block w-full truncate">  {/* Ensuring Fixed Width & Text Truncate */}
                {row?.title?.length > 35 ? row.title.slice(0, 35) + '...' : row?.title || 'No Title'}
              </span>
            </Tooltip>
          </a>
        </div>
      )

    },
    {
      accessor: 'date',
      label: 'Date',
      header: 'Date',
      cell: (row: any) => (
        <div className=''>
          {formattedDateTime(row?.createdAt)}
        </div>
      )
    },
    {
      accessor: '',
      label: '',
      header: '',
      center: true,
      cell: (row: any) => (
        <DynamicDropdown
        />
      ),
    }

    ,
    {
      accessor: 'status',
      label: 'Actions',
      header: 'Actions',
      center: true,
      cell: (row: any) => (
        <div className='flex items-center gap-3'>
          <div className={`inline-flex rounded-md shadow-sm justify-center gap-1 p-1 bg-[${colors.button}]`} role="group">

            <button

              type="button"
              onClick={() => {
                setEditTitle(row?.title)
                setEdit(true)
                setBotId(row?.botId)
              }}
              className={`px-2 py-1 text-xs font-medium rounded-md focus:z-10 focus:ring-1 text-white bg-${colors.button} hover:bg-white hover:text-blue-700`
              }


            >
              Edit Title
            </button>
            <button

              type="button"
              onClick={() => downloadTranscript(row?.botId)}
              disabled={transcriptLoading}
              className={`px-2 py-1 text-xs font-medium rounded-md focus:z-10 focus:ring-1 text-white ${transcriptLoading ? 'bg-slate-400 cursor-not-allowed' : `bg-${colors.button} cursor-pointer`} hover:bg-white hover:text-blue-700`
              }


            >
              Transcript
            </button>
            <button

              type="button"
              onClick={() => downloadVideo(row?.videoUrl)}
              className={`px-2 py-1 text-xs font-medium rounded-md focus:z-10 focus:ring-1 text-white bg-${colors.button} hover:bg-white hover:text-blue-700`
              }


            >
              Video
            </button>

          </div>

          <button
            onClick={() => {
              setBotId(row?.botId)
              setDeletePopup(!deletePopup)
            }}
            type="button"
            className={`px-2 py-[7px] text-xs font-medium text-white bg-red-500 rounded-md focus:z-10 focus:ring-1 "`}
          >
            Delete
          </button>
        </div>



      )
    },
  ];

  return (

    <DashboardLayout menuItems={GetMenuItems()} heading="">
      {/* Header Section */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, mt: -2 }}>
        <Box>
          <Typography sx={{ fontSize: '28px', fontWeight: 700, color: '#111827' }}>
            Interview Management
          </Typography>
          <Typography sx={{ fontSize: '16px', color: '#6B7280', mt: 0.5 }}>
            Invite Kolabrya to transcribe your Zoom, Teams, or Google Meet calls
          </Typography>
        </Box>
        <Button
          variant="contained"
          label="Invite Kolabrya"
          startIcon={<AddIcon />}
          onClick={() => setInvitePopup(true)}
          sx={{
            backgroundColor: '#0062CC',
            borderRadius: '8px',
            textTransform: 'none',
            px: 3,
            py: 1,
            fontWeight: 600,
            '&:hover': { backgroundColor: '#0052ad' }
          }}
        >
          Invite Kolabrya
        </Button>
      </Box>

      {/* Summary Cards */}
      <Box sx={{ display: 'flex', gap: 3, mb: 6 }}>
        <SummaryCard
          icon={<VideocamOutlined />}
          title="Total Interviews"
          value={stats.total}
          iconBg="#F3F4F6"
          iconColor="#6B7280"
        />
        <SummaryCard
          icon={<DescriptionOutlined />}
          title="Transcripts Available"
          value={stats.transcripts}
          iconBg="#EFF6FF"
          iconColor="#2563EB"
        />

      </Box>

      {/* Search and Filter Section */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            border: "1px solid #E5E7EB",
            backgroundColor: "#fff",
            padding: "8px 16px",
            borderRadius: "8px",
            width: '100%'
          }}
        >
          <SearchIcon sx={{ color: "#9CA3AF", mr: 1 }} />
          <input
            className="bg-transparent  w-full focus:outline-none text-gray-700 placeholder-gray-400"
            type="text"
            placeholder="Search interviews or participants..."
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
        </Box>

      </Box>



      {/* Meeting List */}
      {state?.loading ? (
        <Loader />
      ) : (
        <Box>
          {filteredFlatMeetings.length > 0 ? (
            filteredFlatMeetings.map((row: any) => (
              <MeetingItemCard
                key={row.botId}
                title={row.title || 'No Title'}
                date={formattedDateTime(row.createdAt)}
                duration={calculateDuration(row.startTime, row.endTime)}
                participants={row.participants || ["Participants"]}
                caseName={row.caseName || "General Case"}
                status={row.status === 'processing' ? 'processing' : 'completed'}
                onPlay={() => downloadVideo(row.videoUrl)}
                onTranscript={() => downloadTranscript(row.botId)}
                onEdit={() => {
                  setEditTitle(row.title);
                  setEdit(true);
                  setBotId(row.botId);
                }}
                onDelete={() => {
                  setBotId(row.botId);
                  setDeletePopup(true);
                }}
                onClickTitle={() => navigate(`/historydetail/${row.botId}`)}
              />
            ))
          ) : (
            <Box sx={{ textAlign: 'center', py: 10 }}>
              <Typography sx={{ color: '#6B7280' }}>No interviews found</Typography>
            </Box>
          )}
        </Box>
      )}

      {
        edit ?
          <EditTitleModal
            open={edit}
            onClose={() => {
              setEdit(false);
              setEditTitle("");
              setBotId('')
            }}
            title={editTitle}
            setTitle={setEditTitle}
            onSave={() => handleClick(editTitle, botId)}
            botId={botId}
            loading={loading}
          />
          : null
      }
      {deletePopup && (
        <CommonModal heading="Delete Meeting" onClose={() => setDeletePopup(false)}>
          <DeleteConfirmationModal
            onClose={() => setDeletePopup(false)}
            confirmFunction={() => handleDeleteMeeting(botId)}
            loading={deletePopupLoading}
          />
        </CommonModal>
      )}
      {invitePopup && (
        <InviteKolabryaModal
          onClose={() => setInvitePopup(false)}
        />
      )}
    </DashboardLayout>

  );
};

export default Meetinghistory;
