import MeetingIntelligence from "components/feature/MeetingIntelligence";
import { SessionTypes } from "constants/common";

export const ChatComponent = (props: any) => {
  return (
    <MeetingIntelligence
      roomID={props.roomId}
      sessionType={SessionTypes.ROOM}
    />
  );
};
