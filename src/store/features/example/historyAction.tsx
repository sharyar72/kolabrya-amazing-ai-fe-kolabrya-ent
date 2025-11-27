import { Dispatch } from "@reduxjs/toolkit";
import { HttpService } from "services/httpservice";
import { RoomService } from "services/roomservice";
import { fetchHistoryFailure, fetchHistoryStart, fetchHistorySuccess } from "store/slices/historySlice";
export const fetchHistoryData = () => async (dispatch: Dispatch) => {
  try {
      dispatch(fetchHistoryStart());

      const response = await RoomService.meetingHistory();
      if (response && response.data) {
          dispatch(fetchHistorySuccess(response.data.body));
      } else {
          throw new Error('Invalid response structure');
      }
  } catch (error: any) {
      const errorMessage = error.message || 'An unexpected error occurred';
      dispatch(fetchHistoryFailure(errorMessage));
  }
};

  

export const postTitle = (obj : {}) => async (dispatch:Dispatch)=>{
  try{
    const response = await HttpService.CoreApiPost("rooms/updateByBotId" , obj)
    return response.data
  }
  catch(err){
    throw err

  }
} 
export const DeleteMeeting = (obj : {}) => async (dispatch:Dispatch)=>{
  try{
    const response = await HttpService.CoreApiPost("rooms/deleteByBotId" , obj)
    return response.data
  }
  catch(err){
    throw err

  }
}

export const downloadMeeting = (botId : string) => async (dispatch:Dispatch)=>{
  try{
    const response = await HttpService.CoreApiGet(`access/download-transcript/${botId}`)
    return response.data
  }
  catch(err){
    throw err

  }
} 
