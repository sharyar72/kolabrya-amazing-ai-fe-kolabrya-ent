// import { PayloadAction, createSlice } from "@reduxjs/toolkit";
// import { exampleFetch } from "./exampleActions";


// interface IExampleState {
//     loading: boolean,
//     error: boolean
//     data: null | any  //data type
// }

// const initialState: IExampleState = {
//     data: null,
//     error: false,
//     loading: false,
// }


// const exampleSlice = createSlice({
//     name: "example",
//     initialState,
//     reducers: {},
//     extraReducers: (builder) => {
//         builder.addCase(exampleFetch.pending, (state, action: PayloadAction) => {
//             state.loading = true
//         })
//         builder.addCase(exampleFetch.fulfilled, (state, { payload }) => {
//             state.loading = false
//             state.data = payload.data
//         })
//         builder.addCase(exampleFetch.rejected, (state, { payload }) => {
//             state.loading = false
//             state.data = []
//             state.error = true
//         })
//     }
// })


// export default exampleSlice.reducer

