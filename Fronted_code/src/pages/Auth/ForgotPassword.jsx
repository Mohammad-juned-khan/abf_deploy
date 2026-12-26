import { useEffect, useState } from "react";
import { BiArrowBack } from "react-icons/bi";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import CustomInput from "../../common/custom/CustomInput";
import toastService from "../../components/toastService";
import { forgotPassword } from "../../features/auth/authSlice";

import CustomButton from "../../common/custom/CustomButton";
import OnboardingLeftPanel from "../../components/OnboardingLeftPanel";

//import Hindalco from "../../assets/images/Hindalco-logo.png";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [emailSend, setEmailSend] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const handleOnSubmit = async (e) => {
    e.preventDefault();
    try {
      // await dispatch(forgotPassword({ email })).unwrap();
      await dispatch(
        forgotPassword({ email: email.trim().toLowerCase() }),
      ).unwrap();
      toastService.success(
        "We have sent an email for OTP verification on your registered Email Id",
      );
      setEmailSend(true);

      navigate(`/verify-reset-otp?email=${email}`);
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
          {/* Logo */}
          {/* <img
            src={Hindalco}
            alt="Hindalco logo"
            className="w-[7vw] h-auto object-contain mb-10"
          /> */}

          {/* Heading */}
          <h1 className="font-urbanist font-semibold text-[2.25rem] leading-[120%] text-[#2480C3] text-center mb-2">
            Forget Password
          </h1>

          <p className="font-urbanist font-normal text-[0.875rem] leading-[120%] text-[#2480C3] text-center mb-6">
            Enter your email to Forget your password. We’ll send instructions.
          </p>

          {/* Form */}
          <form
            onSubmit={handleOnSubmit}
            className="flex flex-col gap-4 w-full max-w-[25vw]"
          >
            <div className="flex flex-col gap-1">
              <CustomInput
                label="Email"
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                icon={
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M1.5 5.25L2.25 4.5H21.75L22.5 5.25V18.75L21.75 19.5H2.25L1.5 18.75V5.25ZM3 6.8025V18H21V6.804L12.465 13.35H11.55L3 6.8025ZM19.545 6H4.455L12 11.8035L19.545 6Z"
                      fill="#B5B5B5"
                    />
                  </svg>
                }
                required={true}
                className="!h-[42px]" // ⬅ Slightly shorter input height
              />
            </div>

            <CustomButton
              type="submit"
              loading={loading}
              // className="w-[405px] h-[48px] "
              className="w-full h-[5vh] "
            >
              Verify Email
            </CustomButton>
          </form>
        </div>

        {/* Bottom Section */}
        <div className="absolute bottom-[4vw] left-0 right-0 px-[4%] flex items-center justify-between text-sm">
          {/* Bottom Left */}
          <Link
            to="/"
            className="flex font-urbanist items-center gap-2 text-[#395c9c] hover:text-[#2480C3] transition"
          >
            <BiArrowBack /> Back To Login
          </Link>

          {/* Bottom Right */}
          <div className="font-urbanist  text-[1.1rem] font-light text-black">
            Know About Our{" "}
            <a href="#" className="font-medium underline text-[1rem]">
              T&C
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
