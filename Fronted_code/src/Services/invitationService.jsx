import axiosInstance from '../api/axiosInstance';
import { INVITATION_ENDPOINTS } from '../api/endpoints';

export const fetchPendingInvitationsService = async () => {
  const response = await axiosInstance.get(INVITATION_ENDPOINTS.PENDING);
  return response.data;
};

export const cancelInvitationService = async (invitation_id) => {
  const response = await axiosInstance.delete(
    INVITATION_ENDPOINTS.CANCEL(invitation_id)
  );
  return response.data;
};
