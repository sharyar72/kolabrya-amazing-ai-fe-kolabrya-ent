import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { HttpService } from 'services/httpservice';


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

// ✅ Async thunk for fetching case details
export const fetchCaseDetails = createAsyncThunk(
    'case/fetchCaseDetails',
    async (
        args: { caseUuid: string; cases?: boolean },
        thunkAPI
    ) => {
        const { rejectWithValue } = thunkAPI;
        try {
            const { caseUuid, cases } = args;

            let url = `case/get-case/${caseUuid}`;
            if (cases === true) {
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

