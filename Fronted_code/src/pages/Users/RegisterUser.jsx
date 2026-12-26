import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import {
  inviteUserVerify,
  registerUser,
} from "../../features/users/usersSlice";

import toastService from "../../components/toastService";

import CustomInput from "../../common/custom/CustomInput";

import { useNavigate } from "react-router-dom";
import CustomButton from "../../common/custom/CustomButton";

export default function RegisterUser() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    role_id: "",
    designation_id: "",
    first_name: "",
    last_name: "",
  });
  const [token, setToken] = useState("");

  const { loading, error } = useSelector((state) => state.users || {});
  const [otp, setOtp] = useState("");

  // Load token + invite details

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tokenFromUrl = searchParams.get("token");
    const otpFromUrl = searchParams.get("otp");

    if (tokenFromUrl) {
      setToken(tokenFromUrl);
    }

    if (otpFromUrl) {
      setOtp(otpFromUrl);
    }

    if (tokenFromUrl) {
      dispatch(inviteUserVerify(tokenFromUrl)).then((res) => {
        if (
          res.meta.requestStatus === "fulfilled" &&
          res.payload?.data?.email
        ) {
          const inviteData = res.payload.data;

          setFormData((prev) => ({
            ...prev,
            email: inviteData.email,
            role_id: inviteData.role_id || "",
            designation_id: inviteData.designation_id || "",
            first_name: inviteData.first_name || "",
            last_name: inviteData.last_name || "",
          }));
        } else {
          toastService.error("Invite link is invalid or expired.");
        }
      });
    } else {
      toastService.error("Invalid or missing invitation token.");
    }
  }, [location.search, dispatch]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value || "" });
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toastService.error("Invalid invitation token.");
      return;
    }
    if (!formData.email) {
      toastService.error("Email is missing from invite.");
      return;
    }

    const payload = {
      //...formData
      username: formData.username,
      password: formData.password,
      email_id: formData.email, // slice converts this to email_id
      token,
      otp,
      role_id: Number(formData.role_id) || null,
      designation_id: Number(formData.designation_id) || null,
      first_name: formData.first_name,
      last_name: formData.last_name,
    };

    try {
      const result = await dispatch(registerUser(payload));

      if (result.meta.requestStatus === "fulfilled") {
        toastService.success("Registration successful! You can now log in.");
        navigate("/login");
        setFormData({
          email: "",
          username: "",
          password: "",
          role_id: "",
          designation_id: "",
          first_name: "",
          last_name: "",
        });
      } else {
        const errMsg = Array.isArray(result.payload)
          ? result.payload.map((e) => e.msg || e.message).join(", ")
          : typeof result.payload === "string"
            ? result.payload
            : JSON.stringify(result.payload);
        toastService.error(errMsg || "Registration failed");
      }
    } catch (err) {
      toastService.error("Something went wrong!");
      // toastService.error(`You Don't have Permission!`);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm z-[99999]">
      <div className="bg-white rounded-[16px] shadow-xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 border-b border-[#D3EAF4] rounded-t-[16px]">
          <h2 className="text-xl font-semibold text-gray-800">
            Complete Registration
          </h2>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Email (read-only) */}
          <CustomInput
            label="Invited Email"
            type="email"
            name="email"
            value={formData.email}
            readOnly
            disabled
          />

          {/* Username */}
          <CustomInput
            label="Username"
            type="text"
            name="username"
            placeholder="Enter your username"
            value={formData.username}
            onChange={handleChange}
            required
          />

          {/* Password */}
          <CustomInput
            label="Password"
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {/* Submit Button */}
          <div className="pt-2">
            <CustomButton
              type="submit"
              loading={loading}
              className="w-full bg-[#27A5CC] hover:bg-[#1E8FB0] text-white font-semibold py-2 rounded-lg shadow-md transition-all duration-200"
            >
              Register
            </CustomButton>
          </div>
        </form>
      </div>
    </div>
  );
}
