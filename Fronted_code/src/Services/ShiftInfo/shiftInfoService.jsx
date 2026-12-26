import axiosInstance from '../../api/axiosInstance';
import { DASHBOARD_SHIFT_INFO } from '../../api/endpoints';

export const DashboardShiftInfoService = async () => {
  const response = await axiosInstance.get(
    DASHBOARD_SHIFT_INFO.DASHBOARD_GET_SHIFT_INFO
  );
  return response.data;
};
