import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../baseApi.js";

function canLoad(status) {
  return status === "idle" || status === "failed";
}

async function fetchList(path) {
  const { data } = await api.get(path);
  if (data?.status === false || !Array.isArray(data?.data)) {
    throw new Error("Unable to load policy data.");
  }
  return data.data;
}

export const getPolicyCategories = createAsyncThunk(
  "policy/getCategories",
  async () => {
    const rows = await fetchList("/policy_categories");
    return rows.sort((a, b) => Number(a.id) - Number(b.id));
  },
  { condition: (_, { getState }) => canLoad(getState().policy.categories.status) },
);

export const getPolicies = createAsyncThunk(
  "policy/getPolicies",
  () => fetchList("/policies"),
  { condition: (_, { getState }) => canLoad(getState().policy.policies.status) },
);

const policySlice = createSlice({
  name: "policy",
  initialState: {
    categories: { items: [], status: "idle" },
    policies: { items: [], status: "idle" },
  },
  reducers: {},
  extraReducers: (builder) => {
    for (const [key, thunk] of [["categories", getPolicyCategories], ["policies", getPolicies]]) {
      builder
        .addCase(thunk.pending, (state) => {
          state[key].status = "loading";
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state[key].items = action.payload;
          state[key].status = "succeeded";
        })
        .addCase(thunk.rejected, (state) => {
          state[key].status = "failed";
        });
    }
  },
});

export default policySlice.reducer;
