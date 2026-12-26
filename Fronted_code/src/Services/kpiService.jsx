import axiosInstance from "../api/axiosInstance";

import { USER_ENDPOINTS } from "../api/endpoints";

export const fetchTotalUsers = async () => {
  const res = await axiosInstance.get(USER_ENDPOINTS.KPIT_TOTAL_USER);

  return res.data;
};

export const fetchActiveUsers = async () => {
  const res = await axiosInstance.get(USER_ENDPOINTS.KPIT_ACTIVE_USER);

  return res.data;
};

export const fetchPendingInvitations = async () => {
  const res = await axiosInstance.get(USER_ENDPOINTS.kPIT_PENDING_INVITATIONS);

  return res.data;
};
