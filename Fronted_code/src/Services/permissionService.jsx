import axiosInstance from "../api/axiosInstance";

import { PERMISSION_ENDPOINTS } from "../api/endpoints";

export const fetchAllPermissionsService = async () => {
  const res = await axiosInstance.get(PERMISSION_ENDPOINTS.GET_ALL);

  return res.data?.permissions || [];
};

export const fetchUserPermissionsService = async (userId) => {
  const res = await axiosInstance.get(PERMISSION_ENDPOINTS.GET_USER(userId));

  return res.data;
};

export const fetchRolePermissionsService = async (roleId) => {
  const res = await axiosInstance.get(PERMISSION_ENDPOINTS.GET_ROLE(roleId));

  return res.data;
};

export const updateRolePermissionsService = async (roleId, permissions) => {
  const res = await axiosInstance.put(
    PERMISSION_ENDPOINTS.UPDATE_ROLE(roleId),
    { permissions },
  );
  return res.data;
};

export const checkUserPermissionService = async (userId, permission) => {
  const res = await axiosInstance.post(PERMISSION_ENDPOINTS.CHECK, {
    user_id: userId,
    permission,
  });
  return res.data;
};

export const fetchMyPermissionsService = async () => {
  const response = await axiosInstance.get(PERMISSION_ENDPOINTS.GET_MY);
  return response.data;
};
