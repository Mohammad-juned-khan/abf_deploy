import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../../features/auth/authSlice";

//import Hindalco from "../../assets/images/Hindalco-logo.png";
import toastService from "../../components/toastService";

import CustomInput from "../../common/custom/CustomInput";
import CustomButton from "../../common/custom/CustomButton";
import OnboardingLeftPanel from "../../components/OnboardingLeftPanel";

/* ================= EMAIL REGEX ================= */
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember_me, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState("");

  const { loading, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  /* ================= HANDLE LOGIN ================= */
  const handleLogin = (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      toastService.error("Please enter email and password");
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      toastService.error("Please enter a valid email address");
      return;
    }

    dispatch(
      loginUser({
        email: trimmedEmail,
        password,
        remember_me,
      }),
    );
  };

  /* ================= BACKEND ERROR ================= */
  useEffect(() => {
    if (error) {
      toastService.error(error);
    }
  }, [error]);

  /* ================= RENDER ================= */
  return (
    <div className="flex flex-row items-center justify-center bg-white w-[100vw] h-[100vh] overflow-hidden font-urbanist">
      {/* Left Panel */}
      <OnboardingLeftPanel />

      {/* Right Panel */}
      <div className="w-[35%] h-[95vh] bg-[#EBF2F4] rounded-[2rem] relative flex flex-col items-center p-[4%] ml-[2%] mr-[3%]">
        <div className="flex flex-col items-center justify-center flex-grow">
          {/* <img
            src={Hindalco}
            alt="Hindalco logo"
            className="w-[7vw] h-auto object-contain mb-10"
          /> */}

          <h1 className="font-urbanist font-semibold text-[2.25rem] text-[#2480C3] mb-2">
            Login
          </h1>

          <form
            onSubmit={handleLogin}
            // noValidate
            className="flex flex-col gap-4 w-full max-w-[35vw]"
          >
            {/* ================= EMAIL ================= */}
            <div className="flex flex-col gap-1 w-[25vw]">
              <CustomInput
                label="Email"
                name="email"
                type="email"
                placeholder="Email Address"
                value={email}
                required
                onChange={(e) => {
                  const value = e.target.value;
                  setEmail(value);

                  if (value.length > 0 && !EMAIL_REGEX.test(value)) {
                    setEmailError("Enter a valid email address");
                  } else {
                    setEmailError("");
                  }
                }}
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M1.5 5.25L2.25 4.5H21.75L22.5 5.25V18.75L21.75 19.5H2.25L1.5 18.75V5.25ZM3 6.8025V18H21V6.804L12.465 13.35H11.55L3 6.8025ZM19.545 6H4.455L12 11.8035L19.545 6Z"
                      fill="#B5B5B5"
                    />
                  </svg>
                }
              />

              {emailError && (
                <p className="text-red-500 text-sm">{emailError}</p>
              )}

              {/* ================= PASSWORD ================= */}
              <CustomInput
                label="Password"
                name="password"
                type="password"
                placeholder="Password"
                value={password}
                required
                onChange={(e) => setPassword(e.target.value)}
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20 12C20 10.897 19.103 10 18 10H17V7C17 4.243 14.757 2 12 2C9.243 2 7 4.243 7 7V10H6C4.897 10 4 10.897 4 12V20C4 21.103 4.897 22 6 22H18C19.103 22 20 21.103 20 20V12ZM9 7C9 5.346 10.346 4 12 4C13.654 4 15 5.346 15 7V10H9V7Z"
                      fill="#B5B5B5"
                    />
                  </svg>
                }
              />

              {/* ================= REMEMBER / FORGOT ================= */}
              <div className="flex items-center justify-between text-sm text-[#4A4A4A] mb-[7%]">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={remember_me}
                    onChange={() => setRememberMe(!remember_me)}
                    className="w-4 h-4"
                  />
                  Remember me
                </label>

                <a
                  href="/forgot-password"
                  className="text-[#0077B6] font-semibold hover:underline"
                >
                  Forgot Password?
                </a>
              </div>
            </div>

            <CustomButton
              type="submit"
              loading={loading}
              className="w-full h-[5vh]"
            >
              Login
            </CustomButton>
          </form>
        </div>

        <div className="text-[1.1rem] font-light w-full flex justify-end">
          Know About Our <a className="font-medium underline ml-1">T&C</a>
        </div>
      </div>
    </div>
  );
}

