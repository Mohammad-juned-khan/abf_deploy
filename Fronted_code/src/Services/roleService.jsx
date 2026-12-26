import axiosInstance from "../api/axiosInstance";
import { ROLE_ENDPOINTS } from "../api/endpoints";

const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) {
    console.error("No token found in localStorage");
    return {};
  }
  return { Authorization: `Bearer ${access_token}` };
};

export const fetchRolesService = async () => {
  const response = await axiosInstance.get(ROLE_ENDPOINTS.ALL, {
    headers: getAuthHeader(),
  });

  return response.data.roles;
};

export const createRoleService = async (payload) => {
  const response = await axiosInstance.post(ROLE_ENDPOINTS.CREATE, payload, {
    headers: getAuthHeader(),
  });
  return response;
};

export const updateRoleService = async (role_id, roleData) => {
  const payload = {
    role_id,
    ...roleData,
    permissions: JSON.stringify(roleData.permissions), // FIXED: send JSON
  };

  const response = await axiosInstance.put(ROLE_ENDPOINTS.UPDATE, payload, {
    headers: {
      ...getAuthHeader(),
      "Content-Type": "application/json", // FIXED: required
    },
  });

  return response;
};

export const deleteRoleService = async ({ roleId }) => {
  const response = await axiosInstance({
    method: "delete",
    url: ROLE_ENDPOINTS.DELETE,
    data: { role_id: roleId }, //  BODY goes here
    headers: {
      "Content-Type": "application/json",
    },
  });

  return response.data;
};
