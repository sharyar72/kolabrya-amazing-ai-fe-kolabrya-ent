import { useEffect, useState } from "react";
import { Box, Typography, Tooltip, Button } from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { navigate, useNavigate } from "@reach/router";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import { HttpService } from "services/httpservice";
import DoneIcon from "@mui/icons-material/Done";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import DeleteConfirmationModal from "../DeleteConfirmationModal";
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import routes from "router/routes";
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import { RoomService } from "services/roomservice";
import { EnvironmentService } from "services/environmentservice";
import { useAppDispatch } from "store/store-hooks";
import { DeleteMeeting, downloadMeeting, fetchHistoryData, postTitle } from "store/features/example/historyAction";
import colors from "styles/color";
import CommonModal from "../Modal/common-modal";
import { IoMdArrowDropdown } from "react-icons/io";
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
    <div className="flex justify-center items-center py-5">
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



const MeetingHistoryCard = ({
  title,
  botId,
  createdAt,
  value,
  meeting,
}: any) => {
  const [editTitle, setTitle] = useState(title);
  const [isEditTitle, setIsEditTitle] = useState(false);
  const [deletePopup, setDeletePopup] = useState(false);
  const [deletePopupLoading, setDeletePopupLoading] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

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

  // Sync local state with prop changes
  useEffect(() => {
    setTitle(title);
  }, [title]);

  const handleClick = async (titleValue: string, botId: string) => {
    const obj = {
      botId: botId,
      obj: {
        title: titleValue,
      },
    };
    dispatch(postTitle(obj))
      .then((success) => {
        if (success.code == 200) {
          setIsEditTitle(false);
          dispatch(fetchHistoryData());
        }
      })
      .catch((err) => {
        console.error("Error updating title:", err);
      });
  };

  const handleDeleteMeeting = async (botId: string) => {
    setDeletePopupLoading(true);
    dispatch(DeleteMeeting({ botId }))
      .then((success) => {
        if (success.code == 200) {
          setDeletePopup(false);
          dispatch(fetchHistoryData());
        }
        setDeletePopupLoading(false);
      })
      .catch((err) => {
        console.error("Error deleting meeting:", err);
        setDeletePopupLoading(false);
      });
  };

  const downloadVideo = async (botId: string) => {
    navigate(`${process.env.REACT_APP_CORE_BASE_VIDEO_URL}/videos/${botId}.mp4`);
  };

  const downloadTranscript = async (botId: string) => {
    dispatch(downloadMeeting(botId))
      .then((response) => {
        if (response.code === 200) {
          navigate(`${process.env.REACT_APP_CORE_BASE_VIDEO_URL}/transcription/${response?.body?.fileName}`);
        }
      })
      .catch((err) => {
        console.error("Error downloading transcript:", err);
      });
  };

  return (
    <Box
      sx={{
        padding: "20px 40px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        mt: "20px",
      }}
    >
      <Box sx={{ width: "100%" }}>
        {!isEditTitle && (
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              <Typography
                sx={{
                  fontSize: "16px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "color 0.3s ease-in-out",
                  "&:hover": {
                    color: "#0b5fff",
                  },
                }}
                onClick={() => navigate(`/historydetail/${botId}`)}
              >
                <div className="w-60 break-words">
                  {editTitle && editTitle.length > 10 ? (
                    <span className="break-words">{editTitle}</span>
                  ) : (
                    <span>{editTitle || "No Title"}</span>
                  )}
                </div>
              </Typography>

              <Box sx={{ display: "flex", gap: 0.5 }}>
                <Tooltip title="Edit Title">
                  <Box>
                    <EditIcon
                      onClick={() => setIsEditTitle(true)}
                      sx={{
                        color: "#0b5fff",
                        fontSize: "18px",
                        cursor: "pointer",
                      }}
                    />
                  </Box>
                </Tooltip>

                <Tooltip title="Delete">
                  <Box>
                    <DeleteForeverIcon
                      onClick={() => setDeletePopup(!deletePopup)}
                      sx={{ color: "red", fontSize: "18px", cursor: "pointer" }}
                    />
                  </Box>
                </Tooltip>
              </Box>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                className="inline-flex rounded-md shadow-sm justify-center gap-1"
                sx={{
                  backgroundColor: colors.button,
                  padding: "4px 8px",
                  borderRadius: "8px",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
                  },
                }}
                role="group"
              >
                <Button
                  onClick={() => downloadTranscript(botId)}
                  variant="contained"
                  sx={{
                    px: "8px",
                    py: "4px",
                    fontSize: "12px",
                    textTransform: "none",
                    backgroundColor: colors.button,
                    color: "white",
                    borderRadius: "6px",
                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      backgroundColor: "white",
                      color: colors.button,
                      boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)",
                    },
                  }}
                >
                  Download Transcript
                </Button>

                <Button
                  onClick={() => downloadVideo(botId)}
                  variant="contained"
                  sx={{
                    px: "8px",
                    py: "4px",
                    fontSize: "12px",
                    textTransform: "none",
                    backgroundColor: colors.button,
                    color: "white",
                    borderRadius: "6px",
                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      backgroundColor: "white",
                      color: colors.button,
                      boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)",
                    },
                  }}
                >
                  Download Video
                </Button>
              </Box>
              <DynamicDropdown />
            </Box>
          </Box>
        )}

        {isEditTitle && (
          <Box>
            <Box>
              <input
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                className="w-[60%] outline-none text-lg font-bold border border-[#0b5fff] p-1 "
                value={editTitle}
                placeholder="Enter Your Title"
              />
            </Box>

            <Box sx={{ display: "flex", gap: 2, alignItems: "center", mt: 1 }}>
              <DoneIcon
                sx={{
                  color: "#0b5fff",
                  "&:hover": {
                    bgcolor: "#E5E4E2",
                    borderRadius: "4px",
                    padding: "3px",
                  },
                }}
                onClick={() => handleClick(editTitle, botId)}
              />
              <Box>
                <CloseIcon
                  sx={{
                    "&:hover": {
                      bgcolor: "#E5E4E2",
                      borderRadius: "4px",
                      padding: "3px",
                    },
                  }}
                  onClick={() => setIsEditTitle(false)}
                />
              </Box>
            </Box>
          </Box>
        )}

        <Typography
          sx={{
            fontSize: "18px",
            fontWeight: 500,
            color: "#6B6C7E",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            p: 0,
            cursor: "pointer",
          }}
          onClick={() => {
            navigate(`/historydetail/${botId}`);
          }}
        >
          <CalendarMonthIcon sx={{ color: "#0b5fff", fontSize: "23px" }} />
          {formattedDateTime}
        </Typography>
      </Box>

      {deletePopup && (
        <CommonModal heading="Delete Meeting" onClose={() => setDeletePopup(false)}>
          <DeleteConfirmationModal
            onClose={() => setDeletePopup(false)}
            confirmFunction={() => handleDeleteMeeting(botId)}
            loading={deletePopupLoading}
          />
        </CommonModal>
      )}
    </Box>
  );
};

export default MeetingHistoryCard;


