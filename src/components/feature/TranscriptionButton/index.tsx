import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import PauseIcon from "@mui/icons-material/Pause";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { Box, ButtonBase, IconButton, Tooltip } from "@mui/material";
import { navigate } from "@reach/router";
import DefaultModal from "components/common/DefaultModal";
import useSession from "components/feature/TranscriptionButton/useSession";
import { useEffect, useState } from "react";
import routes from "router/routes";
import { updateSessionData } from "store/slices/session-slice";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import styles from "./styles";
import CustomTooltip from "components/common/ToolTip";

const buttonConfig = {
  begin: { text: "Begin Session", isDark: false },
  continue: { text: "Resume Session", isDark: false },
  end: { text: "End Session", isDark: false },
  progress: { text: "End Session", isDark: true },
  paused: { text: "Session Paused", isDark: true },
};

type TranscriptionButtonProps = {
  onStart?: () => void;
  onEnd?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
  isStarted?: boolean;
  disabled?: boolean;
  isActiveSession?: boolean;
};

const TranscriptionButton = ({
  onStart,
  onEnd,
  onPlay,
  onPause,
  isStarted = false,
  isActiveSession = false,
  disabled = false,
}: TranscriptionButtonProps) => {
  const {
    isRecording,
    toggleRecordingState,
    isNavigated,
    isReloaded,
    closeReloadAlert,
    closeNavAlert,
  } = useSession(!disabled, isStarted);

  const [isPaused, setIsPaused] = useState(false);
  const [recorderTime, setRecordedTime] = useState(0);
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout>();
  const [currentConfig, setCurrenConfig] = useState(buttonConfig.begin);

  const dispatch = useAppDispatch();

  const { beginSession } = useAppSelector(
    (state) => state.sessionReducer.value
  );

  const formatRecordingDuration = (seconds: number): string => {
    return new Date(seconds * 1000).toISOString().slice(11, 19);
  };

  const startInterval = () => {
    setTimerInterval(
      setInterval(() => {
        setRecordedTime((t) => t + 1);
      }, 1000)
    );
  };

  useEffect(() => {
    if (isStarted) {
      startInterval();
      setCurrenConfig(buttonConfig.progress);
    }
  }, [isStarted]);

  const stopInterval = () => {
    clearInterval(timerInterval);
  };

  const handlePlayPause = () => {
    if (isPaused) {
      setCurrenConfig(buttonConfig.progress);
      onPlay && onPlay();
    } else {
      setCurrenConfig(buttonConfig.paused);
      onPause && onPause();
    }

    setIsPaused((prev) => !prev);
  };

  /**
   * Will handle end and start of session based on the recording state
   */
  const handleTrigger = () => {
    if (isRecording) {
      setCurrenConfig(buttonConfig.continue);
      setRecordedTime(0);
      setIsPaused(true);
      stopInterval();
      onEnd && onEnd();
      dispatch(updateSessionData({ inProgress: false }));
    } else {
      setCurrenConfig(buttonConfig.progress);
      startInterval();
      setIsPaused(false);
      onStart && onStart();
      dispatch(updateSessionData({ inProgress: true }));
    }

    toggleRecordingState();
  };

  useEffect(() => {
    return stopInterval;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (beginSession && !disabled && isActiveSession) {
      handleTrigger();
      dispatch(updateSessionData({ beginSession: false }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beginSession]);

  useEffect(() => {
    if (isActiveSession) {
      setCurrenConfig(buttonConfig.progress);
    } else {
      setCurrenConfig(buttonConfig.end);
    }
  }, [isActiveSession]);

  return (
    <Box sx={{ ...styles.wrapper, pointerEvents: disabled ? "none" : "auto" }}>

      {/* hidding the session button */}
      <CustomTooltip
        title="Get Summary"
        description="Generate meeting summary and remove bot."
      >
        <ButtonBase
          onClick={handleTrigger}
          onMouseEnter={() => {
            if (isRecording) {
              setCurrenConfig(buttonConfig.end);
            }
          }}
          onMouseLeave={() => {
            if (isRecording) {
              setCurrenConfig(buttonConfig[isPaused ? "paused" : "progress"]);
            }
          }}
          sx={{
            ...styles.button,
            backgroundColor: currentConfig.isDark ? "#333333" : "#EEF2F9",
            color: currentConfig.isDark ? "white" : "black",
            zoom: 0.8,
          }}
        >
          {currentConfig.text}
        </ButtonBase>
      </CustomTooltip>

      <Box sx={styles.session}>
        <Tooltip title={isPaused ? "Resume" : "Pause"}>
          <IconButton
            disabled={!isRecording}
            onClick={handlePlayPause}
            sx={styles.iconBtn}
          >
            {isRecording ? (
              <>
                {isPaused ? (
                  <PlayArrowIcon sx={styles.icon} />
                ) : (
                  <PauseIcon sx={styles.icon} />
                )}
              </>
            ) : (
              <PlayArrowIcon sx={styles.icon} />
            )}
          </IconButton>
        </Tooltip>
        <Box sx={styles.time}>{formatRecordingDuration(recorderTime)}</Box>
        <FiberManualRecordIcon
          sx={{ color: isRecording && !isPaused ? "red" : "white" }}
        />
      </Box>
      <DefaultModal
        isOpen={isReloaded}
        onClose={closeReloadAlert}
        onSubmit={closeReloadAlert}
        content={{
          title: "Session in progress",
          description:
            "Kindly ensure you conclude your session before reloading the page.",
          submitLabel: "Okay",
        }}
      />
      <DefaultModal
        isOpen={isNavigated}
        onClose={closeNavAlert}
        onSubmit={() => navigate(routes.home)}
        content={{
          title: "Session in progress",
          description:
            "Kindly ensure you conclude your session before leaving the page.",
          submitLabel: "Leave Anyway",
        }}
      />
    </Box>
  );
};

export default TranscriptionButton;
