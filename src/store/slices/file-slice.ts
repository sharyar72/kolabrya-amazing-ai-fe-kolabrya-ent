import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { AppThunk } from 'store/store-hooks';
export interface CaseDetailsOnly {
    caseDetails: CaseDetail[];
    caseAud?: never;
}

export interface CaseAudOnly {
    caseAud: CaseDetail[];
    caseDetails?: never;
}

export type AudioCaseItem = {
    caseName: string;
    caseUuid: string;
} & (CaseDetailsOnly | CaseAudOnly);


interface CaseDetail {
    fileName: string;
    fileUuid: string;
}
export interface SaveCaseDetail {
    caseResponseUuid: string;
    caseResponseTitle: string;
}

interface LibraryItem {
    caseName: string;
    caseUuid: string;
    caseSummary: string;
    caseDetails: CaseDetail[]; // Modify to specify an array of CaseDetail
}
export interface SaveResponsesItem {
    caseName: string;
    caseUuid: string;
    caseDetails: SaveCaseDetail[];
}


interface FilesState {
    transcript: File[]; //document assistant
    analysisFileNames: string;
    reportFiles: File[]; // report assistant
    loading: boolean;
    libraryCase: LibraryItem[];
    saveResponse: SaveResponsesItem[];
    audioCase: AudioCaseItem[];

    error: string | null;
}

const initialState: FilesState = {
    transcript: [],
    analysisFileNames: '',
    reportFiles: [],
    audioCase: [],
    loading: false,
    libraryCase: [],
    saveResponse: [],
    error: null,
};


export const filesSlice = createSlice({
    name: 'files',
    initialState,
    reducers: {
        setTranscript: (state, action) => {
            state.transcript = action.payload;
            state.loading = false;
            state.error = null;
        },
        setSaveResponse: (state, action) => {
            state.saveResponse = action.payload;
            state.loading = false;
            state.error = null;
        },
        setLibraryCase: (state, action) => {
            state.libraryCase = action.payload;
            state.loading = false;
            state.error = null;
        },
        setAudioCase: (state, action) => {
            state.audioCase = action.payload;
            state.loading = false;
            state.error = null;
        },
        removeLibraryCase: (state, action) => {
            state.libraryCase.splice(action.payload.index, 1);
        },
        setAnalysisFileNames: (state, action) => {
            state.analysisFileNames = action.payload;
            state.loading = false;
            state.error = null;
        },
        addTranscript: (state, action) => {
            if (state.transcript) {
                state.transcript = [...state.transcript, ...(action.payload || [])];
            } else {
                state.transcript = action.payload;
            }
            state.loading = false;
            state.error = null;
        },
        removeTranscriptFile: (state, action) => {

            
            state.transcript = state.transcript.filter((_, i) => i !== action.payload);
        
           
        },        

        setReportFiles: (state, action) => {
            state.reportFiles = action.payload;
            state.loading = false;
            state.error = null;
        },
        addReportFiles: (state, action) => {

            state.reportFiles = [...state.reportFiles, ...action.payload];
            state.loading = false;
            state.error = null;
        },
        removeReportFile: (state, action) => {
            state.reportFiles.splice(action.payload.index, 1);
            // state.reportFiles = state.reportFiles.filter(file => file.name !== action.payload);
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
            state.loading = false;
        },
    },
});

export const {
    setTranscript,
    addTranscript,
    removeTranscriptFile,
    setReportFiles,
    addReportFiles,
    removeReportFile,
    setLoading,
    setLibraryCase,
    setError,
    setAudioCase,
    setSaveResponse,
} = filesSlice.actions;

export const selectTranscript = (state: RootState) => state.files.transcript;
export const selectReportFiles = (state: RootState) => state.files.reportFiles;
export const selectLoading = (state: RootState) => state.files.loading;
export const selectError = (state: RootState) => state.files.error;

export const uploadTranscript = (fileList: FileList): AppThunk => async (dispatch, getState) => {
    dispatch(setLoading(true));
    try {
        const Transcript = selectTranscript(getState());
        let error = false;
        const validFiles: File[] = [];
        if (fileList.length + Transcript.length > 10) {
            error = true;
            dispatch(setError('You can upload a maximum of 10 files.'));
            setTimeout(() => {
                dispatch(setError(null));
            }, 5000);
        } else {
            Array.from(fileList).forEach((file) => {
                const allowedFileTypes = [
                    'application/pdf',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'text/plain',
                    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                ];
                if (allowedFileTypes.includes(file.type)) {
                    validFiles.push(file);
                } else {
                    error = true;
                    dispatch(setError('Please select a valid file. Allowed file types are: pdf, docx, txt, pptx.'));
                    setTimeout(() => {
                        dispatch(setError(null));
                    }, 5000);
                }
            });
            if (!error) {
                dispatch(addTranscript(validFiles));
            }
        }
    } catch (error: any) {
        dispatch(setError(error.message || 'An error occurred.'));
    } finally {
        dispatch(setLoading(false));
    }
};

export const uploadReportFiles = (fileList: FileList): AppThunk => async (dispatch, getState) => {
    dispatch(setLoading(true));
    try {
        const reportFiles = selectReportFiles(getState());
        let error = false;
        const validFiles: File[] = [];
        if (fileList.length + reportFiles.length > 10) {
            error = true;
            dispatch(setError('You can upload a maximum of 10 files.'));
            setTimeout(() => {
                dispatch(setError(null));
            }, 5000);
        } else {
            Array.from(fileList).forEach((file) => {
                const allowedFileTypes = [
                    'application/pdf',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'text/plain',
                    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                ];
                if (allowedFileTypes.includes(file.type)) {
                    validFiles.push(file);
                } else {
                    error = true;
                    dispatch(setError('Please select a valid file. Allowed file types are: pdf, docx, txt, pptx.'));
                    setTimeout(() => {
                        dispatch(setError(null));
                    }, 5000);
                }
            });
            if (!error) {
                dispatch(addReportFiles(validFiles));
            }
        }
    } catch (error: any) {
        dispatch(setError(error.message || 'An error occurred.'));
    } finally {
        dispatch(setLoading(false));
    }
};

export default filesSlice.reducer;
