import { HttpService } from "./httpservice";

export class CaseService {
    public static async getAllCases(group? : boolean) {
        const endpoint = group ? "case/get-all?group=true" :  "case/get-all"
        const response = await HttpService.CoreApiGet(endpoint);
        return response
    }
    public static async getAllHomeCases(userType : string ) {
        const endpoint = userType === "assistant-user" ?   'assignees/case/get' : userType === 'assistant' ?  'assistant/case/assigned'  :  "case/get?group=true";
        const response = await HttpService.CoreApiGet(endpoint);
        return response
    }
    public static async getAllSaveCases() {
        const response = await HttpService.CoreApiGet("case/get-all-responses");
        return response
    }
    public static async getAllAudioCases() {
        const response = await HttpService.CoreApiGet("case/get-audio");
        return response
    }
 
    // Add these methods in CaseService.ts
    public static async deleteCase(id: string) {
        return HttpService.CoreApiGet(`case/delete-case/${id}`);
    }

    public static async deleteFile(id: string) {
        return HttpService.CoreApiGet(`case/delete-file/${id}`);
    }
    public static async singleUserCase(id: string) {
        return HttpService.CoreApiGet(`admin/get-users-cases/${id}`);
    }
    public static async  submitFormData(payload: any) {
        try {
          const response = HttpService.CoreApiPost('case-interview/create', payload);
            return response;
        } catch (error) {
          return error;
        }
    }

    // Get case details for editing - conditional API based on isAi flag
    public static async getCaseForEdit(caseUuid: string, isAi: boolean) {
        const endpoint = isAi ? `case-creation/${caseUuid}` : `case/get-case/${caseUuid}`;
        return HttpService.CoreApiGet(endpoint);
    }
}