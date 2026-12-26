import { useEffect, useState } from "react";
import OtpInput from "react-otp-input";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import toastService from "../../components/toastService";
import { registerUserVerify } from "../../features/users/usersSlice";
function RegisterOTP() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const [token, setToken] = useState("");
  const [otp, setOtp] = useState("");
  const [showModal, setShowModal] = useState(true);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tokenFromUrl = searchParams.get("token");

    if (tokenFromUrl) {
      setToken(tokenFromUrl);
    } else {
      toastService.error("Invalid or missing token in URL.");
    }
  }, [location.search]);

  // const handleSubmit = async (e) => {
  //   e.preventDefault();

  //   if (!token) return toastService.error('Missing token.');
  //   if (!otp) return toastService.error('Please enter OTP.');

  //   const res = await dispatch(registerUserVerify({ token, otp }));

  //   if (res.meta.requestStatus === 'fulfilled') {
  //     toastService.success('OTP verified successfully!');
  //     navigate(`/register/form?token=${token}&otp=${otp}`); //  Pass OTP too
  //   }
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) return toastService.error("Missing token.");
    if (!otp) return toastService.error("Please enter OTP.");

    try {
      await dispatch(registerUserVerify({ token, otp })).unwrap();

      // ✅ Success
      toastService.success("OTP verified successfully!");
      navigate(`/register/form?token=${token}&otp=${otp}`);
    } catch (err) {
      // ✅ Error from backend (Invalid OTP)
      toastService.error(String(err))
    }
  };

  if (!showModal) return null;
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm z-50">
      <div className="bg-white shadow-2xl rounded-2xl w-full max-w-sm overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center  bg-[#EBF2F4] px-5 py-3 border-b border-[#D3EAF4]">
          <h2 className="text-xl font-semibold text-gray-800">
            OTP Verification
          </h2>
          <button
            onClick={() => setShowModal(false)}
            type="button"
            className="text-gray-500 text-2xl leading-none hover:text-gray-700 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-8">
          <p className="text-sm text-gray-600 text-center mb-6">
            Please enter the 4-digit OTP sent to your email.
          </p>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col items-center gap-6"
          >
            {/* OTP Inputs */}
            <OtpInput
              value={otp}
              onChange={setOtp}
              numInputs={4}
              renderSeparator={<span className="mx-2 text-gray-400"> </span>}
              renderInput={(props) => (
                <input
                  {...props}
                  style={{
                    boxShadow: "inset 0px -1px 0px rgba(255, 255, 255, 0.18)",
                  }}
                  className="w-12 h-12 lg:w-14 lg:h-14 text-center text-lg text-black font-semibold border-[#27A5CC]  bg-gray-50 rounded-lg border  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#27A5CC] transition-all duration-200"
                />
              )}
            />

            {/* Verify Button */}
            <button
              type="submit"
              className="w-full bg-[#2DAFE6] text-white font-semibold py-2.5 rounded-lg hover:bg-[#27A5CC] transition-all duration-200 shadow-md"
            >
              Verify OTP
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default RegisterOTP;
