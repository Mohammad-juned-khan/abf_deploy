import { useState } from "react";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

const CustomInput = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder = "",
  required = false,
  readOnly = false,
  disabled = false,
  className = "",
  icon: Icon,
  min,
  max,
  error, //  ADD THIS
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordField = type === "password";

  return (
    <div className="w-full mb-4 font-urbanist">
      {label && (
        <label
          htmlFor={name}
          className="block mb-1 text-md font-medium text-[#4A4A4A]"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {Icon && (
          <span className="absolute left-3 text-gray-400">
            {typeof Icon === "function" ? <Icon size={20} /> : Icon}
          </span>
        )}

        <input
          id={name}
          name={name}
          type={isPasswordField ? (showPassword ? "text" : "password") : type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          readOnly={readOnly}
          disabled={disabled}
          min={min}
          max={max}
          className={`w-full ${
            Icon ? "pl-10" : "pl-3"
          } pr-10 py-2 rounded-[12px] bg-white text-black border
          ${
            error
              ? "border-red-500 focus:border-red-500"
              : "border-gray-300 focus:border-[#0077B6]"
          }
          focus:outline-none transition ${className}`}
        />

        {isPasswordField && (
          <span
            className="absolute right-3 cursor-pointer text-gray-500"
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? (
              <AiOutlineEyeInvisible size={20} />
            ) : (
              <AiOutlineEye size={20} />
            )}
          </span>
        )}
      </div>

      {/*  ERROR MESSAGE BELOW INPUT */}
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default CustomInput;

//feb-16
// import { useState } from "react";
// import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

// const CustomInput = ({
//   label,
//   name,
//   type = "text",
//   value,
//   onChange,
//   placeholder = "",
//   required = false,
//   readOnly = false,
//   disabled = false,
//   className = "",
//   icon: Icon,
//   min,
//   max,
// }) => {
//   const [showPassword, setShowPassword] = useState(false);
//   const isPasswordField = type === "password";

//   return (
//     <div className="w-full mb-4 font-urbanist">
//       {label && (
//         <label
//           htmlFor={name}
//           className="block mb-1 text-md font-medium text-[#4A4A4A]"
//         >
//           {label}
//         </label>
//       )}

//       <div className="relative flex items-center">
//         {Icon && (
//           <span className="absolute left-3 text-gray-400">
//             {typeof Icon === "function" ? <Icon size={20} /> : Icon}
//           </span>
//         )}

//         <input
//           id={name}
//           name={name}
//           type={isPasswordField ? (showPassword ? "text" : "password") : type}
//           value={value}
//           onChange={onChange}
//           placeholder={placeholder}
//           required={required}
//           readOnly={readOnly}
//           disabled={disabled}
//           min={min}
//           max={max}
//           className={`w-full ${
//             Icon ? "pl-10" : "pl-3"
//           } pr-10 py-2 rounded-[12px] bg-white text-black border border-gray-300
//           focus:outline-none focus:border-[#0077B6] ${className}`}
//         />

//         {isPasswordField && (
//           <span
//             className="absolute right-3 cursor-pointer text-gray-500"
//             onClick={() => setShowPassword((prev) => !prev)}
//           >
//             {showPassword ? (
//               <AiOutlineEyeInvisible size={20} />
//             ) : (
//               <AiOutlineEye size={20} />
//             )}
//           </span>
//         )}
//       </div>

//       {/* {(min || max) && (
//         <p className="text-xs text-gray-500 mt-1">
//           Allowed range: {min} – {max}
//         </p>
//       )} */}
//     </div>
//   );
// };

// export default CustomInput;

// import { useState } from "react";
// import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

// const CustomInput = ({
//   label,
//   name,
//   type = "text",
//   value,
//   onChange,
//   placeholder = "",
//   required = false,
//   readOnly = false,
//   disabled = false,
//   className = "",
//   icon: Icon, // optional SVG or React Icon
//   // autoComplete,
// }) => {
//   const [showPassword, setShowPassword] = useState(false);
//   const isPasswordField = type === "password";

//   return (
//     <div className="w-full mb-4">
//       {label && (
//         <label
//           htmlFor={name}
//           className="block mb-1 text-sm font-medium text-[#4A4A4A]"
//         >
//           {label}
//         </label>
//       )}

//       <div className="relative flex items-center">
//         {/* Left Icon (optional) */}
//         {Icon && (
//           <span className="absolute left-3 text-gray-400">
//             {typeof Icon === "function" ? <Icon size={20} /> : Icon}
//           </span>
//         )}

//         {/* Input Field */}
//         <input
//           id={name}
//           name={name}
//           type={isPasswordField ? (showPassword ? "text" : "password") : type}
//           value={value}
//           onChange={onChange}
//           placeholder={placeholder}
//           required={required}
//           readOnly={readOnly}
//           disabled={disabled}
//           // autoComplete={autoComplete}
//           className={`w-full ${
//             Icon ? "pl-10" : "pl-3"
//           } pr-10 py-2 rounded-[12px] bg-white text-black border border-gray-300
//           focus:outline-none focus:border-[#0077B6] ${className}`}
//         />

//         {/* Password Eye Icon */}
//         {isPasswordField && (
//           <span
//             className="absolute right-3 cursor-pointer text-gray-500 hover:text-black"
//             onClick={() => setShowPassword((prev) => !prev)}
//           >
//             {showPassword ? (
//               <AiOutlineEyeInvisible size={20} />
//             ) : (
//               <AiOutlineEye size={20} />
//             )}
//           </span>
//         )}
//       </div>
//     </div>
//   );
// };

// export default CustomInput;
