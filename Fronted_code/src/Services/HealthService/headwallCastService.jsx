import axiosInstance from "../../api/axiosInstance";
import { MANUAL_DATA_ENTRY } from "../../api/endpoints";

const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) {
    //console.error('No access_token found in localStorage');
    return {};
  }
  return { Authorization: `Bearer ${access_token}` };
};

// shift
export const fetchHeadwallCastShiftService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT);

  return response.data;
};

// create
export const createHeadwallCastService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_HEADWALL_CAST,
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};

// get headwall cast data
export const getHeadwallCastService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_HEADWALL_CAST);

  return response.data;
};

// GET HEADWALL NO
export const getHeadwallCastNumberService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_HEADWALL_NO);
  return response.data;
};
// update
export const updateHeadwallCastService = async (record_id, updateData) => {
  const response = await axiosInstance.put(
    `${MANUAL_DATA_ENTRY.UPDATE_HEADWALL_CAST}/${record_id}`,
    updateData,
    { headers: getAuthHeader() },
  );

  return response.data;
};

// delete
export const deleteHeadwallCastService = async ({ date, shift }) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_HEADWALL_CAST,
    {
      data: { date, shift }, // DELETE must send body inside "data"
      headers: getAuthHeader(),
    },
  );

  return response.data;
};
