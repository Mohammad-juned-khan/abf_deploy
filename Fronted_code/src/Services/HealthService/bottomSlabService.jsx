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

export const fetchBottomSlabShiftService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT);
  //console.log('ftech shift data', response);
  return response.data;
};

// get section
export const fetchBottomSlabSectionService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION);

  //console.log('fetch section', response);
  return response.data;
};

// create Bottom Slab
export const createBottomSlabService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_BOTTOM_SLAB,
    payload,
    { headers: getAuthHeader() },
  );

  //console.log('response for create bottom slab section', response);
  return response.data;
};
//  get Bottom Slab

export const getBottomSlabService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_BOTTOM_SLAB);
  //console.log('response of geting bottom slab data ', response);
  return response.data;
};
// update Bottom Slab

export const updateBottomSlabService = async (record_id, updateData) => {
  const response = await axiosInstance.put(
    `${MANUAL_DATA_ENTRY.UPDATE_BOTTOM_SLAB}/${record_id}`,
    updateData,
    { headers: getAuthHeader() },
  );

  return response.data;
};
// Delete Bottom Slab

export const deleteBottomSlabService = async ({ date, shift }) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_BOTTOM_SLAB,
    {
      data: { date, shift }, // DELETE must send body inside "data"
      headers: getAuthHeader(),
    },
  );

  return response.data;
};
