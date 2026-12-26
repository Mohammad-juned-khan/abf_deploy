import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "../../features/users/usersSlice";
import images from "../../assets/images/images.png";

function UserInfo() {
  const dispatch = useDispatch();

  const { loggedInProfile, loading } = useSelector((state) => state.users);

  useEffect(() => {
    if (!loggedInProfile) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch, loggedInProfile]);

  // Full Name
  const fullName =
    loggedInProfile?.first_name || loggedInProfile?.last_name
      ? `${loggedInProfile?.first_name || ""} ${
          loggedInProfile?.last_name || ""
        }`.trim()
      : "N/A";

  //  Role (direct string from API)
  const role = loggedInProfile?.role_name || "N/A";

  //  Profile Image (fallback to default image)
  const profileImage = loggedInProfile?.profile_image_url || images;

  return (
    <div className="flex items-center gap-[0.6rem] justify-end">
      {/* Profile Image */}
      <div
        className="w-[40px] h-[40px] rounded-full shadow-sm border border-[#E6E6E6]"
        style={{
          backgroundImage: `url(${profileImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* User Info */}
      <div className="flex flex-col leading-tight">
        <span className="font-semibold text-[#212121] whitespace-nowrap">
          {loading ? "Loading..." : fullName}
        </span>

        <span className="text-[#737791] text-[0.75rem] font-medium whitespace-nowrap">
          {role}
        </span>
      </div>
    </div>
  );
}

export default UserInfo;

// import { useEffect } from 'react';
// import { useSelector } from 'react-redux';

// import images from '../../assets/images/images.png';

// import { useState } from 'react';

// function UserInfo() {
//   const [getUser, setUser] = useState(null);
//   const { loading, error, user } = useSelector((state) => state.auth);

//   console.log("user infooo",user);
//   console.log("get user infi---",getUser);

//   useEffect(() => {
//     // Update local state when user data changes in Redux
//     if (user) {
//       setUser(user);
//       //console.log('User data', user);
//     }
//   }, [user]);
//   return (
//     <div className="flex items-center gap-[0.6rem] justify-end ">
//       {/* Profile Image */}
//       <div
//         className="w-[40px] h-[40px] rounded-full shadow-sm flex-shrink-0 border border-[#E6E6E6"
//         style={{
//           backgroundImage: `url(${images})`,
//           backgroundSize: 'cover',
//           backgroundPosition: 'center',
//           backgroundRepeat: 'no-repeat',
//         }}
//       ></div>

//       {/* User Text Section */}
//       <div className="flex flex-col leading-tight">
//         <span className="flex items-center font-semibold text-[#212121] whitespace-nowrap ">
//           {getUser
//             ? `${getUser.first_name || ''} ${getUser.last_name || ''}`.trim() ||
//               'N/A'
//             : 'Loading...'}
//           {/* <svg
//             width="18"
//             height="18"
//             viewBox="0 0 20 20"
//             fill="none"
//             xmlns="http://www.w3.org/2000/svg"
//             className="ml-[4px] mt-[1px]"
//           >
//             <path
//               fillRule="evenodd"
//               clipRule="evenodd"
//               d="M9.99925 11.6231L13.7789 7.8749C14.059 7.59748 14.5108 7.59748 14.7909 7.8749C14.9247 8.00709 15 8.1874 15 8.37546C15 8.56352 14.9247 8.74382 14.7909 8.87601L10.506 13.1247C10.2262 13.403 9.77381 13.403 9.49401 13.1247L5.20908 8.87619C5.07527 8.74382 5 8.56352 5 8.37546C5 8.1874 5.07527 8.00709 5.20908 7.87473C5.48923 7.59748 5.941 7.59748 6.22106 7.87508L9.99925 11.6231Z"
//               fill="#2DAFE6"
//             />
//           </svg> */}
//         </span>
//         <span className="text-[#737791] text-[0.75rem] font-medium whitespace-nowrap">
//           {getUser?.role || 'N/A'}
//         </span>
//       </div>
//     </div>
//   );
// }

// export default UserInfo;
//17-feb
// import { useEffect } from 'react';
// import { useSelector } from 'react-redux';

// import images from '../../assets/images/images.png';

// import { useState } from 'react';

// function UserInfo() {
//   const [getUser, setUser] = useState(null);
//   const { loading, error, user } = useSelector((state) => state.auth);

//   console.log("user infooo",user);
//   console.log("get user infi---",getUser);

//   useEffect(() => {
//     // Update local state when user data changes in Redux
//     if (user) {
//       setUser(user);
//       //console.log('User data', user);
//     }
//   }, [user]);
//   return (
//     <div className="flex items-center gap-[0.6rem] justify-end ">
//       {/* Profile Image */}
//       <div
//         className="w-[40px] h-[40px] rounded-full shadow-sm flex-shrink-0 border border-[#E6E6E6"
//         style={{
//           backgroundImage: `url(${images})`,
//           backgroundSize: 'cover',
//           backgroundPosition: 'center',
//           backgroundRepeat: 'no-repeat',
//         }}
//       ></div>

//       {/* User Text Section */}
//       <div className="flex flex-col leading-tight">
//         <span className="flex items-center font-semibold text-[#212121] whitespace-nowrap ">
//           {getUser
//             ? `${getUser.first_name || ''} ${getUser.last_name || ''}`.trim() ||
//               'N/A'
//             : 'Loading...'}
//           {/* <svg
//             width="18"
//             height="18"
//             viewBox="0 0 20 20"
//             fill="none"
//             xmlns="http://www.w3.org/2000/svg"
//             className="ml-[4px] mt-[1px]"
//           >
//             <path
//               fillRule="evenodd"
//               clipRule="evenodd"
//               d="M9.99925 11.6231L13.7789 7.8749C14.059 7.59748 14.5108 7.59748 14.7909 7.8749C14.9247 8.00709 15 8.1874 15 8.37546C15 8.56352 14.9247 8.74382 14.7909 8.87601L10.506 13.1247C10.2262 13.403 9.77381 13.403 9.49401 13.1247L5.20908 8.87619C5.07527 8.74382 5 8.56352 5 8.37546C5 8.1874 5.07527 8.00709 5.20908 7.87473C5.48923 7.59748 5.941 7.59748 6.22106 7.87508L9.99925 11.6231Z"
//               fill="#2DAFE6"
//             />
//           </svg> */}
//         </span>
//         <span className="text-[#737791] text-[0.75rem] font-medium whitespace-nowrap">
//           {getUser?.role || 'N/A'}
//         </span>
//       </div>
//     </div>
//   );
// }

// export default UserInfo;

//23-jan-2026 icon in dropdown in profile part
// import { useEffect } from 'react';
// import { useSelector } from 'react-redux';
// //import userImage from '../../assets/images/userImage.jpg';

// import images from '../../assets/images/images.png';

// import { useState } from 'react';

// function UserInfo() {
//   const [getUser, setUser] = useState(null);
//   const { loading, error, user } = useSelector((state) => state.auth);

//   useEffect(() => {
//     // Update local state when user data changes in Redux
//     if (user) {
//       setUser(user);
//       console.log('User data', user);
//     }
//   }, [user]);
//   return (
//     <div className="flex items-center gap-[0.6rem] justify-end">
//       {/* Profile Image */}
//       <div
//         className="w-[40px] h-[40px] rounded-full shadow-sm flex-shrink-0 border border-[#E6E6E6"
//         style={{
//           backgroundImage: `url(${images})`,
//           backgroundSize: 'cover',
//           backgroundPosition: 'center',
//           backgroundRepeat: 'no-repeat',
//         }}
//       ></div>

//       {/* User Text Section */}
//       <div className="flex flex-col leading-tight">
//         <span className="flex items-center font-semibold text-[#212121] whitespace-nowrap ">
//           {getUser
//             ? `${getUser.first_name || ''} ${getUser.last_name || ''}`.trim() ||
//               'N/A'
//             : 'Loading...'}
//           {/* <svg
//             width="18"
//             height="18"
//             viewBox="0 0 20 20"
//             fill="none"
//             xmlns="http://www.w3.org/2000/svg"
//             className="ml-[4px] mt-[1px]"
//           >
//             <path
//               fillRule="evenodd"
//               clipRule="evenodd"
//               d="M9.99925 11.6231L13.7789 7.8749C14.059 7.59748 14.5108 7.59748 14.7909 7.8749C14.9247 8.00709 15 8.1874 15 8.37546C15 8.56352 14.9247 8.74382 14.7909 8.87601L10.506 13.1247C10.2262 13.403 9.77381 13.403 9.49401 13.1247L5.20908 8.87619C5.07527 8.74382 5 8.56352 5 8.37546C5 8.1874 5.07527 8.00709 5.20908 7.87473C5.48923 7.59748 5.941 7.59748 6.22106 7.87508L9.99925 11.6231Z"
//               fill="#2DAFE6"
//             />
//           </svg> */}
//         </span>
//         <span className="text-[#737791] text-[0.75rem] font-medium whitespace-nowrap">
//           {getUser?.role || 'N/A'}
//         </span>
//       </div>
//     </div>
//   );
// }

// export default UserInfo;
