import axiosInstance from "../../api/axiosInstance";
import { ROVER_DATA } from "../../api/endpoints";

const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) {
    console.error("No token found in localStorage");
    return {};
  }
  return { Authorization: `Bearer ${access_token}` };
};

export const RoverDataService = async () => {
  const response = await axiosInstance.get(ROVER_DATA.GET_ROVERDATA);

  return response.data.data;
};

export const createRoverMaintenanceInstantService = async (
  defect_id,
  payload,
) => {
  const response = await axiosInstance.post(
    ROVER_DATA.CREATE_ROVER_MAINTENANCE_INSTANT(defect_id),
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};

export const createRoverMaintenanceScheduleService = async (
  defect_id,
  payload,
) => {
  const response = await axiosInstance.post(
    ROVER_DATA.CREATE_ROVER_MAINTENANCE_SCHEDULE(defect_id),
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};

export const createRoverMaintenanceResolvedService = async (
  defect_id,
  payload,
) => {
  const response = await axiosInstance.post(
    ROVER_DATA.CREATE_ROVER_MAINTENANCE_RESOLVED(defect_id),
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};
