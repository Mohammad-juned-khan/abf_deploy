import axios from 'axios';
import { logoutUser } from '../features/auth/authSlice';

const baseURL = import.meta.env.VITE_BASE_URL;

if (!baseURL) {
  console.error('VITE_BASE_URL missing. Set it in .env at project root.');
}

const axiosInstance = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor
axiosInstance.interceptors.request.use((config) => {
  const access_token = localStorage.getItem('access_token');
  if (access_token) {
    config.headers.Authorization = `Bearer ${access_token}`;
  }
  return config;
});

// Flag to prevent multiple logout calls
let isLoggingOut = false;

export const setupAxiosInterceptors = (store) => {
  axiosInstance.interceptors.response.use(
    (response) => response,

    (error) => {
      const status = error?.response?.status;
      const url = error?.config?.url || ''; // ✅ FIX

      // ⛔ Skip auth endpoints
      const isAuthApi =
        url.includes('/api/auth/login') ||
        url.includes('/api/auth/forgot-password-otp') ||
        url.includes('/api/auth/verify-reset-otp');

      if (status === 401 && !isAuthApi) {
        if (!isLoggingOut) {
          isLoggingOut = true;

          console.warn('🔐 Token expired. Logging out...');

          localStorage.clear();

          if (store?.dispatch) {
            store.dispatch(logoutUser());
          }

          window.location.replace('/login');
        }

        return Promise.reject({
          ...error,
          isUnauthorized: true,
          message: 'Session expired',
        });
      }

      //  IMPORTANT: return FULL axios error
      return Promise.reject(error);
    }
  );
};

export default axiosInstance;

// 20-jan
// import axios from 'axios';

// import { logoutUser } from '../features/auth/authSlice';

// const baseURL = import.meta.env.VITE_BASE_URL;

// if (!baseURL) {
//   console.error('VITE_BASE_URL missing. Set it in .env at project root.');
// }

// // Flag to prevent multiple simultaneous logout calls

// const axiosInstance = axios.create({
//   baseURL,
//   headers: { 'Content-Type': 'application/json' },
// });

// // Request interceptor
// axiosInstance.interceptors.request.use((config) => {
//   const access_token = localStorage.getItem('access_token');
//   if (access_token) {
//     config.headers.Authorization = `Bearer ${access_token}`;
//   }
//   return config;
// });

// // ✅ FIXED FUNCTION SYNTAX
// let isLoggingOut = false;

// export const setupAxiosInterceptors = (store) => {
//   axiosInstance.interceptors.response.use(
//     (response) => response,

//     (error) => {
//       const status = error?.response?.status;


//         // ⛔ Skip auth endpoints
//     const isAuthApi =
//       url.includes('/api/auth/login') ||
//       url.includes('/api/auth/forgot-password-otp') ||
//       url.includes('/api/auth/verify-reset-otp');

//       if (status === 401 && !isAuthApi) {
//         if (!isLoggingOut) {
//           isLoggingOut = true;

//           console.warn('🔐 Token expired. Logging out...');

//           // Clear storage
//           localStorage.clear();

//           // Redux logout
//           if (store?.dispatch) {
//             store.dispatch(logoutUser());
//           }

//           // Hard redirect (important)
//           window.location.replace('/login');
//         }

//         return Promise.reject({
//           ...error,
//           isUnauthorized: true,
//           message: 'Session expired',
//         });
//       }

//       return Promise.reject(error);
//     }
//   );
// };


// export default axiosInstance;

 

// import axios from "axios";

// const baseURL = import.meta.env.VITE_BASE_URL;

// if (!baseURL) {
//   // Early warning so /undefined type bugs turant dikhein
//   console.error(" VITE_BASE_URL missing. Set it in .env at project root.");
// }

// const axiosInstance = axios.create({
//   baseURL, //  env se aayega
//   // baseURLHealth,
//   headers: { "Content-Type": "application/json" },
// });

// axiosInstance.interceptors.request.use((config) => {
//   const access_token = localStorage.getItem("access_token") || sessionStorage.getItem('access_token');
//   if (access_token) config.headers.Authorization = `Bearer ${access_token}`;
//   return config;
// });

// // response use

// export const setupAxiosInterceptors = (store) => {
//   // ---------------- RESPONSE ----------------
//   axiosInstance.interceptors.response.use(
//     (response) => response,
//     (error) => {
//       const status = error?.response?.status;

//       console.log("status in axiosInstance", status);

//       if (status === 401) {
//         //  TOKEN EXPIRED / INVALID
//         // Clear localStorage immediately
//         localStorage.removeItem("access_token");
//         localStorage.removeItem("user");
//         localStorage.removeItem("permissions");

//         // Dispatch logout action to clear Redux stateD
//         if (store) {
//           store.dispatch(logoutUser());
//         }

//         // hard redirect to avoid stale state
//         window.location.replace("/login");
//       }

//       return Promise.reject(error);
//     }
//   );
// };

// export default axiosInstance;

// before 19 -jan
// import axios from 'axios';

// import { logoutUser } from '../features/auth/authSlice';

// // import store from '../app/store';

// let reduxStore;
// export const injectStore = (store) => {
//   reduxStore = store;
// };
// const baseURL = import.meta.env.VITE_BASE_URL;

// //const baseURLHealth = import.meta.env.VITE_BASE_URL_HEALTH;

// if (!baseURL) {
//   // Early warning so /undefined type bugs turant dikhein
//   console.error(' VITE_BASE_URL missing. Set it in .env at project root.');
// }

// const axiosInstance = axios.create({
//   baseURL, //  env se aayega
//   // baseURLHealth,
//   headers: { 'Content-Type': 'application/json' },
// });

// axiosInstance.interceptors.request.use((config) => {
//   const access_token = localStorage.getItem('access_token');
//   // const access_token =
//   //   localStorage.getItem('access_token') ||
//   //   sessionStorage.getItem('access_token');
//   if (access_token) config.headers.Authorization = `Bearer ${access_token}`;
//   return config;
// });

// // response use
// // ---------------- RESPONSE ----------------
// axiosInstance.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     const status = error?.response?.status;

//     if (status === 401) {
//       //  TOKEN EXPIRED / INVALID
//       reduxStore.dispatch(logoutUser());

//       // hard redirect to avoid stale state
//       window.location.replace('/login');
//     }

//     return Promise.reject(error);
//   }
// );
// export default axiosInstance;

// import axios from 'axios';

// const baseURL = import.meta.env.VITE_BASE_URL;

// //const baseURLHealth = import.meta.env.VITE_BASE_URL_HEALTH;

// if (!baseURL) {
//   // Early warning so /undefined type bugs turant dikhein
//   console.error(' VITE_BASE_URL missing. Set it in .env at project root.');
// }
// // if (!baseURLHealth) {
// //   // Early warning so /undefined type bugs turant dikhein
// //   console.error(
// //     ' VITE_BASE_UR_HEALTH missing. Set it in .env at project root.'
// //   );
// // }
// const axiosInstance = axios.create({
//   baseURL, //  env se aayega
//   // baseURLHealth,
//   headers: { 'Content-Type': 'application/json' },
// });

// axiosInstance.interceptors.request.use((config) => {
//   const access_token = localStorage.getItem('access_token');

//   if (access_token) config.headers.Authorization = `Bearer ${access_token}`;
//   return config;
// });
// export default axiosInstance;
