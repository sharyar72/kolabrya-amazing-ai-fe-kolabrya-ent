import axios, { AxiosResponse } from "axios";
import { Room, ApiResponse } from "../model/room.model";
import { EnvironmentService } from "./environmentservice";
import { HttpService } from "./httpservice";
import { UserService } from "./userservice";

export class RoomService {
  public static getAllRooms() {
    return HttpService.Get("room") as Promise<AxiosResponse<Room[]>>;
  }

  public static GetRoomDataWithBot(botid: string) {
    return HttpService.CoreApiGet("rooms/bot/" + botid) as Promise<
      AxiosResponse<ApiResponse>
    >;
  }

  public static createRoom(
    title: string,
    meetingLink: string,
    otherContext: string,
    agenda: string,
    joinAt?: string,
    ScheduleDate?: string,
    ScheduleTime?: string,
    requestUuid?: string
  ) {
    return HttpService.CoreApiPost("rooms/create", {
      title,
      meetingLink,
      otherContext,
      agenda,
      joinAt,
      ScheduleDate,
      ScheduleTime,
      requestUuid,
    }) as Promise<AxiosResponse<Room>>;
  }

  public static meetingHistory() {
    let token = UserService.GetAccessToken();
    return axios.get(
      `${EnvironmentService.getCoreServerHost()}/roomsWithDates`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  public static meetingIntelligence(obj: any) {
    return HttpService.CoreApiPost(`chat`, obj);
  }

  public static googleAuth(productkey: string) {
    const requestBody = {

      apiKey: productkey,

    };
    return HttpService.CoreApiGetCalender(`users/getAuthURL?platform=${productkey}`)

  }
  public static kolabryaResponse(botId: string) {

    return HttpService.CoreApiGetCalender(`access/get-all/${botId}`)

  }
  public static documentResponse(caseuuid?: string) {
    const endpoint = caseuuid ? `analysis-all/${caseuuid}` : 'analysis-all'
    return HttpService.CoreApiGet(endpoint)

  }
  public static documentExternalResponse() {
    return HttpService.CoreApiGet(`access/document`)

  }
  public static documentInsuranceExternalResponse() {
    return HttpService.CoreApiGet(`access/get-all-ins`)

  }
  public static textFormattingResponse(id?: string) {

    return HttpService.CoreApiGet(`action`)

  }
  public static visualFormattingResponse(id?: string) {

    return HttpService.CoreApiGet(`visuals-all/${id}`)

  }
  public static caidiAllResponse() {

    return HttpService.CoreApiGet(`access/get-all-guide`)

  }
  public static ReportResponse() {

    return HttpService.CoreApiGet(`access/get-all-reports/fb9c9ffb-d208-47e3-8115-df4de55cb54c`)

  }
  public static FinalReportResponse() {

    return HttpService.CoreApiGet(`access/get-all-rewrite-reports/fb9c9ffb-d208-47e3-8115-df4de55cb54c`)

  }
  public static RedlineReportResponse() {

    return HttpService.CoreApiGet(`service/redlines`)

  }
  public static clearThread(botId: string) {

    return HttpService.CoreApiGet(`access/get-transcript/${botId}`)

  }

  public static GetChatPrompts(activeTab: string) {
    const number = activeTab == "file-analysis" ? 33 : activeTab == "case-visualizer" ? 18 : ""
    return HttpService.CoreApiGet(`users/getPromptByType/${number}`)
  }
  public static GetPrompts() {

    return HttpService.CoreApiGet(`users/getPromptByType/2`)
  }
  public static GetDraftMediationPrompts() {

    return HttpService.CoreApiGet(`users/getPromptByType/51`)
  }
  public static GetAISettlmentTortPrompt() {

    return HttpService.CoreApiGet(`users/getPromptByType/55`)
  }
  public static GetAISettlmentABPrompt() {

    return HttpService.CoreApiGet(`users/getPromptByType/56`)
  }
  public static GetSummaryPrompts() {
    return HttpService.CoreApiGet(`users/getPromptByType/12`)
  }
  public static GetSummaryViewerPrompts() {
    return HttpService.CoreApiGet(`users/getPromptByType/53`)
  }
  public static GetEmploymentChatPrompts() {
    return HttpService.CoreApiGet(`users/getPromptByType/10`)
  }
  public static GetCaidiButtonPrompts() {
    return HttpService.CoreApiGet(`users/getPromptByType/25`)
  }
  public static GetLawPrompts() {
    return HttpService.CoreApiGet(`users/getLLMPrompt/38`)
  }
  public static GetLawsPrompts() {
    return HttpService.CoreApiGet(`users/getLLMPrompt/39`)
  }
  public static GetButtonPrompts() {
    return HttpService.CoreApiGet(`users/getLLMPrompt/41`)
  }
  public static GetInsuranceFormPrompts() {
    return HttpService.CoreApiGet(`users/getLLMPrompt/44`)
  }
  public static GetInsuranceLTDFormPrompts() {
    return HttpService.CoreApiGet(`users/getLLMPrompt/54`)
  }
  public static GetInsuranceFormABPrompts() {
    return HttpService.CoreApiGet(`users/getLLMPrompt/50`)
  }
  public static GetInsuranceDropDownFormPrompts() {
    return HttpService.CoreApiGet(`users/getPromptByType/45`)
  }
  public static GetInvestigationPrompts() {
    return HttpService.CoreApiGet(`users/getPromptByType/61`)
  }
  public static GetClientSidePrompt() {
    return HttpService.CoreApiGet(`users/getPromptByType/62`)
  }
  public static GetOptionPrompt() {
    return HttpService.CoreApiGet(`users/getPromptByType/60`)
  }

  public static GetInsuranceFormOption() {
    return HttpService.CoreApiGet(`inc-case/get-types`)
  }

}



