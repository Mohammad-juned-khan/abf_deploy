import axiosInstance from "../../api/axiosInstance";
import { MANUAL_DATA_ENTRY } from "../../api/endpoints";
const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) {
    // console.error('No access_token found in localStorage');
    return {};
  }
  return { Authorization: `Bearer ${access_token}` };
};

// get shift
export const fetchCastIronShiftService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT);
  return response.data;
};
// get section
export const fetchCastIronSectionService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION);

  return response.data;
};

// get cast iron

export const getCasteIronService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_CASTIRON_RING);
  return response.data;
};

// create cast iron

export const createCasteIronService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_CASTIRON_RING,
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};

// update cast iron

export const updateCasteIronService = async (record_id, updateData) => {
  const response = await axiosInstance.put(
    `${MANUAL_DATA_ENTRY.UPDATE_CASTIRON_RING}/${record_id}`,
    updateData,
    { headers: getAuthHeader() },
  );

  return response.data;
};

// delete caste iron

export const deleteCasteIronService = async ({ date, shift }) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_CASTIRON_RING,
    {
      data: { date, shift }, // DELETE must send body inside "data"
      headers: getAuthHeader(),
    },
  );

  return response.data;
};