export default Login;

// import { useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { loginUser } from "../../features/auth/authSlice";

// import Hindalco from "../../assets/images/Hindalco-logo.png";
// import toastService from "../../components/toastService";

// import CustomInput from "../../common/custom/CustomInput";

// import CustomButton from "../../common/custom/CustomButton";
// import OnboardingLeftPanel from "../../components/OnboardingLeftPanel";

// import { useEffect } from "react";

// function Login() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [remember_me, setRememberMe] = useState(false);

//   const { loading, error } = useSelector((state) => state.auth);
//   const dispatch = useDispatch();

//   const handleLogin = (e) => {
//     e.preventDefault();
//     if (!email || !password) {
//       toastService.error("Please enter email and password");
//       return;
//     }

//     dispatch(
//       loginUser({
//         // email,   // before
//         email: email.trim().toLowerCase(), // now(handel case sensitive email)
//         password,
//         remember_me,
//       }),
//     );
//   };

//   useEffect(() => {
//     if (error) {
//       toastService.error(error);
//     }
//   }, [error]);

//   return (
//     <div className="flex flex-row items-center justify-center bg-white w-[100vw] h-[100vh] overflow-hidden font-urbanist">
//       {/* ===== Left Image Section ===== */}

//       <OnboardingLeftPanel />
//       {/* Right Section */}
//       <div className="w-[35%] h-[95vh] bg-[#EBF2F4] rounded-[2rem] relative flex flex-col items-center p-[4%] ml-[2%] mr-[3%]">
//         {/* Top Section */}
//         <div className="flex flex-col items-center justify-center flex-grow">
//           <img
//             src={Hindalco}
//             alt="Hindalco logo"
//             className="w-[7vw] h-auto object-contain mb-10"
//           />
//           <h1 className="font-urbanist font-semibold text-[2.25rem] leading-[120%] text-[#2480C3] text-center mb-2">
//             Login
//           </h1>

//           {/* Form */}

//           <form
//             onSubmit={handleLogin}
//             // noValidate
//             className="flex flex-col gap-4 w-full max-w-[35vw]"
//           >
//             {/* Email Field */}

//             <div className="flex flex-col gap-1 w-[25vw]">
//               {/* reusable customInput try for email*/}
//               <CustomInput
//                 label="Email"
//                 name="email"
//                 type="email"
//                 placeholder="Email Address"
//                 className="w-full text-[1rem]"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 icon={
//                   <svg
//                     width="20"
//                     height="20"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     xmlns="http://www.w3.org/2000/svg"
//                   >
//                     <path
//                       fillRule="evenodd"
//                       clipRule="evenodd"
//                       d="M1.5 5.25L2.25 4.5H21.75L22.5 5.25V18.75L21.75 19.5H2.25L1.5 18.75V5.25ZM3 6.8025V18H21V6.804L12.465 13.35H11.55L3 6.8025ZM19.545 6H4.455L12 11.8035L19.545 6Z"
//                       fill="#B5B5B5"
//                     />
//                   </svg>
//                 }
//                 required={true}
//               />

//               {/* Password Field */}
//               <div className="relative">
//                 <div className="relative flex items-center">
//                   {/* Custom input for password */}
//                   <CustomInput
//                     label="Password"
//                     name="password"
//                     type="password"
//                     placeholder="Password"
//                     value={password}
//                     required={true}
//                     onChange={(e) => setPassword(e.target.value)}
//                     icon={
//                       // this is password svg
//                       <svg
//                         width="20"
//                         height="20"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         xmlns="http://www.w3.org/2000/svg"
//                       >
//                         <path
//                           d="M20 12C20 10.897 19.103 10 18 10H17V7C17 4.243 14.757 2 12 2C9.243 2 7 4.243 7 7V10H6C4.897 10 4 10.897 4 12V20C4 21.103 4.897 22 6 22H18C19.103 22 20 21.103 20 20V12ZM9 7C9 5.346 10.346 4 12 4C13.654 4 15 5.346 15 7V10H9V7Z"
//                           fill="#B5B5B5"
//                         />
//                       </svg>
//                     }
//                   />
//                 </div>
//               </div>

