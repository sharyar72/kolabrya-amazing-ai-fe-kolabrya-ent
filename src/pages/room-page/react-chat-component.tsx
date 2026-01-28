import React, { useEffect, useState } from 'react';
import SmsOutlinedIcon from '@mui/icons-material/SmsOutlined';
import {Widget, addResponseMessage} from 'utils/chat'
// import { Widget, addResponseMessage,dropMessages } from 'react-chat-widget';
import 'react-chat-widget/lib/styles.css';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import { RoomService } from 'services/roomservice';
import { error } from 'console';
type BotChatProps = {

  roomID: string;
};
const BotChat = ({
  
  roomID,
}: BotChatProps) => {
  const [chatBot, setChatBot] = useState(true);
  const [answer,setAnswer] = useState('');

  useEffect(() => {
    addResponseMessage(answer);
    
  }, [answer]);

  const handleNewUserMessage = (newMessage : string) => {
    const objToSend = {
      roomID: roomID,
      query: newMessage,
    };
    RoomService.meetingIntelligence(objToSend).then((response)=>{
      setAnswer(response?.data?.answer)
    }).catch((err)=>console.log(err)
    );
  };

  const handleToggle = (value : boolean) => {
    setChatBot(value);
  };

  return (
    <div className="App">
      <Widget
        
        handleNewUserMessage={handleNewUserMessage}
        senderPlaceHolder = "Ask any questions about the meeting"
        emojis={false}
        title="Meeting Intelligence"
        subtitle=""

        
        launcher={(handleToggle : any) => (
          <h1
            className='   cursor-default rounded-full mx-auto mb-8 me-2 text-base font-medium cursor-pointer bg-white  z-5 step-4'
            onClick={() => {
                handleToggle(!true)
                setChatBot(!chatBot)
            
            }}
          >
            {chatBot ? <div className='p-3  rounded-full flex gap-2 items-center border-[2px] border-[#0B5FFF]'>
            <SmsOutlinedIcon/>
            Ask any questions about the meeting 
            </div>
        :
        <div className=' w-fit p-1 px-[5px]'>
            <CancelOutlinedIcon fontSize='large'/>
        </div>
        }
           
          </h1>
        )}
      />
    </div>
  );
};

export default BotChat;
