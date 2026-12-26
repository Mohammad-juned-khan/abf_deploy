import axiosInstance from "../../api/axiosInstance";
import { HEALTHCORE } from "../../api/endpoints";

const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) {
    //console.error("No access_token found in localStorage");
    return {};
  }
  return { Authorization: `Bearer ${access_token}` };
};

// GET HEALTH SECTION TABLE DATA
export const getHealthCoreDataService = async (section, year) => {
  const res = await axiosInstance.get(
    HEALTHCORE.GET_HEALTH_SECTION_TABEL_DATA(section, year),
  );

  //console.log("core data -----", res);

  // API response shape:
  // { data: { scores, conditions, date_wise, section, generated_at } }
  return res.data;
};

// create

export const CreateHealthCoreRemarkService = async (payload) => {
  const response = await axiosInstance.post(
    HEALTHCORE.CREATE_HEALTH_REMARKS,
    payload,
    { headers: getAuthHeader() },
  );

  //console.log("response for create Health Remark", response);
  return response.data;
};

// get Health core monthley summary

export const getHealthCoreMonthSummary = async () => {
  const res = await axiosInstance.get(
    HEALTHCORE.GET_HEALTH_CORE_MONTHLY_SUMMARY,
  );
  //console.log("Helath Core Month Summary", res);
  return res.data;
};
