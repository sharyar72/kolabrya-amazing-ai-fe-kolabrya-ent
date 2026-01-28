import * as React from 'react';
import Backdrop from '@mui/material/Backdrop';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import KeyboardBackspaceOutlinedIcon from '@mui/icons-material/KeyboardBackspaceOutlined';
import { Stack } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const style = {
    position: 'absolute' as 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 600,
    bgcolor: 'background.paper',
    boxShadow: 24,
    // p: 4,
    outline: "none",
    height: "400px"
};

export default function FeedbackModal({ open, setOpen , setFeedback , postFeedback }: any) {
    // const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    return (
        <div>
            <Modal
                aria-labelledby="transition-modal-title"
                aria-describedby="transition-modal-description"
                open={open}
                onClose={handleClose}
                closeAfterTransition
                slots={{ backdrop: Backdrop }}
                slotProps={{
                    backdrop: {
                        timeout: 500,
                    },
                }}
            >
                <Fade in={open}>
                    <Box sx={style}>
                        {/* header */}
                        <Stack alignItems={"center"} py="10px" px="20px" direction={"row"} gap="20px" sx={{ background: "#0b5fff" }} >
                            <KeyboardBackspaceOutlinedIcon onClick={handleClose} sx={{ cursor: "pointer" }} fontSize='large' htmlColor='white' />
                            <Typography sx={{
                                fontWeight: "600", fontSize: "20px", color:
                                    "white"
                            }} >
                                Feedback
                            </Typography>
                            <Box sx={{ ml: "auto", cursor: "pointer" }} onClick={handleClose} >
                                <CloseIcon htmlColor='white' />
                            </Box>
                        </Stack>
                        {/* //BOyd */}
                        <Stack justifyContent={"space-between"} height={"80%"} >

                            <Box sx={{
                                textarea: {
                                    width: "100%",
                                    border: "1px solid #0b5fff",
                                    borderRadius: "10px",
                                    outline: "none",
                                    p: "10px"
                                },
                                px: "30px",
                                mt: "30px"
                            }} >
                                <textarea onChange={(e)=>setFeedback(e?.target?.value)} rows={5} placeholder='Suggest anything we can improve..' />
                            </Box>
                            <Box px="30px">
                                <Button type="submit" onClick={postFeedback} variant='contained' sx={{ width: "100%", borderRadius: "20px" }} >Send Feedback </Button>
                            </Box>

                        </Stack>
                    </Box>
                </Fade>
            </Modal>
        </div>
    );
}
