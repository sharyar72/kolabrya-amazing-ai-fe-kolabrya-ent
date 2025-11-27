import { Box, FormControl, Typography } from "@mui/material";
import Input from "components/form/Input";
import { FormEvent } from "react";
import regex from "utils/regex";
import { useForm } from "react-hook-form";
import { RoomSessionForm, SessionDetailsForm } from "types/form.types";
import styles from "./styles";
import Button from "components/common/Button";
import { RoomService } from "services/roomservice";
import { navigate } from "@reach/router";
import { useState } from "react";
import { useAppDispatch } from "store/store-hooks";
import { updateSessionData } from "store/slices/session-slice";
import CloseIcon from "@mui/icons-material/Close";
import InfoIcon from '@mui/icons-material/Info';
import { HttpService } from "services/httpservice";
type RoomDetailsFormProps = {
  onClose: () => void;
  botId: string,
};

const RoomForm = ({ onClose, botId }: RoomDetailsFormProps) => {
  const { handleSubmit, control } = useForm<RoomSessionForm>({
    mode: "onTouched",
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [popup, setPopup] = useState(false);

  const dispatch = useAppDispatch();
 
  const handleBeginMeeting = (e: FormEvent) => {
    e.preventDefault();
    try {
      handleSubmit(async (data) => {
        setLoading(true);
        try {
          let response = await HttpService.CoreApiPost("rooms/updateByBotId", {
            botId: botId,
            otherContext: data.otherContext,
            agenda: data.agenda,
          });
  
          if (response.status === 200) {
            setLoading(false);
  
            if (response.data) {
              navigate(`/room/${response.data?.body?.id}`);
              dispatch(updateSessionData({ beginSession: true }));
            }
          } else {
            // Handle non-200 status codes, if needed
            console.error(`HTTP request failed with status ${response.status}`);
          }
        } catch (error) {
          // Handle other exceptions (e.g., network errors)
          console.error(error);
        }
      })();
    } catch (error) {
     
    }
  };
  
  




  return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
      <Box sx={styles.wrapper}>
        <Box
          className="intelligence"
          component="img"
          sx={styles.image}
          src="/images/laptop.png"

        />
        <Box component="form" sx={styles.form}>
          <Box>
            <Box
              sx={{
                ...styles.heading,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              Effective Meeting Begins with Clear Agenda and Purpose
            </Box>
            <Box sx={styles.description}>
              To get the best out of Kolabrya, enter Agenda and Purpose (Optional)
            </Box>
          </Box>


          <Box onSubmit={handleBeginMeeting} component="form" >
            <Input
              label="Meeting Agenda"
              name="agenda"
              control={control}
              multiline={true}
              placeholder="Discuss previous meeting action items
          Discuss this quarter sales"
            />
            <Input
              label="Meeting Purpose"
              name="otherContext"
              control={control}
              multiline
              placeholder="Enter your meeting context here"
            />
            <Button
              severity="primary"
              inverse
              label="Save & Exit"
              type="submit"
              loading={loading}
              sx={{ width: "100%", marginTop: "30px" }}

            />
          </Box>
        </Box>
        {/* {popup &&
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
    } */}
        <Box
          sx={{
            cursor: "pointer",
            position: "absolute",
            top: "15px",
            right: "15px",
          }}

        >
          <CloseIcon onClick={() => onClose()} />
        </Box>

      </Box>
    </Box>
  );
};

export default RoomForm;
