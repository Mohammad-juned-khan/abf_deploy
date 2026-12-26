import { useEffect, useRef, useState } from "react";
import CustomButton from "./CustomButton";

export default function SectionMultiSelect({
  label = "Select Sections",
  sections = [],
  value = [],
  onChange = () => {},
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showTooltip, setShowTooltip] = useState(false);

  const dropdownRef = useRef(null);

  // FILTERED SECTION LIST
  const filtered = sections.filter((sec) =>
    sec.section_no.toString().toLowerCase().includes(search.toLowerCase()),
  );

  // SELECT ALL HANDLER
  const handleSelectAll = (checked) => {
    if (checked) {
      onChange(filtered.map((s) => s.section_no));
    } else {
      onChange(value.filter((v) => !filtered.some((s) => s.section_no === v)));
    }
  };

  // ALL SELECTED CHECKER
  const allSelected =
    filtered.length > 0 && filtered.every((s) => value.includes(s.section_no));

  // CLOSE ON OUTSIDE CLICK
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
        setShowTooltip(false);
      }
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return (
    <div className="mb-2 relative font-urbanist" ref={dropdownRef}>
      <label className="block mb-2 text-gray-700 font-medium">{label}</label>

      {/* INPUT */}
      <div
        className="w-full px-3 py-1 border border-gray-300
          focus:outline-none focus:border-[#0077B6] rounded-lg bg-white cursor-pointer flex justify-between items-center min-h-[40px]"
        onClick={() => setOpen(!open)}
      >
        {/* SELECTED */}
        <div className="flex items-center gap-2 flex-wrap max-w-[85%]">
          {value.length === 0 ? (
            <span className="text-gray-400 text-sm">Select Sections</span>
          ) : (
            <>
              {value.slice(0, 5).map((sec) => (
                <span
                  key={sec}
                  className="bg-[#EBF5FA] text-[#2DAFE6] text-sm font-medium px-[10px] py-[4px] rounded-full h-[30px]"
                >
                  {sec}
                </span>
              ))}

              {value.length > 5 && (
                <div
                  className="relative"
                  onMouseEnter={() => setShowTooltip(true)}
                  onMouseLeave={() => setShowTooltip(false)}
                >
                  {/* +MORE */}
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpen(true);
                    }}
                    className="bg-[#EBF5FA] text-[#2DAFE6] text-sm font-medium px-[10px] py-[4px] rounded-full h-[30px] cursor-pointer hover:bg-[#DFF0F8]"
                  >
                    +{value.length - 5} more
                  </span>

                  {/* TOOLTIP */}

                  {showTooltip && (
                    <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50">
                      <div className="relative bg-white border border-[#DDE1E6] rounded-xl shadow-lg px-4 py-3 w-[320px]">
                        {/* SCROLLABLE ROW-WISE NUMBERS */}

                        <div className="max-h-[140px] overflow-y-auto pr-1 custom-scrollbar">
                          <div className="flex flex-wrap justify-center gap-2">
                            {value.slice(5).map((sec) => (
                              <span
                                key={sec}
                                className="bg-[#EBF5FA] text-[#2DAFE6] text-xs font-medium px-[10px] py-[4px] rounded-full"
                              >
                                {sec}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* ARROW */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white" />
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-[1px] w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-[#DDE1E6]" />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* ARROW */}
        <span
          className={`transition-transform duration-200 ${
            open ? "rotate-180" : "rotate-0"
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path
              d="M5 7l5 5 5-5"
              stroke="#555"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      {/* DROPDOWN */}
      {open && (
        <div className="absolute right-0 z-40 mt-1 w-[242px] max-h-[260px] bg-white border border-[#DDE1E6] rounded-[14px] shadow-md p-[10px] flex flex-col gap-[6px]">
          <div className="w-full h-[40px] border rounded-[10px] flex items-center px-[10px]">
            <input
              type="text"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full outline-none"
            />
          </div>

          <div className="flex flex-col bg-[#F8F8F9] rounded-[10px] overflow-hidden">
            <div className="flex items-center gap-2 bg-[#E8E8E8] px-[10px] py-[8px]">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => handleSelectAll(e.target.checked)}
              />
              <span className="text-sm font-medium">Select All</span>
            </div>

            <div className="max-h-[160px] overflow-y-auto px-[10px]">
              {filtered.map((sec) => {
                const selected = value.includes(sec.section_no);
                return (
                  <label
                    key={sec.section_no}
                    className={`flex items-center gap-2 py-1 px-1 cursor-pointer rounded-md ${
                      selected
                        ? "bg-[#EBF5FA] text-[#2DAFE6]"
                        : "hover:bg-[#F1F1F1]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() =>
                        onChange(
                          selected
                            ? value.filter((id) => id !== sec.section_no)
                            : [...value, sec.section_no],
                        )
                      }
                    />
                    {sec.section_no}
                  </label>
                );
              })}

              {filtered.length === 0 && (
                <p className="text-sm text-gray-500 py-2 text-center">
                  No sections found
                </p>
              )}
            </div>
          </div>

          <CustomButton
            onClick={() => setOpen(false)}
            className="w-full h-[40px] bg-[#27A5CC] text-white font-medium rounded-[8px] mt-2"
          >
            Done
          </CustomButton>
        </div>
      )}
    </div>
  );
}



//20-feb
// import { useEffect, useRef, useState } from "react";
// import CustomButton from "./CustomButton";

// export default function SectionMultiSelect({
//   label = "Select Sections",
//   sections = [],
//   value = [],
//   onChange = () => {},
// }) {
//   const [open, setOpen] = useState(false);
//   const [search, setSearch] = useState("");
//   const [showTooltip, setShowTooltip] = useState(false);

//   const dropdownRef = useRef(null);

//   // FILTERED SECTION LIST
//   const filtered = sections.filter((sec) =>
//     sec.section_no.toString().toLowerCase().includes(search.toLowerCase()),
//   );

//   // SELECT ALL HANDLER
//   const handleSelectAll = (checked) => {
//     if (checked) {
//       onChange(filtered.map((s) => s.section_no));
//     } else {
//       onChange(value.filter((v) => !filtered.some((s) => s.section_no === v)));
//     }
//   };

//   // ALL SELECTED CHECKER
//   const allSelected =
//     filtered.length > 0 && filtered.every((s) => value.includes(s.section_no));

//   // CLOSE ON OUTSIDE CLICK
//   useEffect(() => {
//     const handleClick = (e) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
//         setOpen(false);
//         setShowTooltip(false);
//       }
//     };
//     document.addEventListener("click", handleClick);
//     return () => document.removeEventListener("click", handleClick);
//   }, []);

//   return (
//     <div className="mb-2 relative font-urbanist" ref={dropdownRef}>
//       <label className="block mb-2 text-gray-700 font-medium">{label}</label>

//       {/* INPUT */}
//       <div
//         className="w-full px-3 py-2 border border-gray-300
//           focus:outline-none focus:border-[#0077B6] rounded-lg bg-white cursor-pointer flex justify-between items-center min-h-[40px]"
//         onClick={() => setOpen(!open)}
//       >
//         {/* SELECTED */}
//         <div className="flex items-center gap-2 flex-wrap max-w-[85%]">
//           {value.length === 0 ? (
//             <span className="text-gray-400 text-sm">Select Sections</span>
//           ) : (
//             <>
//               {value.slice(0, 5).map((sec) => (
//                 <span
//                   key={sec}
//                   className="bg-[#EBF5FA] text-[#2DAFE6] text-sm font-medium px-[10px] py-[4px] rounded-full h-[30px]"
//                 >
//                   {sec}
//                 </span>
//               ))}

//               {value.length > 5 && (
//                 <div
//                   className="relative"
//                   onMouseEnter={() => setShowTooltip(true)}
//                   onMouseLeave={() => setShowTooltip(false)}
//                 >
//                   {/* +MORE */}
//                   <span
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       setOpen(true);
//                     }}
//                     className="bg-[#EBF5FA] text-[#2DAFE6] text-sm font-medium px-[10px] py-[4px] rounded-full h-[30px] cursor-pointer hover:bg-[#DFF0F8]"
//                   >
//                     +{value.length - 5} more
//                   </span>

//                   {/* TOOLTIP */}

//                   {showTooltip && (
//                     <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50">
//                       <div className="relative bg-white border border-[#DDE1E6] rounded-xl shadow-lg px-4 py-3 w-[320px]">
//                         {/* SCROLLABLE ROW-WISE NUMBERS */}

//                         <div className="max-h-[140px] overflow-y-auto pr-1 custom-scrollbar">
//                           <div className="flex flex-wrap justify-center gap-2">
//                             {value.slice(5).map((sec) => (
//                               <span
//                                 key={sec}
//                                 className="bg-[#EBF5FA] text-[#2DAFE6] text-xs font-medium px-[10px] py-[4px] rounded-full"
//                               >
//                                 {sec}
//                               </span>
//                             ))}
//                           </div>
//                         </div>

//                         {/* ARROW */}
//                         <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white" />
//                         <div className="absolute top-full left-1/2 -translate-x-1/2 mt-[1px] w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-[#DDE1E6]" />
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               )}
//             </>
//           )}
//         </div>

//         {/* ARROW */}
//         <span
//           className={`transition-transform duration-200 ${
//             open ? "rotate-180" : "rotate-0"
//           }`}
//         >
//           <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
//             <path
//               d="M5 7l5 5 5-5"
//               stroke="#555"
//               strokeWidth="1.6"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//             />
//           </svg>
//         </span>
//       </div>

//       {/* DROPDOWN */}
//       {open && (
//         <div className="absolute right-0 z-40 mt-1 w-[242px] max-h-[260px] bg-white border border-[#DDE1E6] rounded-[14px] shadow-md p-[10px] flex flex-col gap-[6px]">
//           <div className="w-full h-[40px] border rounded-[10px] flex items-center px-[10px]">
//             <input
//               type="text"
//               placeholder="Search"
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               className="w-full outline-none"
//             />
//           </div>

//           <div className="flex flex-col bg-[#F8F8F9] rounded-[10px] overflow-hidden">
//             <div className="flex items-center gap-2 bg-[#E8E8E8] px-[10px] py-[8px]">
//               <input
//                 type="checkbox"
//                 checked={allSelected}
//                 onChange={(e) => handleSelectAll(e.target.checked)}
//               />
//               <span className="text-sm font-medium">Select All</span>
//             </div>

//             <div className="max-h-[160px] overflow-y-auto px-[10px]">
//               {filtered.map((sec) => {
//                 const selected = value.includes(sec.section_no);
//                 return (
//                   <label
//                     key={sec.section_no}
//                     className={`flex items-center gap-2 py-1 px-1 cursor-pointer rounded-md ${
//                       selected
//                         ? "bg-[#EBF5FA] text-[#2DAFE6]"
//                         : "hover:bg-[#F1F1F1]"
//                     }`}
//                   >
//                     <input
//                       type="checkbox"
//                       checked={selected}
//                       onChange={() =>
//                         onChange(
//                           selected
//                             ? value.filter((id) => id !== sec.section_no)
//                             : [...value, sec.section_no],
//                         )
//                       }
//                     />
//                     {sec.section_no}
//                   </label>
//                 );
//               })}

//               {filtered.length === 0 && (
//                 <p className="text-sm text-gray-500 py-2 text-center">
//                   No sections found
//                 </p>
//               )}
//             </div>
//           </div>

//           <CustomButton
//             onClick={() => setOpen(false)}
//             className="w-full h-[40px] bg-[#27A5CC] text-white font-medium rounded-[8px] mt-2"
//           >
//             Done
//           </CustomButton>
//         </div>
//       )}
//     </div>
//   );
// }
