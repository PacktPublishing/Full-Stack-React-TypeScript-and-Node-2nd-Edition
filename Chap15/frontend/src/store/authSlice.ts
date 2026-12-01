import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import * as endpoints from "../api/endpoints.js";
import { applyAuthTokens, clearTokens, setAccessToken } from "../api/client.js";
import type { User } from "../api/types.js";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// login and refreshToken responses BOTH include the user. We store it so the
// role survives a page reload (AppInitializer dispatches refreshToken on mount
// and repopulates the user from the response).
export const login = createAsyncThunk(
  "auth/login",
  async (credentials: { email: string; password: string }) => {
    const auth = await endpoints.login(credentials.email, credentials.password);
    applyAuthTokens(auth);
    return auth;
  },
);

export const register = createAsyncThunk(
  "auth/register",
  async (input: { email: string; password: string; name: string }) => {
    return endpoints.register(input.email, input.password, input.name);
  },
);

export const refreshToken = createAsyncThunk("auth/refreshToken", async () => {
  const auth = await endpoints.refreshToken();
  applyAuthTokens(auth);
  return auth;
});

export const logout = createAsyncThunk("auth/logout", async () => {
  try {
    await endpoints.logout();
  } finally {
    // Always clear local tokens even if the network call fails.
    clearTokens();
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? "Login failed";
      })
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? "Registration failed";
      })
      .addCase(refreshToken.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(refreshToken.fulfilled, (state, action: PayloadAction<{ user: User; accessToken: string }>) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
      })
      .addCase(refreshToken.rejected, (state) => {
        // No valid session to restore; reset to a clean logged-out state.
        state.isLoading = false;
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        setAccessToken(null);
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
