import { useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
//import Hindalco from "../../assets/images/Hindalco-logo.png";
import OnboardingLeftPanel from "../../components/OnboardingLeftPanel";
import toastService from "../../components/toastService";
import { verifyResetPassword } from "../../features/auth/authSlice";

import OtpInput from "react-otp-input";

function VerifyResetPassword() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const email = new URLSearchParams(location.search).get("email");

  //const token = new URLSearchParams(location.search).get('reset_token')
  const [otp, setOtp] = useState("");

  const handleVerify = async () => {
    if (!otp) {
      toastService.error("Please enter the OTP");
      return;
    }

    try {
      const res = await dispatch(verifyResetPassword({ email, otp })).unwrap();
      toastService.success("OTP verified successfully");
      navigate(`/reset-password-otp?token=${res.reset_token}`);
    } catch (error) {
      toastService.error(String(error));
    }
  };

  return (
    <div className="flex flex-row items-center justify-center bg-white w-[100vw] h-[100vh] overflow-hidden font-urbanist">
      {/* ===== Left Image Section ===== */}

      <OnboardingLeftPanel />
      {/* ===== Right Forgot Password Section ===== */}

      <div className="w-[35%] h-[95vh] bg-[#EBF2F4] rounded-[2rem] relative flex flex-col items-center p-[4%] ml-[2%] mr-[3%]">
        {/* Top Section */}
        <div className="flex flex-col items-center justify-center flex-grow">
          {/* <img
            src={Hindalco}
            alt="Hindalco logo"
            className="w-[7vw] h-auto object-contain mb-10"
          /> */}

          {/* Heading */}
          <h1 className="font-urbanist font-semibold text-[2rem] leading-[120%] text-[#2480C3] text-center mb-2">
            Forget Password
          </h1>

          <p className="font-urbanist font-normal text-[1rem] leading-[120%] text-[#2480C3] text-center mb-6">
            Enter Verification Code
          </p>

          <div className="flex flex-col items-center justify-center w-full p-2">
            <OtpInput
              value={otp}
              onChange={setOtp}
              numInputs={4}
              renderSeparator={<span className="mx-1 text-gray-400"> </span>}
              renderInput={(props) => (
                <input
                  {...props}
                  className="
       w-[3.5vw]
     
          text-center 
          text-lg 
          font-semibold 
          text-gray-800
          rounded-[10px] 
          border 
          border-[#2480C3] 
          focus:outline-none 
          focus:ring-2 
          focus:ring-[#2480C3]
          transition-all 
       
          placeholder-gray-400
        "
                  style={{
                    padding: "12px 25px",
                    gap: "10px",
                    opacity: 1,
                  }}
                />
              )}
            />

            {/* Verify Button */}
            <button
              onClick={handleVerify}
              className="
       w-[15vw] h-[5vh]
     
      mt-[10%]
      bg-[#2DAFE6] 
      text-white 
      rounded-[10px] 
      font-urbanist 
      text-[18px] 
      font-medium  
      transition-all 
     
    "
            >
              Continue
            </button>
          </div>
        </div>

        {/* Bottom Right */}
        <div className="font-urbanist  text-[1.1rem] font-light text-black w-full flex justify-end gap-1 ml-[2rem]">
          Know About Our{" "}
          <a href="#" className="font-medium underline text-[1rem]">
            T&C
          </a>
        </div>
      </div>
    </div>
  );
}

export default VerifyResetPassword;
