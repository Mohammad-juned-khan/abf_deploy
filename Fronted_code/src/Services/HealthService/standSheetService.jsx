import axiosInstance from "../../api/axiosInstance";
import { MANUAL_DATA_ENTRY } from "../../api/endpoints";

const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) {
    return {};
  }
  return { Authorization: `Bearer ${access_token}` };
};

// get shift

export const fetchStandSheetShiftService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT);
  return response.data;
};

// get stand sheet

export const fetchStandSheetService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_STAND_SHEET);
  return response.data;
};

// create stand sheet

export const createStandSheetService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_STAND_SHEET,
    payload,
    { headers: getAuthHeader() },
  );
  return response.data;
};

// update stand sheet
export const updateStandSheetService = async (id, updateData) => {
  const response = await axiosInstance.put(
    `${MANUAL_DATA_ENTRY.UPDATE_STAND_SHEET}/${id}`,
    updateData,
    { headers: getAuthHeader() },
  );
  return response.data;
};

// delete stand sheet
export const deleteStandSheetService = async ({ date, shift }) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_STAND_SHEET,
    {
      data: { date, shift }, // DELETE must send body inside "data"
      headers: getAuthHeader(),
    },
  );
  return response.data;
};
