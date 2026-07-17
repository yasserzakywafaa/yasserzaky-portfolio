const API_BASE = "/api/v1";

const END_POINTS = {
  AUTH: {
    GOOGLE: `${API_BASE}/auth/google`,
    REFRESH_TOKEN: `${API_BASE}/auth/refresh-token`,
    LOGOUT: `${API_BASE}/auth/logout`,
    USER_INFO: `${API_BASE}/auth/user-info`,
    UPDATE_USER_INFO: `${API_BASE}/auth/update-user-info`,
    DELETE_ACCOUNT: `${API_BASE}/auth/delete-account`,
    PHONE_REGISTER_SEND_OTP: `${API_BASE}/auth/phone/register/send-otp`,
    PHONE_REGISTER_VERIFY_OTP: `${API_BASE}/auth/phone/register/verify-otp`,
    PHONE_LOGIN_SEND_OTP: `${API_BASE}/auth/phone/login/send-otp`,
    PHONE_LOGIN_VERIFY_OTP: `${API_BASE}/auth/phone/login/verify-otp`,
  },
  CONTACT: {
    SUPPORT: `${API_BASE}/contact-support`,
  },
  OPENAI: {
    CREATE_DATA: `${API_BASE}/openai/create/data`,
  },
  DASHBOARD: {
    USERS_COUNT: `${API_BASE}/dashboard/overview/users-count`,
    PROFILE: `${API_BASE}/dashboard/profile`,
    ADMIN: {
      USERS: `${API_BASE}/dashboard/admin/users`,
      USER_BY_ID: (userId: string) =>
        `${API_BASE}/dashboard/admin/users/${userId}`,
      BLOCK_USER: (userId: string) =>
        `${API_BASE}/dashboard/admin/users/${userId}/block`,
      UNBLOCK_USER: (userId: string) =>
        `${API_BASE}/dashboard/admin/users/${userId}/unblock`,
    },
  },
  HEALTH: `${API_BASE}/health`,
};

export default END_POINTS;
