import axiosInstance from "../../api/axiosInstance";
import { ROVER_INITIALIZE } from "../../api/endpoints";
import { MANUAL_DATA_ENTRY } from "../../api/endpoints";
// Auth Header
const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) {
    return {};
  }
  return { Authorization: `Bearer ${access_token}` };
};

//  GET SECTION MASTER

export const getSectionMasterService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION, {
    headers: getAuthHeader(),
  });

  return response.data;
};

//  GET SHIFT MASTER

export const getShiftMasterService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SHIFT, {
    headers: getAuthHeader(),
  });

  return response.data;
};

//  GET ROVER INITIATIONS LIST

export const getRoverInitiationsService = async () => {
  const response = await axiosInstance.get(
    ROVER_INITIALIZE.GET_ROVER_INITIALIZE_DATA,
    { headers: getAuthHeader() },
  );

  return response.data.data;
};

//  CREATE ROVER INITIATE

export const createRoverInitiateService = async (payload) => {
  const response = await axiosInstance.post(
    ROVER_INITIALIZE.CREATE_ROVER_INITIATE,
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};

//  EDIT ROVER INITIATE

export const editRoverInitiateService = async (initiation_id, payload) => {
  const response = await axiosInstance.put(
    ROVER_INITIALIZE.EDIT_ROVER_INITIATE(initiation_id),
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};

//  CLOSE ROVER INITIATE

export const closeRoverInitiateService = async (initiation_id) => {
  const response = await axiosInstance.post(
    ROVER_INITIALIZE.CLOSE_ROVER_INITIATE(initiation_id),
    {},
    { headers: getAuthHeader() },
  );

  return response.data;
};
