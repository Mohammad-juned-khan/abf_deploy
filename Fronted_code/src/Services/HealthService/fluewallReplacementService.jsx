import axiosInstance from "../../api/axiosInstance";
import { MANUAL_DATA_ENTRY } from "../../api/endpoints";

const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) return {};
  return { Authorization: `Bearer ${access_token}` };
};

// FETCH SECTION LIST
export const fetchFluewallReplacementSectionService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION);

  // console.log("fetch fluewalllReplacement section------",response)
  return response.data;
};

// CREATE
export const createFluewallReplacementService = async (payload) => {
  const response = await axiosInstance.post(
    MANUAL_DATA_ENTRY.CREATE_FLUEWALL_REPLACEMENT,
    payload,
    { headers: getAuthHeader() },
  );
  //console.log("create fluewall replacement -----",response);
  return response.data;
};

// GET LIST

export const getFluewallReplacementService = async () => {
  const response = await axiosInstance.get(
    MANUAL_DATA_ENTRY.GET_FLUEWALL_REPLACEMET,
  );

  //console.log("get fluewall replacement -----",response)
  return response.data;
};

// UPDATE
export const updateFluewallReplacementService = async (
  record_id,
  updateData,
) => {
  const response = await axiosInstance.put(
    MANUAL_DATA_ENTRY.UPDATE_FLUEWALL_REPLACEMENT(record_id),
    updateData,
    { headers: getAuthHeader() },
  );

  //console.log("update fluwwalll replacement-----",response);
  return response.data;
};

// DELETE

export const deleteFluewallReplacementService = async ({
  section_no,
  fluewall_no,
}) => {
  const response = await axiosInstance.delete(
    MANUAL_DATA_ENTRY.DELETE_FLUEWALL_REPLACEMENT,
    {
      data: { section_no, fluewall_no },
      headers: getAuthHeader(),
    },
  );
  //console.log("delete fluewall replacement---",response);
  return response.data;
};
