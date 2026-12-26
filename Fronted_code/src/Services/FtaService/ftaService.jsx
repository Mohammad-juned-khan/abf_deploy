import axiosInstance from "../../api/axiosInstance";

import { FTA_DATA } from "../../api/endpoints";
const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) {
    console.error("No token found in localStorage");
    return {};
  }
  return { Authorization: `Bearer ${access_token}` };
};

export const fetchFtaService = async () => {
  const response = await axiosInstance.get(FTA_DATA.GET_FTA);

  //console.log('fetch fta data ', response);
  return response.data.data;
};

export const createFtaMaintenanceInstantService = async (
  defect_id,
  payload,
) => {
  const response = await axiosInstance.post(
    FTA_DATA.CREATE_FTA_MAINTENANCE_INSTANT(defect_id),
    payload,
    { headers: getAuthHeader() },
  );

  // console.log("create fta mainte Instant", response);
  return response.data;
};

export const createFtaMaintenanceScheduleService = async (
  defect_id,
  payload,
) => {
  const response = await axiosInstance.post(
    FTA_DATA.CREATE_FTA_MAINTENANCE_SCHEDULE(defect_id),
    payload,
    { headers: getAuthHeader() },
  );

  // console.log("create Fta maint Schedule", response);
  return response.data;
};

export const createFtaMaintenanceResolvedService = async (
  defect_id,
  payload,
) => {
  const response = await axiosInstance.post(
    FTA_DATA.CREATE_FTA_MAINTENANCE_RESOLVED(defect_id),
    payload,
    { headers: getAuthHeader() },
  );

  //console.log(" Fta maint resolved Schedule", response);
  return response.data;
};

// GET DATE FOR MAINTENANCE SCHEDULE

export const fetchFtaDateForMaintenanceScheduleService = async (section_no) => {
  //console.log("[SERVICE] section_no received:", section_no);
  const response = await axiosInstance.get(
    FTA_DATA.GET_DATE_MAINTENANCE_SCHEDULE(section_no),
    { headers: getAuthHeader() },
  );

  //console.log("[SERVICE] FULL RESPONSE:", response);

  return response.data;
};
