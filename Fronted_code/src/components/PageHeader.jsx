import UserInfo from "../common/UserInfo/UserInfo";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
function PageHeader({ mainTitle, subTitle }) {
  const [notificationClick, setNotificationClick] = useState(false);

  useEffect(() => {
    const flag = localStorage.getItem("notificationClicked") === "true";
    setNotificationClick(flag);

    // Optional: clear flag after reading
    localStorage.removeItem("notificationClicked");
  }, []);

  return (
    <div
      className="flex items-center justify-between
     bg-white rounded-[0.5rem] shadow-md 
     hover:shadow-lg px-[1rem] py-[0.3rem] min-h-[4.5vh]"
    >
      {/* LEFT SIDE */}
      <div className="flex items-center gap-[0.6rem] font-['Urbanist'] font-bold text-[1.5rem] text-[#2480C3]">
        <span>{mainTitle}</span>

        {/* SHOW ONLY IF subtitle exists */}
        {subTitle && (
          <>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="6"
              height="10"
              viewBox="0 0 6 10"
              fill="none"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M3.95632 5.00075L0.208152 1.22106C-0.0692677 0.940952 -0.0692677 0.489183 0.208152 0.209077C0.340341 0.0752668 0.520647 0 0.708707 0C0.896768 0 1.07707 0.0752667 1.20926 0.209077L5.45798 4.49401C5.73629 4.77381 5.73629 5.22619 5.45799 5.50599L1.20944 9.79092C1.07707 9.92473 0.896769 10 0.708708 10C0.520647 10 0.340342 9.92473 0.207977 9.79092C-0.069267 9.51077 -0.069267 9.059 0.208329 8.77894L3.95632 5.00075Z"
                fill="#2480C3"
              />
            </svg>

            <span>{subTitle}</span>
          </>
        )}
      </div>

      {/* RIGHT SIDE (ALWAYS VISIBLE) */}
      <div className="flex items-center gap-[1rem] min-w-[13rem] ">
        {/* Notification SVG */}

        <Link
          to="/notifications"
          onClick={() => localStorage.setItem("notificationClicked", "true")}
        >
          {notificationClick ? (
            // ICON WITHOUT RED DOT
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12.0196 2.91016C8.7096 2.91016 6.0196 5.60016 6.0196 8.91016V11.8002C6.0196 12.4102 5.7596 13.3402 5.4496 13.8602L4.2996 15.7702C3.5896 16.9502 4.0796 18.2602 5.3796 18.7002C9.6896 20.1402 14.3396 20.1402 18.6496 18.7002C19.8596 18.3002 20.3896 16.8702 19.7296 15.7702L18.5796 13.8602C18.2796 13.3402 18.0196 12.4102 18.0196 11.8002V8.91016C18.0196 5.61016 15.3196 2.91016 12.0196 2.91016Z"
                stroke="#2DAFE6"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M13.8699 3.19945C13.5599 3.10945 13.2399 3.03945 12.9099 2.99945C11.9499 2.87945 11.0299 2.94945 10.1699 3.19945C10.4599 2.45945 11.1799 1.93945 12.0199 1.93945C12.8599 1.93945 13.5799 2.45945 13.8699 3.19945Z"
                stroke="#2DAFE6"
                strokeWidth="1.5"
              />
              <path
                d="M15.0195 19.0605C15.0195 20.7105 13.6695 22.0605 12.0195 22.0605C11.1995 22.0605 10.4395 21.7205 9.89953 21.1805C9.35953 20.6405 9.01953 19.8805 9.01953 19.0605"
                stroke="#2DAFE6"
                strokeWidth="1.5"
              />
            </svg>
          ) : (
            // ICON WITH RED DOT
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12.0196 2.91016C8.7096 2.91016 6.0196 5.60016 6.0196 8.91016V11.8002C6.0196 12.4102 5.7596 13.3402 5.4496 13.8602L4.2996 15.7702C3.5896 16.9502 4.0796 18.2602 5.3796 18.7002C9.6896 20.1402 14.3396 20.1402 18.6496 18.7002C19.8596 18.3002 20.3896 16.8702 19.7296 15.7702L18.5796 13.8602C18.2796 13.3402 18.0196 12.4102 18.0196 11.8002V8.91016C18.0196 5.61016 15.3196 2.91016 12.0196 2.91016Z"
                stroke="#2DAFE6"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M13.8699 3.19994C13.5599 3.10994 13.2399 3.03994 12.9099 2.99994C11.9499 2.87994 11.0299 2.94994 10.1699 3.19994C10.4599 2.45994 11.1799 1.93994 12.0199 1.93994C12.8599 1.93994 13.5799 2.45994 13.8699 3.19994Z"
                stroke="#2DAFE6"
                strokeWidth="1.5"
              />
              <path
                d="M15.0195 19.0601C15.0195 20.7101 13.6695 22.0601 12.0195 22.0601C11.1995 22.0601 10.4395 21.7201 9.89953 21.1801C9.35953 20.6401 9.01953 19.8801 9.01953 19.0601"
                stroke="#2DAFE6"
                strokeWidth="1.5"
              />
              {/* RED DOT */}
              <circle cx="17" cy="7" r="3" fill="#DD0000" stroke="#F2F8FD" />
            </svg>
          )}
        </Link>

        <UserInfo />
      </div>
    </div>
  );
}

export default PageHeader;
