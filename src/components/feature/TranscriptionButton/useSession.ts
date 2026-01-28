import { useCallback, useEffect, useState } from "react";
import routes from "router/routes";

type UseSession = (
  enabled: boolean,
  isStarted: boolean,
  options?: { message?: string }
) => {
  isRecording: boolean;
  toggleRecordingState: () => void;
  isNavigated: boolean;
  isReloaded: boolean;
  closeReloadAlert: () => void;
  closeNavAlert: () => void;
};
const useSession: UseSession = (enabled, isStarted, options) => {
  const [isRecording, setIsRecording] = useState(isStarted);
  const [isReloaded, setIsReloaded] = useState(false);
  const [isNavigated, setIsNavigated] = useState(false);
  const [isStatePushed, setIsStatePushed] = useState(false);

  const message =
    options?.message ??
    "Are you sure you want to leave? Session is in progress.";

  const currentRoomLocation = window.location.href;

  const toggleRecordingState = useCallback(() => {
    setIsRecording((prev) => !prev);
  }, []);

  const addToHistory = () => {
    window.history.pushState(
      { name: "browserBack" },
      "on browser back click",
      currentRoomLocation
    );
  };

  const closeReloadAlert = () => {
    setIsReloaded(false);
  };

  const closeNavAlert = () => {
    setIsNavigated(false);
    addToHistory();
  };

  const onNavigation = (event: PopStateEvent) => {
    if (event.state) {
      if (isNavigated) {
        addToHistory();
      } else {
        setIsNavigated(true);
      }
    }
  };
  // navigation alert
  useEffect(() => {
    if (enabled) {
      if (!isStatePushed && isRecording) {
        window.addEventListener("popstate", onNavigation, false);

        // add to history twice
        addToHistory();
        addToHistory();
        setIsStatePushed(true);
      }

      if (isStatePushed && !isRecording) {
        setIsStatePushed(false);
        window.removeEventListener("popstate", onNavigation, false);

        // updating history with home and room page
        window.history.pushState({}, "", routes.home);
        window.history.pushState({}, "", currentRoomLocation);
      }

      return () => {
        window.removeEventListener("popstate", onNavigation, false);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording]);

  useEffect(() => {
    const handleBeforeUnload = (event: any) => {
      event.preventDefault();
      event.returnValue = message;

      setIsReloaded(true);
      return event;
    };

    if (enabled && isRecording) {
      window.addEventListener("beforeunload", handleBeforeUnload);
    }
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      setIsNavigated(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording, enabled]);

  return {
    isRecording,
    toggleRecordingState,
    isNavigated,
    isReloaded,
    closeNavAlert,
    closeReloadAlert,
  };
};

export default useSession;
