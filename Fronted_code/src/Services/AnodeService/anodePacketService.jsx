import axiosInstance from "../../api/axiosInstance";
import { ANODEPACKET_DATA } from "../../api/endpoints";

// DO NOT TOUCH – KEEP AS IS (STATUS & DATA)

export const AnodePacketData = async () => {
  const response = await axiosInstance.get(ANODEPACKET_DATA.GET_ANODEDATA);
  //console.log('anode packet data in service ', response.data);
  return response.data;
};

export const AnodePacketStatus = async () => {
  const response = await axiosInstance.get(ANODEPACKET_DATA.GET_ANODESTATS);
  return response;
};

// FIXED: MUST RETURN DATA

export const fetchAnodeDetailsServices = async () => {
  const response = await axiosInstance.get(ANODEPACKET_DATA.GET_ANODE_DETAILS);
  //console.log('anode details data in service ---->', response.data);
  return response.data;
};

export const updateAnodeDetailsService = async (updateData) => {
  const response = await axiosInstance.put(
    ANODEPACKET_DATA.UPDATE_ANODE_DETAILS,
    updateData,
  );
  return response.data;
};

export const updateAnodePacketDetailsService = async (updateData) => {
  const response = await axiosInstance.put(
    ANODEPACKET_DATA.UPDATE_ANODE_PACKET_DETAILS,
    updateData,
  );
  return response.data;
};

export const fetchAnodeImageService = async (sn) => {
  const response = await axiosInstance.get(`/api/anode/image/${sn}`, {
    responseType: "blob", // VERY IMPORTANT
  });

  // Convert blob → usable image URL
  const imageUrl = URL.createObjectURL(response.data);
  return imageUrl;
};

export const fetchAnodePacketImageService = async (sn) => {
  const response = await axiosInstance.get(`/api/anode-packet/image/${sn}`, {
    responseType: "blob", // VERY IMPORTANT
  });

  // Convert blob → usable image URL
  const imageUrl = URL.createObjectURL(response.data);
  return imageUrl;
};
