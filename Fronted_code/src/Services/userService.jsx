// services/user.service.js
import axiosInstance from "../api/axiosInstance";
import { USER_ENDPOINTS } from "../api/endpoints";

// Helper to get token header
const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  return access_token ? { Authorization: `Bearer ${access_token}` } : {};
};

// ================= Services =================

// Get Logged-in User Profile
export const fetchUserProfileService = async () => {
  const response = await axiosInstance.get(USER_ENDPOINTS.PROFILE, {
    headers: getAuthHeader(),
  });

  return response.data;
};

// Invite a user (Admin sends invitation email)
export const inviteUserService = async (data) => {
  const response = await axiosInstance.post(USER_ENDPOINTS.INVITE, data, {
    headers: getAuthHeader(),
  });
  return response.data;
};

// Verify invite link (token)
export const inviteUserVerifyService = async (token) => {
  const response = await axiosInstance.get(
    USER_ENDPOINTS.VALIDATE_INVITATION(token),
  );
  return response.data;
};
// this is for otp verfication for register user

export const verifyOtpForRegisterService = async (token, otp) => {
  const response = await axiosInstance.post(
    USER_ENDPOINTS.VERIFY_OTP_REGISTER,
    { token, otp },
  );
  return response.data;
};
// Register new user
export const registerUserService = async (data) => {
  const postData = {
    username: data.username,
    password: data.password,
    email_id: data.email_id, // backend expects email_id
    otp: data.otp,
    token: data.token,
    role_id: data.role_id,
    designation_id: data.designation_id,
    first_name: data.first_name,
    last_name: data.last_name,
  };
  const response = await axiosInstance.post(USER_ENDPOINTS.REGISTER, postData);

  return response.data;
};

// Fetch all users (management list)
export const fetchUsersService = async () => {
  const response = await axiosInstance.get(USER_ENDPOINTS.MANAGEMENT(), {
    headers: getAuthHeader(),
  });

  return response.data;
};

// Delete (deactivate) user
export const deleteUserService = async (userId) => {
  const response = await axiosInstance.delete(
    USER_ENDPOINTS.DEACTIVATE(userId),
    {
      headers: getAuthHeader(),
    },
  );
  return response;
};

// Update user

export const updateUserService = async (
  user_id,
  userupdatedData,
  allow_permissions = [],
  deny_permissions = [],
) => {
  const payload = {
    user_id,
    ...userupdatedData,
    allow_permissions,
    deny_permissions,
  };

  const response = await axiosInstance.put(USER_ENDPOINTS.UPDATE, payload);

  return response.data;
};

//17-feb
// // services/user.service.js
// import axiosInstance from "../api/axiosInstance";
// import { USER_ENDPOINTS } from "../api/endpoints";

// // Helper to get token header
// const getAuthHeader = () => {
//   const access_token = localStorage.getItem("access_token");
//   return access_token ? { Authorization: `Bearer ${access_token}` } : {};
// };

// // ================= Services =================

// // Invite a user (Admin sends invitation email)
// export const inviteUserService = async (data) => {
//   const response = await axiosInstance.post(USER_ENDPOINTS.INVITE, data, {
//     headers: getAuthHeader(),
//   });
//   return response.data;
// };

// // Verify invite link (token)
// export const inviteUserVerifyService = async (token) => {
//   const response = await axiosInstance.get(
//     USER_ENDPOINTS.VALIDATE_INVITATION(token),
//   );
//   return response.data;
// };
// // this is for otp verfication for register user

// export const verifyOtpForRegisterService = async (token, otp) => {
//   try {
//     const response = await axiosInstance.post(
//       USER_ENDPOINTS.VERIFY_OTP_REGISTER,
//       { token, otp },
//     );

//     //console.log('verify otp response', response);
//     return response.data;
//   } catch (error) {
//     //console.error('Error in verifyOtpForRegisterService:', error);
//     throw error;
//   }
// };
// // Register new user
// export const registerUserService = async (data) => {
//   const postData = {
//     username: data.username,
//     password: data.password,
//     email_id: data.email_id, // backend expects email_id
//     otp: data.otp,
//     token: data.token,
//     role_id: data.role_id,
//     designation_id: data.designation_id,
//     first_name: data.first_name,
//     last_name: data.last_name,
//   };
//   const response = await axiosInstance.post(USER_ENDPOINTS.REGISTER, postData);
//   return response.data;
// };

// // Fetch all users (management list)
// export const fetchUsersService = async () => {
//   const response = await axiosInstance.get(USER_ENDPOINTS.MANAGEMENT(), {
//     headers: getAuthHeader(),
//   });

//   // console.log('user services Data', response);
//   return response.data;
// };

// // Delete (deactivate) user
// export const deleteUserService = async (userId) => {
//   const response = await axiosInstance.delete(
//     USER_ENDPOINTS.DEACTIVATE(userId),
//     {
//       headers: getAuthHeader(),
//     },
//   );
//   return response;
// };

// // Update user

// export const updateUserService = async (
//   user_id,
//   userupdatedData,
//   allow_permissions = [],
//   deny_permissions = [],
// ) => {
//   const payload = {
//     user_id,
//     ...userupdatedData,
//     allow_permissions,
//     deny_permissions,
//   };

//   console.log('UPDATE USER PAYLOAD →', payload);

//   const response = await axiosInstance.put(USER_ENDPOINTS.UPDATE, payload);

//   //console.log('user service for update ', response);

//   return response.data;
// };