//               {/* Remember me + Forgot Password */}
//               <div className="flex items-center justify-between text-sm text-[#4A4A4A] mb-[7%]">
//                 <div className="pl-[0.5rem]">
//                   <label className="flex items-center gap-2 text-sm text-[#4A4A4A]">
//                     <input
//                       type="checkbox"
//                       checked={remember_me}
//                       onChange={() => setRememberMe(!remember_me)}
//                       className="w-4 h-4 text-[#2DAFE6] border-[#4A4A4A] rounded focus:ring-[#2DAFE6]"
//                     />
//                     Remember me
//                   </label>
//                 </div>

//                 <a
//                   href="/forgot-password"
//                   className="text-[#0077B6] font-semibold hover:underline font-urbanist"
//                 >
//                   Forgot Password?
//                 </a>
//               </div>
//             </div>

//             <CustomButton
//               type="submit"
//               loading={loading}
//               className="w-full h-[5vh] "
//             >
//               Login
//             </CustomButton>
//           </form>
//         </div>
//         {/* Bottom Right */}
//         <div className="font-urbanist  text-[1.1rem] font-light text-black w-full flex justify-end gap-1 ml-[2rem]">
//           Know About Our{" "}
//           <a
//             href="#"
//             className="font-medium underline text-[1rem] flex items-center justify-center"
//           >
//             T&C
//           </a>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Login;

// 19- jam
// import { useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { loginUser } from '../../features/auth/authSlice';

// import Hindalco from '../../assets/images/Hindalco-logo.png';
// import toastService from '../../components/toastService';

// import CustomInput from '../../common/custom/CustomInput';

// import CustomButton from '../../common/custom/CustomButton';
// import OnboardingLeftPanel from '../../components/OnboardingLeftPanel';

// import { useEffect } from 'react';

// function Login() {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [rememberMe, setRememberMe] = useState(false);

//   const { loading, error } = useSelector((state) => state.auth);
//   const dispatch = useDispatch();

//   const handleLogin = (e) => {
//     e.preventDefault();
//     if (!email || !password)
//       toastService.error('Please enter email and password');
//     dispatch(
//       loginUser({
//         // email,   // before
//         email: email.trim().toLowerCase(), // now(handel case sensitive email)
//         password,
//         rememberMe,
//       })
//     );
//   };

//   useEffect(() => {
//     if (error) {
//       const message =
//         typeof error === 'string'
//           ? error
//           : error?.message || error?.detail || 'Invalid email or password';

//       toastService.error(message);
//     }
//   }, [error]);

//   return (
//     <div className="flex flex-row items-center justify-center bg-white w-[100vw] h-[100vh] overflow-hidden font-urbanist">
//       {/* ===== Left Image Section ===== */}

//       <OnboardingLeftPanel />
//       {/* Right Section */}
//       <div className="w-[35%] h-[95vh] bg-[#EBF2F4] rounded-[2rem] relative flex flex-col items-center p-[4%] ml-[2%] mr-[3%]">
//         {/* Top Section */}
//         <div className="flex flex-col items-center justify-center flex-grow">
//           <img
//             src={Hindalco}
//             alt="Hindalco logo"
//             className="w-[7vw] h-auto object-contain mb-10"
//           />
//           <h1 className="font-urbanist font-semibold text-[2.25rem] leading-[120%] text-[#2480C3] text-center mb-2">
//             Login
//           </h1>

//           {/* Form */}

//           <form
//             onSubmit={handleLogin}
//             className="flex flex-col gap-4 w-full max-w-[35vw]"
//           >
//             {/* Email Field */}

//             <div className="flex flex-col gap-1 w-[25vw]">
//               {/* reusable customInput try for email*/}
//               <CustomInput
//                 label="Email"
//                 name="email"
//                 type="email"
//                 placeholder="Email Address"
//                 className="w-full text-[1rem]"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 icon={
//                   <svg
//                     width="20"
//                     height="20"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     xmlns="http://www.w3.org/2000/svg"
//                   >
//                     <path
//                       fillRule="evenodd"
//                       clipRule="evenodd"
//                       d="M1.5 5.25L2.25 4.5H21.75L22.5 5.25V18.75L21.75 19.5H2.25L1.5 18.75V5.25ZM3 6.8025V18H21V6.804L12.465 13.35H11.55L3 6.8025ZM19.545 6H4.455L12 11.8035L19.545 6Z"
//                       fill="#B5B5B5"
//                     />
//                   </svg>
//                 }
//                 required="true"
//               />

