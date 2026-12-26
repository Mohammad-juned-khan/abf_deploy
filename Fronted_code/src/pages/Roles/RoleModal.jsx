import { useEffect, useState } from "react";
import ToggleSwitch from "./ToggleSwitch";

import CustomInput from "../../common/custom/CustomInput";

function RoleModal({
  onClose,
  onSubmit,
  isEditMode,
  initialData,
  permissions,
}) {
  const [formData, setFormData] = useState({
    role_name: "",
    role_description: "",
    is_active: true,
    permissions: [],
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        role_name: initialData?.role_name,
        role_description: initialData?.role_description,
        is_active: initialData?.is_active ?? true,
        permissions: Array.isArray(initialData?.permissions)
          ? initialData?.permissions
          : initialData?.permissions?.split(",") || [],
      });
    }
  }, [initialData]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handlePermissionChange = (e) => {
    const { value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      permissions: checked
        ? [...prev.permissions, value]
        : prev.permissions.filter((p) => p !== value),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-transparent bg-opacity-30 backdrop-blur-sm z-50">
      <div className="bg-white text-black rounded-[12px] w-full max-w-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 border-b border-[#dbe9ef]">
          <h2 className="text-[24px] font-semibold text-[#3A3A3A]">
            {isEditMode ? "Edit Role" : "Create Role"}
          </h2>
          <button
            onClick={onClose}
            type="button"
            className="text-gray-500 text-xl font-bold hover:text-gray-700 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <form onSubmit={handleSubmit}>
            {/* Role name */}
            <CustomInput
              label="Role Name"
              type="text"
              name="role_name"
              value={formData.role_name}
              onChange={handleChange}
              required
            />

            {/* Description */}
            <CustomInput
              label="Description"
              type="text"
              name="role_description"
              value={formData.role_description}
              onChange={handleChange}
              required
            />

            {/* Permissions */}
            <div className="mb-5">
              <label className="block mb-2 text-gray-700 font-medium">
                Permissions
              </label>

              <div className="rounded-lg bg-white border border-gray-300 p-2">
                {/* Inner scroll area */}
                <div className="max-h-40 overflow-y-auto custom-scrollbar pr-2">
                  {permissions.map((perm) => (
                    <label key={perm} className="flex items-center mb-1.5">
                      <input
                        type="checkbox"
                        value={perm}
                        checked={formData.permissions.includes(perm)}
                        onChange={handlePermissionChange}
                        className="mr-2 cursor-pointer"
                      />
                      {perm
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Toggle */}
            <ToggleSwitch
              checked={formData.is_active}
              onChange={(val) => setFormData({ ...formData, is_active: val })}
            />

            {/* Footer Buttons */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="w-[101.5px] h-[35px] border border-[#27A5CC] text-[#27A5CC] rounded-[8px] flex items-center justify-center hover:bg-[#e9f8fc] transition"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="w-[101.5px] h-[35px] bg-[#27A5CC] text-white rounded-[8px] flex items-center justify-center hover:bg-[#1b8db1] transition"
              >
                {isEditMode ? "Save" : "Create"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
export default RoleModal;

// before rbac

// import { useEffect, useState } from 'react';
// import ToggleSwitch from './ToggleSwitch';

// import CustomInput from '../../common/custom/CustomInput';

// function RoleModal({
//   onClose,
//   onSubmit,
//   isEditMode,
//   initialData,
//   permissions,
// }) {
//   const [formData, setFormData] = useState({
//     role_name: '',
//     role_description: '',
//     is_active: true,
//     permissions: [],
//   });

//   useEffect(() => {
//     if (initialData) {
//       setFormData({
//         role_name: initialData?.role_name,
//         role_description: initialData?.role_description,
//         is_active: initialData?.is_active ?? true,
//         permissions: Array.isArray(initialData?.permissions)
//           ? initialData?.permissions
//           : initialData?.permissions?.split(',') || [],
//       });
//     }
//   }, [initialData]);

//   const handleChange = (e) =>
//     setFormData({ ...formData, [e.target.name]: e.target.value });

//   const handlePermissionChange = (e) => {
//     const { value, checked } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       permissions: checked
//         ? [...prev.permissions, value]
//         : prev.permissions.filter((p) => p !== value),
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     onSubmit(formData);
//   };

//   return (
//     <div className="fixed inset-0 flex items-center justify-center bg-transparent bg-opacity-30 backdrop-blur-sm z-50">
//       <div className="bg-white text-black rounded-[12px] w-full max-w-lg shadow-lg overflow-hidden">
//         {/* Header */}
//         <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 border-b border-[#dbe9ef]">
//           <h2 className="text-[24px] font-semibold text-[#3A3A3A]">
//             {isEditMode ? 'Edit Role' : 'Create Role'}
//           </h2>
//           <button
//             onClick={onClose}
//             type="button"
//             className="text-gray-500 text-xl font-bold hover:text-gray-700 transition cursor-pointer"
//           >
//             ✕
//           </button>
//         </div>

//         {/* Body */}
//         <div className="p-6">
//           <form onSubmit={handleSubmit}>
//             {/* Role name */}
//             <CustomInput
//               label="Role Name"
//               type="text"
//               name="role_name"
//               value={formData.role_name}
//               onChange={handleChange}
//               required
//             />

//             {/* Description */}
//             <CustomInput
//               label="Description"
//               type="text"
//               name="role_description"
//               value={formData.role_description}
//               onChange={handleChange}
//               required
//             />

//             {/* Permissions */}
//             <div className="mb-5">
//               <label className="block mb-2 text-gray-700 font-medium">
//                 Permissions
//               </label>

//               <div className="rounded-lg bg-white border border-gray-300 p-2">
//                 {/* Inner scroll area */}
//                 <div className="max-h-40 overflow-y-auto custom-scrollbar pr-2">
//                   {permissions.map((perm) => (
//                     <label key={perm} className="flex items-center mb-1.5">
//                       <input
//                         type="checkbox"
//                         value={perm}
//                         checked={formData.permissions.includes(perm)}
//                         onChange={handlePermissionChange}
//                         className="mr-2 cursor-pointer"
//                       />
//                       {perm
//                         .replace(/_/g, ' ')
//                         .replace(/\b\w/g, (c) => c.toUpperCase())}
//                     </label>
//                   ))}
//                 </div>
//               </div>
//             </div>

//             {/* Active Toggle */}
//             <ToggleSwitch
//               checked={formData.is_active}
//               onChange={(val) => setFormData({ ...formData, is_active: val })}
//             />

//             {/* Footer Buttons */}
//             <div className="flex justify-end gap-3 mt-6">
//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="w-[101.5px] h-[35px] border border-[#27A5CC] text-[#27A5CC] rounded-[8px] flex items-center justify-center hover:bg-[#e9f8fc] transition"
//               >
//                 Cancel
//               </button>

//               <button
//                 type="submit"
//                 className="w-[101.5px] h-[35px] bg-[#27A5CC] text-white rounded-[8px] flex items-center justify-center hover:bg-[#1b8db1] transition"
//               >
//                 {isEditMode ? 'Save' : 'Create'}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }
// export default RoleModal;
