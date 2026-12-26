import axiosInstance from "../../api/axiosInstance";
import { MANUAL_DATA_ENTRY } from "../../api/endpoints";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// GET SHIFT

export const fetchFoldingDampingShiftService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT);
  return response.data;
};

// GET SECTION

export const fetchFoldingDamperSectionService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION);

  return response.data;
};

// GET Folding Damper Repair List
export const getFoldingDamperService = async () => {
  const response = await axiosInstance.get(
    MANUAL_DATA_ENTRY.GET_FOLDING_DAMPER,
  );
  return response.data;
};

// CREATE Folding Damper Repair
export const createFoldingDamperService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_FOLDER_DAMPER,
    payload,
    { headers: getAuthHeader() },
  );
  return response.data;
};

// UPDATE Folding Damper Repair
export const updateFoldingDamperService = async (record_id, updateData) => {
  const response = await axiosInstance.put(
    `${MANUAL_DATA_ENTRY.UPDATE_FOLDER_DAMPER}/${record_id}`,
    updateData,
    { headers: getAuthHeader() },
  );
  return response.data;
};

// DELETE Folding Damper Repair
export const deleteFoldingDamperService = async ({ date, shift }) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_FOLDER_DAMPER,
    {
      data: { date, shift },
      headers: getAuthHeader(),
    },
  );

  return response.data;
};
