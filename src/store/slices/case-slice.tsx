// features/cases/casesSlice.ts

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { CaseService } from '../../services/caseService';
import { AppThunk } from 'store/store-hooks';
import { toast } from 'react-toastify';

interface CaseStatus {
    caseType: string;
    status: boolean;
}

interface Case {
    caseUuid: string;
    caseName: string;
    createdAt: string;
    caseStatus: CaseStatus[];
    caseType?: string;
    id?: number;
    status?: string;
    closeDate?: string;
}

interface CasesState {
    cases: Case[];
    loading: boolean;
    error: string | null;
}
interface CasesSaveState {
    saveCases: Case[];
    saveLoading: boolean;
    saveError: string | null;
}
interface AudioCaseState {
    audioCases: Case[];
    audioLoading: boolean;
    audioError: string | null;
}

const initialState: CasesState = {
    cases: [],
    loading: false,
    error: null,
};

export const casesSlice = createSlice({
    name: 'cases',
    initialState,
    reducers: {
        setCases: (state, action: PayloadAction<Case[]>) => {
            state.cases = action.payload;
            state.loading = false;
            state.error = null;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
            state.loading = false;
        },
    },
});

const initialSaveState: CasesSaveState = {
    saveCases: [],
    saveLoading: false,
    saveError: null,
};
const initialAudioState: AudioCaseState = {
    audioCases: [],
    audioLoading: false,
    audioError: null,
};

export const { setCases, setLoading, setError } = casesSlice.actions;

export const selectCases = (state: RootState) => state.cases.cases;
export const selectLoading = (state: RootState) => state.cases.loading;
export const selectError = (state: RootState) => state.cases.error;

export const fetchCases = (group?: boolean): AppThunk => async (dispatch) => {
    dispatch(setLoading(true));
    try {
        const response = await CaseService.getAllCases(group);
        dispatch(setCases(response?.data?.body || []));
    } catch (error: any) {
        dispatch(setError(error.message || 'An error occurred.'));
    }
};

export const saveResponseSlice = createSlice({
    name: 'saveResponse',
    initialState: initialSaveState,
    reducers: {
        setSaveCases: (state, action: PayloadAction<Case[]>) => {
            state.saveCases = action.payload;
            state.saveLoading = false;
            state.saveError = null;
        },
        setSaveLoading: (state, action: PayloadAction<boolean>) => {
            state.saveLoading = action.payload;
        },
        setSaveError: (state, action: PayloadAction<string | null>) => {
            state.saveError = action.payload;
            state.saveLoading = false;
        },
    },
});

export const { setSaveCases, setSaveLoading, setSaveError } = saveResponseSlice.actions;

export const selectSaveCases = (state: RootState) => state.saveCase.saveCases;
export const selectSaveLoading = (state: RootState) => state.saveCase.saveLoading;
export const selectSaveError = (state: RootState) => state.saveCase.saveError;

export const fetchSaveResponses = (): AppThunk => async (dispatch) => {
    dispatch(setSaveLoading(true));
    try {
        const response = await CaseService.getAllSaveCases();
        dispatch(setSaveCases(response?.data?.body || []));
    } catch (error: any) {
        dispatch(setError(error.message || 'An error occurred.'));
    }
};

export const AudioSlice = createSlice({
    name: 'audioResponse',
    initialState: initialAudioState,
    reducers: {
        setAudioCases: (state, action: PayloadAction<Case[]>) => {
            state.audioCases = action.payload;
            state.audioLoading = false;
            state.audioError = null;
        },
        setAudioLoading: (state, action: PayloadAction<boolean>) => {
            state.audioLoading = action.payload;
        },
        setAudioError: (state, action: PayloadAction<string | null>) => {
            state.audioError = action.payload;
            state.audioLoading = false;
        },
    },
});

export const { setAudioCases, setAudioLoading, setAudioError } = AudioSlice.actions;

export const selectAudioCase = (state: RootState) => state.audioCase.audioCases;
export const selectAudioLoading = (state: RootState) => state.audioCase.audioLoading;
export const selectAudioError = (state: RootState) => state.audioCase.audioError;

// ✅ userType ko thunk ke andar getState se nikalna
export const fetchAudioCase = (): AppThunk => async (dispatch) => {
    dispatch(setAudioLoading(true));
    try {

        // 👈 yahan safe hai
        const response = await CaseService.getAllAudioCases();
        dispatch(setAudioCases(response?.data?.body || []));
    } catch (error: any) {
        dispatch(setAudioError(error.message || 'An error occurred.'));
    }
};

export const fetchHomeCases = (): AppThunk => async (dispatch, getState) => {
    dispatch(setLoading(true));
    const userType = getState().userReducer.value.userType;
    console.log({ userType }, 'user type');
    try {
        const response = await CaseService.getAllHomeCases(userType);
        dispatch(setCases(response?.data?.body || []));
    } catch (error: any) {
        console.log(error?.response?.status === 401, 'status');
        toast.error(error?.response?.data?.message || 'An error occurred.');
        dispatch(setError(''));
    }
};

export const fetchSingleCases = (id: string): AppThunk => async (dispatch) => {
    dispatch(setLoading(true));
    try {
        const response = await CaseService.singleUserCase(id);
        dispatch(setCases(response?.data?.body || []));
    } catch (error: any) {
        dispatch(setError(error.message || 'An error occurred.'));
    }
};

export const deleteCase = (id: string): AppThunk => async (dispatch) => {
    try {
        await CaseService.deleteCase(id);
    } catch (error: any) {
        dispatch(setError(error.message || 'An error occurred.'));
    }
};

export const saveResponseReducer = saveResponseSlice.reducer;
export const casesReducer = casesSlice.reducer;
export const audioReducer = AudioSlice.reducer;
