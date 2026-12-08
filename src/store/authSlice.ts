import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface UserState {
  id: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  isEmailVerified: boolean;
  status: string;
}

export interface TenantState {
  id: string;
  name: string;
  subdomain: string;
  brandColor?: string;
  logoUrl?: string;
  instituteType?: string;
  academicClassification?: 'SCHOOL' | 'COLLEGE' | 'COACHING' | 'OTHER';
  courseTracks?: string[];
  affiliatedBoardOrUniversity?: string;
  academicStructure?: {
    primarySystem?: 'CLASS_BASED' | 'SEMESTER_BASED';
    gradingSystem?: 'MARKS_PERCENTAGE' | 'CGPA_SGPA' | 'CCE_GRADES';
    activeLevelsOrDegrees?: string[];
  };
  subscription?: {
    plan?: string;
    status?: string;
    features?: string[];
    currentPeriodEnd?: string;
    [key: string]: any;
  };
  settings?: {
    liveClassProvider?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

interface AuthState {
  user: UserState | null;
  tenant: TenantState | null;
  accessToken: string | null;
  isAuthenticated: boolean;
}

const initialUser = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null;
const initialTenant = localStorage.getItem('tenant') ? JSON.parse(localStorage.getItem('tenant')!) : null;
const initialToken = localStorage.getItem('accessToken');

const initialState: AuthState = {
  user: initialUser,
  tenant: initialTenant,
  accessToken: initialToken,
  isAuthenticated: !!initialToken,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: UserState; tenant: TenantState | null; accessToken: string }>
    ) => {
      state.user = action.payload.user;
      state.tenant = action.payload.tenant;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;

      localStorage.setItem('user', JSON.stringify(action.payload.user));
      if (action.payload.tenant) {
        localStorage.setItem('tenant', JSON.stringify(action.payload.tenant));
      }
      localStorage.setItem('accessToken', action.payload.accessToken);
    },
    updateUserProfile: (state, action: PayloadAction<Partial<UserState>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    updateTenantBranding: (state, action: PayloadAction<Partial<TenantState>>) => {
      if (state.tenant) {
        state.tenant = { ...state.tenant, ...action.payload };
        localStorage.setItem('tenant', JSON.stringify(state.tenant));
      }
    },
    logout: (state) => {
      state.user = null;
      state.tenant = null;
      state.accessToken = null;
      state.isAuthenticated = false;

      localStorage.removeItem('user');
      localStorage.removeItem('tenant');
      localStorage.removeItem('accessToken');
    },
  },
});

export const { setCredentials, updateUserProfile, updateTenantBranding, logout } = authSlice.actions;
export const updateUser = updateUserProfile;
export default authSlice.reducer;
