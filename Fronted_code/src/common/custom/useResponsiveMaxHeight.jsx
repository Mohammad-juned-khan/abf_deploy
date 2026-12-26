import { useEffect, useState } from "react";

function useResponsiveMaxHeight() {
  const getHeight = () => {
    const { innerWidth: w, innerHeight: h } = window;

    /* -----------------------------
       HEIGHT-BASED (MOST IMPORTANT)
       ----------------------------- */

    // Very small screens / tablets / Nest Hub
    if (h <= 720) return "48vh";

    // Small laptops (768–800 height)
    //if (h <= 800) return "52vh";
    if (h <= 800) return "55vh";

    // Medium laptops (900 height: 1400x900, 1600x900)
    if (h <= 900) return "58vh";
    

    // Full HD (1920x1080)
    if (h <= 1080) return "62vh";

    // Large / Hi-DPI screens (2800x1800, 2K+)
    if (h <= 1800) return "70vh";

    /* -----------------------------
       WIDTH FALLBACK (RARE CASES)
       ----------------------------- */

    if (w <= 1366) return "58vh";
    if (w <= 1920) return "65vh";

    // Ultra-wide / 4K
    // return "72vh";
        return "72vh";
  };

  const [maxHeight, setMaxHeight] = useState(getHeight());

  useEffect(() => {
    const handleResize = () => setMaxHeight(getHeight());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return maxHeight;
}

export default useResponsiveMaxHeight;

// previous 
// import { useEffect, useState } from "react";

// function useResponsiveMaxHeight() {
//   const getHeight = () => {
//     const { innerWidth: w, innerHeight: h } = window;

//     // Very small / compact screens (Nest Hub, Very Small, old laptops)
//     if (h <= 720) return "48vh";

//     // Small laptops (MacBook 13, Surface, Zenbook)
//     if (h <= 800) return "52vh";

//     // Standard laptops (1366x768, 1440x900)
//     if (w <= 1366) return "58vh";

//     // Full HD laptops & desktops
//     if (w <= 1920) return "65vh";

//     // Large / 2K / 4K screens
//     return "70vh";
//   };

//   const [maxHeight, setMaxHeight] = useState(getHeight());

//   useEffect(() => {
//     const handleResize = () => setMaxHeight(getHeight());
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   return maxHeight;
// }

// export default useResponsiveMaxHeight;
