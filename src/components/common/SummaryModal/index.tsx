import { Box, Dialog, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { useEffect, useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import Button from "../Button";
import { HttpService } from "services/httpservice";
import UserInput from "components/userInput/userInput";

type SummaryModalType = {
  finalSummary: string;
  open: boolean;
  setOpen: any;
  modalHeading: string;
  botID?: string;
  isEditAble?: boolean;
  setFinalSummaryData?: any;
};
const SummaryModal = ({
  finalSummary,
  open,
  setOpen,
  modalHeading,
  botID,
  isEditAble,
  setFinalSummaryData,
}: SummaryModalType) => {
  const [showEdit, setShowEdit] = useState(false);
  const [summary, setSummary] = useState(finalSummary);

  useEffect(() => {
    setSummary(finalSummary);
  }, [finalSummary]);

  const [loader, setLoader] = useState(false);
  const handleEditSummary = async () => {
    try {
      setLoader(true);
      const response = await HttpService.CoreApiPost("rooms/updateByBotId", {
        botId: botID,
        obj: {
          finalSummary: summary,
        },
      });
      if (response.status == 200) {
        setLoader(false);
        setFinalSummaryData(summary);
        setShowEdit(false);
      } else {
        setLoader(false);
        setShowEdit(false);
      }
    } catch (error) {
      setLoader(false);
      setShowEdit(false);
      console.error("Error during payment checkout:", error);
    }
  };
 
 
  return (
    <Dialog
      open={open}
      // container={() => document.getElementById("summary-modal")}
      sx={{
        ".MuiPaper-root": {
          background: "white",
          boxShadow: "none",
        },
      }}
    >
      <Box
        sx={{
          width: "60vw",
          height: "85vh",
          padding: "35px",
          position: "relative",
          overflow: "auto",
        }}
      >
        <Box
          component={"h2"}
          className={"closeIconBtn"}
          onClick={() => {
            setOpen(!open);
            setShowEdit(false);
          }}
        >
          X
        </Box>
        <Box
          sx={{
            height: "75vh",
            padding: "35px",
            background: "white",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography variant="h4" className={"summaryModalHeading"}>
              {modalHeading}
            </Typography>

            {isEditAble && !showEdit && (
              <Box
                onClick={() => setShowEdit(true)}
                sx={{
                  mt: "5px",
                  ml: "30px",
                  padding: "5px",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  ":hover": { backgroundColor: "#d6d6d6", cursor: "pointer" },
                }}
              >
                <EditIcon sx={{ color: "black" }} />
              </Box>
            )}
          </Box>
          {showEdit ? (
            <>
              <ReactQuill
                theme="snow"
                value={summary}
                onChange={(val) => setSummary(val)}
                style={{
                  marginTop: "20px",
                  // overflowY: "auto",
                  paddingRight: "10px",
                  marginRight: "-10px",
                  height: "48vh",
                }}
              />

              <Box
                sx={{
                  width: "100%",
                  mt: "55px",
                  textAlign: "center",
                  display: "flex",
                  gap: "20px",
                  justifyContent: "end",
                }}
              >
                <Button
                  sx={{ width: "30%", padding: "5px" }}
                  label="Save"
                  onClick={() => handleEditSummary()}
                  loading={loader}
                />
                <Button
                  severity="secondary"
                  sx={{ width: "30%", padding: "5px" }}
                  label="Cancel"
                  onClick={() => setShowEdit(false)}
                />
              </Box>
            </>
          ) : (
            <Box
              sx={{
                marginTop: "20px",
                overflowY: "auto",
                py: "20px",
                pr: "10px",
                mr: "-10px",
                height: "90%",
                // revert all the style override of basic html
                "& *": {
                  all: "revert",
                },
              }}
             
            ><UserInput userInput={finalSummary} /></Box>
          )}
        </Box>
      </Box>
    </Dialog>
  );
};

export default SummaryModal;
