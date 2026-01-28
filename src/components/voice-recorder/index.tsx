import React, { useEffect } from 'react';
import MicNoneIcon from '@mui/icons-material/MicNone';
import StopCircleIcon from '@mui/icons-material/StopCircle';
import useAudioRecorder from './voiceRecorder';
import { CircularProgress } from '@mui/material';


interface AudioRecorderProps {
    buttonDisable: boolean;
    settingRecordQuestion: (value: string) => void;

}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ buttonDisable, settingRecordQuestion }) => {
    const {
        isRecording,
        audioURL,
        recordAudio,
        recordQuestion,
        voiceLoading,
    } = useAudioRecorder();
    useEffect(() => {
        if (recordQuestion) {
            settingRecordQuestion(recordQuestion)
        }

    }, [recordQuestion]);


    return (
        <div>
            {!voiceLoading ? isRecording ? (
                <StopCircleIcon
                    className={`${!buttonDisable ? 'cursor-pointer text-[#ff0000]' : 'cursor-not-allowed text-[#939393]'}`}
                    onClick={() => {
                        recordAudio(false);
                    }}
                />
            ) : (
                <MicNoneIcon
                    sx={{
                        color: buttonDisable ? "#B0BEC5" : "#0090FF", // Gray color if disabled
                        cursor: buttonDisable ? "not-allowed" : "pointer", // Not-allowed cursor if disabled
                        pointerEvents: buttonDisable ? "none" : "auto", // Disable click events when disabled
                    }}
                    fontSize="medium"

                    className={`${!buttonDisable ? 'cursor-pointer text-[#0090ff]' : 'cursor-not-allowed text-[#939393]'}`}
                    onClick={() => {
                        if (!buttonDisable)
                        recordAudio(true)}}
                />
            ) :
                <div>
                    <CircularProgress size={20} />
                </div>}

        </div>
    );
};

export default AudioRecorder;
