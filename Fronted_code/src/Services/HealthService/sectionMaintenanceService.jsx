import axiosInstance from "../../api/axiosInstance";
import { MANUAL_DATA_ENTRY } from "../../api/endpoints";

const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) {
    return {};
  }
  return { Authorization: `Bearer ${access_token}` };
};

// GET SHIFT

export const fetchShiftService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT);
  return response.data;
};

// GET SECTION

export const fetchSectionService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION);

  return response.data;
};

// CREATE MANUAL SECTION MAINTENANCE

export const createManualSectionMaintenanceService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_MANUAL_SECTION_MAINTENANCE,
    payload,
    { headers: getAuthHeader() },
  );

  //console.log('response for create manual section', response);
  return response.data;
};

// GET SECTION MAINTENANCE DATA FOR SHOWING IN TABLE

export const getSectionMaintenanceDataService = async () => {
  const response = await axiosInstance.get(
    MANUAL_DATA_ENTRY.GET_SECTION_MAINTENANCE_DATA,
  );
  //console.log('response of geting section maintenance data ', response);
  return response.data;
};

export const updateSectionMaintenanceService = async (
  record_id,
  updateData,
) => {
  const response = await axiosInstance.put(
    `${MANUAL_DATA_ENTRY.UPDATE_SECTION_MAINTENANCE}/${record_id}`,
    updateData,
    { headers: getAuthHeader() },
  );

  return response.data;
};

export const deleteSectionMaintenanceService = async ({ date, shift }) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_SECTION_MAINTENANCE,
    {
      data: { date, shift }, // DELETE must send body inside "data"
      headers: getAuthHeader(),
    },
  );

  return response.data;
};
