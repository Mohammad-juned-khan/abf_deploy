import axiosInstance from "../api/axiosInstance";
import { MANUAL_DATA_ENTRY, SCHEDULE_TRACKER } from "../api/endpoints";
const getAuthHeader = () => {
  const access_token = localStorage.getItem("access_token");
  if (!access_token) {
    console.error("No access_token found in localStorage");
    return {};
  }
  return { Authorization: `Bearer ${access_token}` };
};
// SECTION DROPDOWN
export const fetchScheduleTrackerSectionService = async () => {
  const response = await axiosInstance.get(MANUAL_DATA_ENTRY.GET_SECTION);
  return response.data;
};

// MAIN TABLE DATA
export const fetchScheduleTrackerService = async () => {
  const response = await axiosInstance.get(
    SCHEDULE_TRACKER.GET_SCHEDULE_TRACKER,
  );

  return response; // full axios response
};

// EXPORT
export const exportScheduleTrackerService = async () => {
  const response = await axiosInstance.get(
    SCHEDULE_TRACKER.EXPORT_FOR_SCHEDULE_TRACKER,
    { responseType: "blob" },
  );
  return response;
};

// CREATE RESCHEDULE
export const createScheduleReshedule = async (payload) => {
  const response = await axiosInstance.post(
    SCHEDULE_TRACKER.CREATE_SCHEDULER_RESCHEDULE,
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};

// duct activity
// CREATE_SCHEDULER_DUCT
export const createSchedulerActivityService = async (payload) => {
  const response = await axiosInstance.post(
    SCHEDULE_TRACKER.CREATE_SCHEDULER_ACTIVITY,
    payload,
    { headers: getAuthHeader() },
  );

  return response.data;
};

// apply button service

export const applyScheduleChangesService = async () => {
  const response = await axiosInstance.post(
    SCHEDULE_TRACKER.CREATE_APPLY_BTN,
    {},
    { headers: getAuthHeader() },
  );

  return response.data;
};
