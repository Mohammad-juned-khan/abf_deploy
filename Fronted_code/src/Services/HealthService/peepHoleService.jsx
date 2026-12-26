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

// get shift
export const fetchPeepHoleShiftService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT);
  return response.data;
};
// get section
export const fetchPeepHoleSectionService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION);

  return response.data;
};
// get peephole
export const getPeepHoleService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_PEEP_HOLE);

  return response.data;
};

// create peephole

export const createPeepHoleService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_PEEP_HOLE,
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};

// update peephole
export const updatePeepHoleService = async (record_id, updateData) => {
  const response = await axiosInstance.put(
    `${MANUAL_DATA_ENTRY.UPDATE_PEEP_HOLE}/${record_id}`,
    updateData,
    { headers: getAuthHeader() },
  );

  return response.data;
};
// delete peephole

export const deletePeepHoleService = async ({ date, shift }) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_PEEP_HOLE,
    {
      data: { date, shift }, // DELETE must send body inside "data"
      headers: getAuthHeader(),
    },
  );

  return response.data;
};
