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
export const fetchTopBlockShiftService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT);
  return response.data;
};
// get section
export const fetchTopBlockSectionService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION);
  return response.data;
};
// create top block
export const createtopBlockService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_TOP_BLOCK,
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};

// get top block
export const getTopBlockDataService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_TOP_BLOCK);
  return response.data;
};

// update top block

export const updateTopBlockService = async (record_id, updateData) => {
  const response = await axiosInstance.put(
    `${MANUAL_DATA_ENTRY.UPDATE_TOP_BLOCK}/${record_id}`,
    updateData,
    { headers: getAuthHeader() },
  );

  return response.data;
};

// delete top block

export const deleteTopBlockService = async ({ date, shift }) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_TOP_BLOCK,
    {
      data: { date, shift }, // DELETE must send body inside "data"
      headers: getAuthHeader(),
    },
  );

  return response.data;
};