//               {/* Password Field */}
//               <div className="relative">
//                 <div className="relative flex items-center">
//                   {/* Custom input for password */}
//                   <CustomInput
//                     label="Password"
//                     name="password"
//                     type="password"
//                     placeholder="Password"
//                     value={password}
//                     required={true}
//                     onChange={(e) => setPassword(e.target.value)}
//                     icon={
//                       // this is password svg
//                       <svg
//                         width="20"
//                         height="20"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         xmlns="http://www.w3.org/2000/svg"
//                       >
//                         <path
//                           d="M20 12C20 10.897 19.103 10 18 10H17V7C17 4.243 14.757 2 12 2C9.243 2 7 4.243 7 7V10H6C4.897 10 4 10.897 4 12V20C4 21.103 4.897 22 6 22H18C19.103 22 20 21.103 20 20V12ZM9 7C9 5.346 10.346 4 12 4C13.654 4 15 5.346 15 7V10H9V7Z"
//                           fill="#B5B5B5"
//                         />
//                       </svg>
//                     }
//                   />
//                 </div>
//               </div>

//               {/* Remember me + Forgot Password */}
//               <div className="flex items-center justify-between text-sm text-[#4A4A4A] mb-[7%]">
//                 <div className="pl-[0.5rem]">
//                   <label className="flex items-center gap-2 text-sm text-[#4A4A4A]">
//                     <input
//                       type="checkbox"
//                       checked={rememberMe}
//                       onChange={() => setRememberMe(!rememberMe)}
//                       className="w-4 h-4 text-[#2DAFE6] border-[#4A4A4A] rounded focus:ring-[#2DAFE6]"
//                     />
//                     Remember me
//                   </label>
//                 </div>

//                 <a
//                   href="/forgot-password"
//                   className="text-[#0077B6] font-semibold hover:underline font-urbanist"
//                 >
//                   Forgot Password?
//                 </a>
//               </div>
//             </div>

//             <CustomButton
//               type="submit"
//               loading={loading}
//               className="w-full h-[5vh] "
//             >
//               Login
//             </CustomButton>
//           </form>
//         </div>
//         {/* Bottom Right */}
//         <div className="font-urbanist  text-[1.1rem] font-light text-black w-full flex justify-end gap-1 ml-[2rem]">
//           Know About Our{' '}
//           <a
//             href="#"
//             className="font-medium underline text-[1rem] flex items-center justify-center"
//           >
//             T&C
//           </a>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Login;

//14-jan

// import { useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { loginUser } from '../../features/auth/authSlice';

// import Hindalco from '../../assets/images/Hindalco-logo.png';
// import toastService from '../../components/toastService';

// import CustomInput from '../../common/custom/CustomInput';

// import CustomButton from '../../common/custom/CustomButton';
// import OnboardingLeftPanel from '../../components/OnboardingLeftPanel';

// import { useEffect } from 'react';

// function Login() {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   // const [rememberMe, setRememberMe] = useState(false);

//   const { loading, error } = useSelector((state) => state.auth);
//   const dispatch = useDispatch();

//   const handleLogin = (e) => {
//     e.preventDefault();
//     if (!email || !password)
//       toastService.error('Please enter email and password');
//     dispatch(
//       loginUser({
//         // email,   // before
//         email: email.trim().toLowerCase(), // now(handel case sensitive email)
//         password,
//       })
//     );
//   };

//   useEffect(() => {
//     if (error) {
//       const message =
//         typeof error === 'string'
//           ? error
//           : error?.message || error?.detail || 'Invalid email or password';

//       toastService.error(message);
//     }
//   }, [error]);

//   return (
//     <div className="flex flex-row items-center justify-center bg-white w-[100vw] h-[100vh] overflow-hidden font-urbanist">
//       {/* ===== Left Image Section ===== */}

