import { configureStore } from "@reduxjs/toolkit";
import UserAuthReducer from "./slice/UserAuth";
import HoroscopeReducer from "./slice/HoroscopesSlice";
import AstroAuthReducer from "./slice/AstroAuth";
import WalletReducer from "./slice/walletSlice";
import blogReducer from "./slice/BlogSlice";
import aiChatReducer from "./slice/aiChatSlice";
import uiReducer from "./slice/uiSlice";
import policyReducer from "./slice/policySlice";
import aiAstrologerReviewReducer from "./slice/aiAstrologerReviewSlice";

export const store = configureStore({
  reducer: {
    userAuth: UserAuthReducer,
    horoscope: HoroscopeReducer,
    astroAuth: AstroAuthReducer,
    wallet: WalletReducer,
    blog: blogReducer,
    aiChat: aiChatReducer,
    ui: uiReducer,
    policy: policyReducer,
    aiAstrologerReview: aiAstrologerReviewReducer,
  },
});
