import axiosInstance from "../api/axiosInstance";
import { AUTH_ENDPOINTS } from "../api/endpoints";

export const loginUserApi = async (data) => {
  const response = await axiosInstance.post(AUTH_ENDPOINTS.LOGIN, data);
  return response.data; //  only the payload
};

export const sendOtpApi = async (email) => {
  const response = await axiosInstance.post(AUTH_ENDPOINTS.SEND_OTP, { email });
  return response.data;
};

export const forgotPasswordApi = async ({ email }) => {
  const response = await axiosInstance.post(AUTH_ENDPOINTS.FORGOT_PASSWORD, {
    // email: data.email,
    email,
    //url for template
  });

  return response.data;
};

export const resetPasswordApi = async ({
  token,
  new_password,
  confirm_password,
}) => {
  const response = await axiosInstance.post(AUTH_ENDPOINTS.RESET_PASSWORD, {
    token,
    new_password,
    confirm_password,
  });

  return response.data;
};

export const verifyResetPasswordApi = async ({ email, otp }) => {
  const response = await axiosInstance.post(AUTH_ENDPOINTS.VERIFY_RESET_OTP, {
    email,
    otp,
  });

  return response.data;
};
