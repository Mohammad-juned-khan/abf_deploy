import axiosInstance from "../api/axiosInstance";

import { DESIGNATION_ENDPOINTS } from "../api/endpoints";

const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) {
    return {};
  }
  return { Authorization: `Bearer ${access_token}` };
};

export const fetchDesignationsService = async () => {
  const response = await axiosInstance.get(DESIGNATION_ENDPOINTS.ALL, {
    headers: getAuthHeader(),
  });
  return response.data;
};

export const createDesignationService = async (designationData) => {
  const response = await axiosInstance.post(
    DESIGNATION_ENDPOINTS.CREATE,
    designationData,
    { headers: getAuthHeader() },
  );
  return response.data;
};

export const updateDesignationService = async (
  designation_id,
  designationData,
) => {
  const response = await axiosInstance.put(
    DESIGNATION_ENDPOINTS.UPDATE,
    { designation_id, ...designationData },
    { headers: getAuthHeader() },
  );
  return response.data;
};

export const deleteDesignationService = async ({ designation_id }) => {
  const response = await axiosInstance.delete(DESIGNATION_ENDPOINTS.DELETE, {
    headers: getAuthHeader(),
    data: { designation_id },
  });
  return response.data;
};