//       <OnboardingLeftPanel />
//       {/* Right Section */}
//       <div className="w-[35%] h-[95vh] bg-[#EBF2F4] rounded-[2rem] relative flex flex-col items-center p-[4%] ml-[2%] mr-[3%]">
//         {/* Top Section */}
//         <div className="flex flex-col items-center justify-center flex-grow">
//           <img
//             src={Hindalco}
//             alt="Hindalco logo"
//             className="w-[7vw] h-auto object-contain mb-10"
//           />
//           <h1 className="font-urbanist font-semibold text-[2.25rem] leading-[120%] text-[#2480C3] text-center mb-2">
//             Login
//           </h1>

//           {/* Form */}

//           <form
//             onSubmit={handleLogin}
//             className="flex flex-col gap-4 w-full max-w-[35vw]"
//           >
//             {/* Email Field */}

//             <div className="flex flex-col gap-1 w-[25vw]">
//               {/* reusable customInput try for email*/}
//               <CustomInput
//                 label="Email"
//                 name="email"
//                 type="email"
//                 placeholder="Email Address"
//                 className="w-full text-[1rem]"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 icon={
//                   <svg
//                     width="20"
//                     height="20"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     xmlns="http://www.w3.org/2000/svg"
//                   >
//                     <path
//                       fillRule="evenodd"
//                       clipRule="evenodd"
//                       d="M1.5 5.25L2.25 4.5H21.75L22.5 5.25V18.75L21.75 19.5H2.25L1.5 18.75V5.25ZM3 6.8025V18H21V6.804L12.465 13.35H11.55L3 6.8025ZM19.545 6H4.455L12 11.8035L19.545 6Z"
//                       fill="#B5B5B5"
//                     />
//                   </svg>
//                 }
//                 required="true"
//               />

//               {/* Password Field */}
//               <div className="relative">
//                 <div className="relative flex items-center">
//                   {/* Custom input for password */}
//                   <CustomInput
//                     label="Password"
//                     name="password"
//                     type="password"
//                     placeholder="Password"
//                     value={password}
//                     required={true}
//                     onChange={(e) => setPassword(e.target.value)}
//                     icon={
//                       // this is password svg
//                       <svg
//                         width="20"
//                         height="20"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         xmlns="http://www.w3.org/2000/svg"
//                       >
//                         <path
//                           d="M20 12C20 10.897 19.103 10 18 10H17V7C17 4.243 14.757 2 12 2C9.243 2 7 4.243 7 7V10H6C4.897 10 4 10.897 4 12V20C4 21.103 4.897 22 6 22H18C19.103 22 20 21.103 20 20V12ZM9 7C9 5.346 10.346 4 12 4C13.654 4 15 5.346 15 7V10H9V7Z"
//                           fill="#B5B5B5"
//                         />
//                       </svg>
//                     }
//                   />
//                 </div>
//               </div>

//               {/* Remember me + Forgot Password */}
//               <div className="flex items-center justify-between text-sm text-[#4A4A4A] mb-[7%]">
//                 <div className="pl-[0.5rem]">
//                   <label className="flex items-center gap-2 text-sm text-[#4A4A4A]">
//                     <input
//                       type="checkbox"
//                       // checked={rememberMe}
//                       onChange={() => setRememberMe(!rememberMe)}
//                       className="w-4 h-4 text-[#2DAFE6] border-[#4A4A4A] rounded focus:ring-[#2DAFE6]"
//                     />
//                     Remember me
//                   </label>
//                 </div>

//                 <a
//                   href="/forgot-password"
//                   className="text-[#0077B6] font-semibold hover:underline font-urbanist"
//                 >
//                   Forgot Password?
//                 </a>
//               </div>
//             </div>

//             <CustomButton
//               type="submit"
//               loading={loading}
//               className="w-full h-[5vh] "
//             >
//               Login
//             </CustomButton>
//           </form>
//         </div>
//         {/* Bottom Right */}
//         <div className="font-urbanist  text-[1.1rem] font-light text-black w-full flex justify-end gap-1 ml-[2rem]">
//           Know About Our{' '}
//           <a
//             href="#"
//             className="font-medium underline text-[1rem] flex items-center justify-center"
//           >
//             T&C
//           </a>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Login;
