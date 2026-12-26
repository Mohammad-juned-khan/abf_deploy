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
export const fetchCorbelPlateShiftService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT);

  return response.data;
};

// get section
export const fetchCorberlPlateSectionService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION);

  return response.data;
};

// get corbel u plate

export const getCorbelPlateService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_CORBEL_UPLATE);
  return response.data;
};

// create corbel u plate
export const createCorbelPlateService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_CORBEL_UPLATE,
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};

// update corbel u plate

export const updateCorbelPlateService = async (record_id, updateData) => {
  const response = await axiosInstance.put(
    `${MANUAL_DATA_ENTRY.UPDATE_CORBEL_UPLATE}/${record_id}`,
    updateData,
    { headers: getAuthHeader() },
  );

  return response.data;
};

// delete corbel u plate

export const deleteCobalPlateService = async ({ date, shift }) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_CORBEL_UPLATE,
    {
      data: { date, shift }, // DELETE must send body inside "data"
      headers: getAuthHeader(),
    },
  );

  return response.data;
};
