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

// GET SHIFT

export const fetchBurnerCastShiftService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT);
  // console.log('ftech Burner cast shift data', response);
  return response.data;
};

// GET SECTION

export const fetchBurnerCastSectionService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION);

  //console.log('fetch Burner cast section', response);
  return response.data;
};

// CREATE MANUAL SECTION MAINTENANCE

export const createBurnerCastService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_BURNER_CAST,
    payload,
    { headers: getAuthHeader() },
  );

  //console.log('response for create Burner cast', response);
  return response.data;
};

// GET SECTION MAINTENANCE DATA FOR SHOWING IN TABLE

export const getBurnerCastService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_BURNER_CAST);
  //console.log('response of geting Burner cast data ', response);
  return response.data;
};

export const updateBurnerCastService = async (record_id, updateData) => {
  const response = await axiosInstance.put(
    `${MANUAL_DATA_ENTRY.UPDATE_BURNER_CAST}/${record_id}`,
    updateData,
    { headers: getAuthHeader() },
  );

  return response.data;
};

export const deleteBurnerCastService = async ({ date, shift }) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_BURNER_CAST,
    {
      data: { date, shift }, // DELETE must send body inside "data"
      headers: getAuthHeader(),
    },
  );

  return response.data;
};
