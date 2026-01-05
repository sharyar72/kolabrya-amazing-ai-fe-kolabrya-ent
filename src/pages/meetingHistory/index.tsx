import { useEffect, useState } from "react";
import { Box, Typography, Divider, CircularProgress, Tooltip } from "@mui/material";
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
interface CaseFile {
  caseFileName: string;
  caseFileUuid: string;
}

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
  useEffect(() => {
    const updatedFilteredMeetings = Object.keys(meetingData).reduce(
      (result: any, date) => {
        if (filter === "") {
          return meetingData;
        }
        const filteredMeetingsByDate = meetingData[date].filter(
          (meeting: any) =>
            meeting?.title?.toLowerCase()?.includes(filter?.toLowerCase())
        );
        if (filteredMeetingsByDate.length > 0) {
          result[date] = filteredMeetingsByDate;
        }
        return result;
      },
      {}
    );
    console.log({ updatedFilteredMeetings });

    setFilteredMeetings(updatedFilteredMeetings);
  }, [filter, meetingData]);

  useEffect(() => {
    dispatch(fetchHistoryData());

  }, [dispatch]);

  useEffect(() => {
    setMeetingData(state?.data);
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
    const formattedDateTime = `${year}-${month}-${day} ${shours}:${minutes} ${ampm} EST`;
    return formattedDateTime;
  }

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
    <Box>
      <DashboardLayout menuItems={GetMenuItems()} heading="Interview Library">

        <DashboardLayoutCard buttonContent={<Box
          sx={{
            display: "flex",
            alignItems: "center",
            border: "1px solid #0b5fff ",
            backgroundColor: "#ffffff",
            padding: "5px 12px",
            borderRadius: "30px",
          }}
        >
          <SearchIcon sx={{ color: "#0b5fff" }} />
          <input
            className="bg-transparent ml-2 !text-[#0b5fff] focus:outline-0 focus:text-white placeholder-white "
            type="text"
            placeholder="Search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
        </Box>} height={85} title="Interview Library">

          {/* //Meeting history card */}
          {
            state?.loading ?
              <>
                <Loader />
              </>
              :
              <Box
                sx={{
                  mt: "5px",
                }}
              >
                {/* <Divider /> */}
                <Box
                  sx={{
                    // py: "70px",
                    width: "100%",
                    // ml: "auto",
                  }}
                >
                  {Object.entries(filteredMeetings).map((meeting: any) => (


                    <div key={meeting[0]}>
                      <Typography
                        sx={{
                          fontSize: "16px",
                          fontWeight: 600,
                          cursor: "pointer",
                          marginTop: "20px",
                          color: "D2D6DB",
                        }}
                      >

                        {meeting[0]}
                      </Typography>
                      <Divider sx={{ marginTop: "20px" }} />
                      {/* <Table data={meeting[1] || []} columns={columns} /> */}
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 3 }}>
                        {(meeting[1] || []).map((row: any) => (
                          <MeetingItemCard
                            key={row.botId}
                            title={row.title || 'No Title'}
                            date={formattedDateTime(row.createdAt)}
                            duration={row.duration || "45:32"}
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
                        ))}
                      </Box>
                    </div>
                  ))}

                </Box>
              </Box>
          }

        </DashboardLayoutCard>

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
      </DashboardLayout>
    </Box>
  );
};

export default Meetinghistory;
