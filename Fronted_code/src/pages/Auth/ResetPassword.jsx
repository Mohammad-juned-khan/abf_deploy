import { useState } from "react";

import { BiArrowBack } from "react-icons/bi";
import { LuDot } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
//import Hindalco from "../../assets/images/Hindalco-logo.png";

import CustomInput from "../../common/custom/CustomInput";
import OnboardingLeftPanel from "../../components/OnboardingLeftPanel";
import toastService from "../../components/toastService";
import { resetPassword } from "../../features/auth/authSlice";

import CustomButton from "../../common/custom/CustomButton";
function ResetPassword() {
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const { password, confirmPassword } = formData;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const { loading } = useSelector((state) => state.auth);

  const [rules, setRules] = useState({
    lowerCase: false,
    upperCase: false,
    digit: false,
    specialChar: false,
    minLength: false,
  });

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, password: value }));

    setRules({
      lowerCase: /[a-z]/.test(value),
      upperCase: /[A-Z]/.test(value),
      digit: /[0-9]/.test(value),
      specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(value),
      minLength: value.length >= 8,
    });
  };

  const handleOnChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleOnSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toastService.error("Passwords do not match");
      return;
    }

    if (!Object.values(rules).every(Boolean)) {
      toastService.error("Password does not meet all requirements");
      return;
    }

    const result = await dispatch(
      resetPassword({
        token, // from useSearchParams
        new_password: password,
        confirm_password: confirmPassword,
      }),
    );

    if (result?.meta?.requestStatus === "fulfilled") {
      navigate("/reset-complete");
    } else {
      toastService.error("Failed to reset password. Try again.");
    }
  };

  return (
    <div className="flex flex-row items-center justify-center bg-white w-[100vw] h-[100vh] overflow-hidden font-urbanist">
      {/* ===== Left Image Section ===== */}

      <OnboardingLeftPanel />
      {/* RIGHT-PART SECTION */}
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
            Create Password
          </h1>

          <p className="font-urbanist font-normal text-[0.875rem] leading-[120%] text-[#2480C3] text-center mb-6">
            Create Your New Password
          </p>

          <form
            onSubmit={handleOnSubmit}
            className="flex flex-col gap-4 w-full max-w-[35vw]"
          >
            <div className="flex flex-col gap-1 w-[25vw]">
              <CustomInput
                label="New Password"
                icon={
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M20 12C20 10.897 19.103 10 18 10H17V7C17 4.243 14.757 2 12 2C9.243 2 7 4.243 7 7V10H6C4.897 10 4 10.897 4 12V20C4 21.103 4.897 22 6 22H18C19.103 22 20 21.103 20 20V12ZM9 7C9 5.346 10.346 4 12 4C13.654 4 15 5.346 15 7V10H9V7Z"
                      fill="#B5B5B5"
                    />
                  </svg>
                }
                name="password"
                type="password"
                value={password}
                onChange={handlePasswordChange}
                required
                placeholder="New Password"
                className="w-full text-[1rem]"
              />
              {/* Confirm Password */}
              <div className="relative">
                <CustomInput
                  label="Confirm New Password"
                  icon={
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M20 12C20 10.897 19.103 10 18 10H17V7C17 4.243 14.757 2 12 2C9.243 2 7 4.243 7 7V10H6C4.897 10 4 10.897 4 12V20C4 21.103 4.897 22 6 22H18C19.103 22 20 21.103 20 20V12ZM9 7C9 5.346 10.346 4 12 4C13.654 4 15 5.346 15 7V10H9V7Z"
                        fill="#B5B5B5"
                      />
                    </svg>
                  }
                  name="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={handleOnChange}
                  placeholder="Enter Your Confirm new password"
                  className="w-full text-[1rem]"
                  required
                />
              </div>

              {/* PASSWORD RULES  */}
              <div className="flex flex-col gap-[0.2rem] text-xs ml-3 mb-[2rem]">
                <span
                  className={`flex items-center gap-1 ${
                    rules.minLength ? "text-green-500" : "text-red-500"
                  }`}
                >
                  <LuDot /> Minimum 8 characters
                </span>

                <span
                  className={`flex items-center gap-1 ${
                    rules.upperCase ? "text-green-500" : "text-red-500"
                  }`}
                >
                  <LuDot /> At least one uppercase letter (A–Z)
                </span>

                <span
                  className={`flex items-center gap-1 ${
                    rules.lowerCase ? "text-green-500" : "text-red-500"
                  }`}
                >
                  <LuDot /> At least one lowercase letter (a–z)
                </span>

                <span
                  className={`flex items-center gap-1 ${
                    rules.digit ? "text-green-500" : "text-red-500"
                  }`}
                >
                  <LuDot /> At least one digit (0–9)
                </span>

                <span
                  className={`flex items-center gap-1 ${
                    rules.specialChar ? "text-green-500" : "text-red-500"
                  }`}
                >
                  <LuDot /> At least one special character (@$%# etc.)
                </span>
              </div>

              {/* Submit Button */}

              <CustomButton type="submit" className="w-full h-[5vh] ">
                Create
              </CustomButton>
            </div>
          </form>
          {/* Bottom Section */}
          <div className="absolute bottom-[2.5vw] left-0 right-0 px-[4%] flex items-center justify-between text-sm gap-1">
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
    </div>
  );
}

export default ResetPassword;
