import axiosInstance from "../../api/axiosInstance";
import { MANUAL_DATA_ENTRY } from "../../api/endpoints";

const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) return {};
  return { Authorization: `Bearer ${access_token}` };
};

export const fetchErShiftService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT);
  // console.log('ftech shift data', response);
  return response.data;
};

// GET SECTION

export const fetchErSectionService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION);

  //console.log('fetch section', response);
  return response.data;
};
// GET ER CLEANING LIST
export const fetchErCleaningService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_ER_CLEANING);
  //console.log('ER Cleaning List:', response);
  return response.data;
};

// CREATE ER CLEANING
export const createErCleaningService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_ER_CLEANING,
    payload,
    { headers: getAuthHeader() },
  );
  //console.log('Create ER Cleaning:', response);
  return response.data;
};

// UPDATE ER CLEANING

export const updateErCleaningService = async (cleaning_id, payload) => {
  const response = await axiosInstance.put(
    `${MANUAL_DATA_ENTRY.UPDATE_ER_CLEANING}/${cleaning_id}`,
    payload,
    { headers: getAuthHeader() },
  );
  return response.data;
};

// DELETE ER CLEANING
export const deleteErCleaningService = async ({ date, shift }) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_ER_CLEANING,
    {
      data: { date, shift },
      headers: getAuthHeader(),
    },
  );

  return response.data;
};
