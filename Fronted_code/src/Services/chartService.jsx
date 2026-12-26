import axiosInstance from '../api/axiosInstance';
import { CHARTS_ENDPOINTS } from '../api/endpoints';

export const detectionChartService = async () => {
  const response = await axiosInstance.get(
    CHARTS_ENDPOINTS.GET_DETECTIONSOURCE
  );
  return response;
};

export const locationChartService = async () => {
  const response = await axiosInstance.get(CHARTS_ENDPOINTS.GET_LOCATIONTYPE);
  return response;
};

export const maintenanceChartService = async () => {
  const response = await axiosInstance.get(
    CHARTS_ENDPOINTS.GET_MAINTENANCESTATUS
  );
  return response;
};
