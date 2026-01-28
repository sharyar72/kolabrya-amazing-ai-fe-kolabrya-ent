import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { HttpService } from 'services/httpservice';
import { RootState } from '../store'; // 👈 RootState import

interface CaseState {
    caseFile: any[];
    caseDocument: any;
    caseLoading: boolean;
    error: string | null;
}

const initialState: CaseState = {
    caseFile: [],
    caseDocument: null,
    caseLoading: false,
    error: null,
};

// ✅ Async thunk for fetching case details (with userType)
export const fetchCaseDetails = createAsyncThunk(
    'case/fetchCaseDetails',
    async (
        args: { caseUuid: string; cases?: boolean },
        thunkAPI
    ) => {
        const { rejectWithValue, getState } = thunkAPI;
        try {
            const { caseUuid, cases } = args;

            // 👇 Yahan se userType nikala
            const state = getState() as RootState;
            const userType = state.userReducer.value.userType;
            console.log({userType});
            
            let url = (userType === 'assistant-user') ? `assignees/case/get-case/${caseUuid}`: `case/get-case/${caseUuid}`;
            if ((cases === true) && !(userType === 'assistant-user')) {
                url += '?group=true';
            }

           

            const response = await HttpService.CoreApiGet(url);
            return response.data.body[0];
        } catch (error: any) {
            return rejectWithValue(error.message || 'Something went wrong');
        }
    }
);

// ✅ Create Slice
const caseSlice = createSlice({
    name: 'case',
    initialState,
    reducers: {
        clearCaseData: (state) => {
            state.caseFile = [];
            state.caseDocument = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCaseDetails.pending, (state) => {
                state.caseLoading = true;
                state.error = null;
            })
            .addCase(fetchCaseDetails.fulfilled, (state, action) => {
                state.caseLoading = false;
                state.caseFile = action?.payload?.caseFiles || [];
                state.caseDocument = action.payload;
            })
            .addCase(fetchCaseDetails.rejected, (state, action) => {
                state.caseLoading = false;
                state.error = action.payload as string;
            });
    },
});

// 🛑 If you changed the name, update it here
export const { clearCaseData } = caseSlice.actions;
export const caseDataReducer = caseSlice.reducer; // 👈 Export with new name
