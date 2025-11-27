import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface JurisdictionState {
  country: string;
  jurisdictionType: string;
  jurisdiction: string | undefined;
  practiceArea: string;
  combinedSummary: string;
}

const initialState: JurisdictionState = {
  country: "",
  jurisdictionType: "",
  jurisdiction: "",
  practiceArea: "",
  combinedSummary: "",
};

// Capitalize each word
const capitalize = (str: string) =>
  str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

const jurisdictionSlice = createSlice({
  name: "JurisdictionState",
  initialState,
  reducers: {
    setCountry: (state, action: PayloadAction<string>) => {
     state.country = action.payload.charAt(0).toUpperCase() + action.payload.slice(1).toLowerCase();

    },
    setJurisdictionType: (state, action: PayloadAction<string>) => {
      state.jurisdictionType = capitalize(action.payload);
    },
    setJurisdiction: (state, action: PayloadAction<string>) => {
      state.jurisdiction = capitalize(action.payload);
    },
    setPracticeArea: (state, action: PayloadAction<string>) => {
      state.practiceArea = capitalize(action.payload);
    },
    updateCombinedSummary: (state) => {
      const { country, jurisdictionType, jurisdiction, practiceArea } = state;

      // Ensure all labels are capitalized
      const countryLabel = country ? country.charAt(0).toUpperCase() + country.slice(1).toLowerCase() : "";
      let levelLabel = "";

      if (jurisdictionType) {
        levelLabel = capitalize(jurisdictionType);
        if ((jurisdictionType === "State" || jurisdictionType === "Province") && jurisdiction) {
          levelLabel += ` ${capitalize(jurisdiction)}`;
        }
      }

      const areaLabel = practiceArea ? capitalize(practiceArea) : "";

      // Build and join summary
      const parts = [];
      if (countryLabel) parts.push(countryLabel);
      if (levelLabel) parts.push(levelLabel);
      if (areaLabel) parts.push(areaLabel);

      state.combinedSummary = parts.join(" , ");
    },
    clearAllJurisdictionData: () => initialState,
  },
});

export const {
  setCountry,
  setJurisdictionType,
  setJurisdiction,
  setPracticeArea,
  updateCombinedSummary,
  clearAllJurisdictionData,
} = jurisdictionSlice.actions;

export default jurisdictionSlice.reducer;
