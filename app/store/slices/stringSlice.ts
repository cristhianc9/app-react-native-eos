import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface StringState {
    result: string;
}

const initialState: StringState = {
    result: '',
};

export const stringSlice = createSlice({
    name: 'string',
    initialState,
    reducers: {
        setResult: (state, action: PayloadAction<string>) => {
            state.result = action.payload;
        },
    },
});

export const { setResult } = stringSlice.actions;
export default stringSlice.reducer;