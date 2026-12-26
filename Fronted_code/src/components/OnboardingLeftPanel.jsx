import OnboardImage3 from '../assets/images/Frame 2095585751 (1).jpg';

function OnboardingLeftPanel() {
  return (
    <div className="relative w-[65%] h-[95vh] ml-[2%] flex flex-col">
      <img
        src={OnboardImage3}
        alt="onboarding"
        className="w-full h-full object-center rounded-[3vw]"
      />

      <div className="absolute top-[80%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center flex flex-col items-center w-full">
        {/* Title */}
        <h1 className=" font-normal font-urbanist text-[2.5rem] leading-[120%]  mb-[25rem] text-center text-[#358FC4]">
          {/* Access your Anode Furnace AI account */}
          AI-Powered Defect Detection & Intelligent Monitoring System
        </h1>

        {/* Subtitle lines */}
        {/* <div className="font-urbanist flex flex-col items-center justify-center text-center max-w-[50vw]">
          <span className=" font-light text-[2.175rem] leading-[120%] ">
            Access your Anode Furnace AI account
          </span>
        </div> */}
      </div>
    </div>
  );
}

export default OnboardingLeftPanel;





// ya shi ha inlogo ko chnage tha ki heading hata do vo hatado 

// import OnboardImage3 from '../assets/images/Frame 2095585751 (1).jpg';

// function OnboardingLeftPanel() {
//   return (
//     <div className="relative w-[65%] h-[95vh] ml-[2%] flex flex-col">
//       <img
//         src={OnboardImage3}
//         alt="onboarding"
//         className="w-full h-full object-center rounded-[3vw]"
//       />

//       <div className="absolute top-[80%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center flex flex-col items-center w-full">
//         {/* Title */}
//         <h1 className=" font-normal font-urbanist text-[1.7rem] leading-[120%]  mb-[1rem] text-center">
//           {/* Access your Anode Furnace AI account */}
//           AI-Powered Defect Detection & Intelligent Monitoring System
//         </h1>

//         {/* Subtitle lines */}
//         <div className="font-urbanist flex flex-col items-center justify-center text-center max-w-[50vw]">
//           <span className=" font-light text-[2.175rem] leading-[120%] ">
//             Access your Anode Furnace AI account
//           </span>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default OnboardingLeftPanel;
