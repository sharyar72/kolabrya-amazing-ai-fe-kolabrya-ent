import { Box, Typography } from "@mui/material";
import Input from "components/form/Input";
import { FormEvent } from "react";
import regex from "utils/regex";
import { useForm } from "react-hook-form";
import { SessionDetailsForm } from "types/form.types";
import styles from "./styles";
import Button from "components/common/Button";
import { RoomService } from "services/roomservice";
import { navigate } from "@reach/router";
import { useState } from "react";
import { useAppDispatch } from "store/store-hooks";
import { updateSessionData } from "store/slices/session-slice";
import CloseIcon from "@mui/icons-material/Close";
import InfoIcon from '@mui/icons-material/Info';
type SessionDetailsFormProps = {
  onClose: () => void;
};

const SessionForm = ({ onClose }: SessionDetailsFormProps) => {
  const { handleSubmit, control } = useForm<SessionDetailsForm>({
    mode: "onTouched",
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [popup,setPopup] = useState(false);

  const dispatch = useAppDispatch();

  const handleBeginMeeting = (e: FormEvent) => {
    e.preventDefault();
    try {
      handleSubmit(async (data) => {
        setLoading(true);
        try {
          let response = await RoomService.createRoom(
            data.title,
            data.meetingLink,
            data.otherContext,
            data.agenda,
            new Date().toDateString(),
            new Date().toTimeString()
          );
          if (response.status === 200) {
            setLoading(false);
            onClose();
            if (response.data) {
              navigate(`/room/${response.data?.body?.id}`);
              dispatch(updateSessionData({ beginSession: true }));
            }
          }
        } catch (e: any) {
        
        }

        // ).then((response) => {
        //   if (response.status === 200) {
        //     setLoading(false);
        //     onClose();
        //     if (response.data) {
        //       navigate(`/room/${response.data?.body?.id}`);
        //       dispatch(updateSessionData({ beginSession: true }));
        //     }
        //   }
        // });
      })();
    } catch (error) {
      
    }
  };

  return (
    <Box sx={styles.wrapper}>
      <Box
        className="intelligence"
        component="img"
        sx={styles.image}
        src="/images/new-session.png"
      />
      <Box component="form" onSubmit={handleBeginMeeting} sx={styles.form}>
        <Box>
          <Box
            sx={{
              ...styles.heading,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            Session Details
          </Box>
          <Box sx={styles.description}>
            To Begin session enter the details below
          </Box>
        </Box>

        <Input
          label="Meeting Link*"
          image={
            <Box>
              <span style={{ marginLeft: '4px' }}>
                <InfoIcon 
                onMouseLeave={() => setPopup(false)}
                onMouseEnter={() => setPopup(true)} sx={{ color: "grey", width: "15px" }} />
              </span>
            </Box>
          }
          name="meetingLink"
          control={control}
          placeholder="https://zoom.us/test/321"
          rules={{
            required: "Meeting link is required",
            pattern: {
              value: regex.zoomLink,
              message: "Please enter a valid meeting link",
            },
          }}
        />
        <Input
          label="Title*"
          name="title"
          control={control}
          placeholder="Fun Activity"
          rules={{
            required: "Meeting title is required",
          }}
        />
        <Input
          label="Agenda"
          name="agenda"
          control={control}
          multiline={true}
          placeholder="Enter your meeting context here"
        />
        <Input
          label="Other Context"
          name="otherContext"
          control={control}
          multiline
          placeholder="Enter your meeting context here"
        />
        <Button
          severity="secondary"
          inverse
          label="Begin Session"
          type="submit"
          loading={loading}
        />
      </Box>
    {popup &&
      <Box sx={{borderRadius : "4px",  position: "absolute", width :  "229px", top: 130, right: 30,  zIndex : 1 , background: "black", color: "white" , padding : "16px 10px" }}>
      <Box sx={{display :"flex" , gap : "10px" , mt : 2}}>
        <Box ><img width="25px" src="/images/zoom.png" /></Box>
        <Box><Typography sx={{fontSize : 12}} >
          Meeting Link &gt; Copy Link
        </Typography></Box>
      </Box>
      <Box sx={styles.line}></Box>
      <Box sx={{display :"flex" , gap : "10px"  , mt : 2 }}>
      <Box ><img width="25px" src="/images/google meet.png" /></Box>
        <Box><Typography sx={{fontSize : 12}} >
          Meeting Link &gt; Copy Link
        </Typography></Box>
      </Box>
      <Box sx={styles.line}></Box>
      <Box sx={{display :"flex" , gap : "10px"  , mt : 2 }}>
      <Box ><img width="25px" src="/images/msteam.png" /></Box>
        <Box><Typography sx={{fontSize : 12}} >
        MS Team calendar &gt; Meeting invite &gt; Copy link
        </Typography></Box>
      </Box>
     
    </Box>
    }
      <Box
        sx={{
          cursor: "pointer",
          position: "absolute",
          top: "15px",
          right: "15px",
        }}
        onClick={onClose}
      >
        <CloseIcon />
      </Box>

    </Box>
  );
};

export default SessionForm;
