export interface CaseDetail {
    fileName: string;
    fileUuid: string;
}
export interface FileDataDetail{
    title : string ;
    requestUuid : string;
}
interface CaseDetailsOnly {
    caseDetails: CaseDetail[];
    caseAud?: never; 
}

interface CaseAudOnly {
    caseAud: CaseDetail[];
    caseDetails?: never; 
}

export type LibraryItem = {
    caseName: string;
    caseUuid: string;
    caseSummary?: string;
} & (CaseDetailsOnly | CaseAudOnly);

export interface defaultPromptsProps {
    prompt: string,
    details: string
}
export interface SampleItem {
    sampleUuid: string,
    sampleDetails: CaseDetail[]
}
export interface promptItem {
    prompt: string
}

export interface ChatPrompt {
    detail: string;
    prompt: string;
}


