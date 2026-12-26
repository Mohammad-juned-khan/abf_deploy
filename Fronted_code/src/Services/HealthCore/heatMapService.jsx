import axiosInstance from "../../api/axiosInstance";
import { HEALTHCORE } from "../../api/endpoints";

// GET HEAT MAP SUMMARY DATA
export const getCoreHeatMapDataService = async () => {
  try {
    const res = await axiosInstance.get(HEALTHCORE.GET_HEATMAP_DATA);

    //console.log("Heat map core data hh -----", res.data);
    return res.data.data;
  } catch (error) {
    //console.error("Fetch Heat map core Error:", error);
    throw error;
  }
};


// import axiosInstance from "../../api/axiosInstance";
// import { HEALTHCORE } from "../../api/endpoints";

// // GET HEAT MAP SUMMARY DATA
// export const getCoreHeatMapDataService = async (year) => {
//   try {
//     const res = await axiosInstance.get(HEALTHCORE.GET_HEATMAP_DATA(year));

//     console.log("year",year)

//     console.log("Heat map core data hh -----", res.data);
//     return res.data.data;
//   } catch (error) {
//     //console.error("Fetch Heat map core Error:", error);
//     throw error;
//   }
// };
