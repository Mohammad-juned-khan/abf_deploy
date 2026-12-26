import { useEffect, useState } from "react";

import ToggleSwitch from "../Roles/ToggleSwitch";

import CustomInput from "../../common/custom/CustomInput";

import { designationSchema } from "../../validationSchemas/designationSchema";
//import toastService from "../../components/toastService";

function DesignationModal({
  isOpen,
  onClose,
  onSubmit,
  isEditMode,
  initialData,
}) {
  if (!isOpen) return null;
  const [formData, setFormData] = useState({
    designation_name: "",
    designation_description: "",
    // level_hierarchy: '',
    is_active: false,
    department: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        designation_name: initialData?.designation_name,
        designation_description: initialData?.designation_description,
        // level_hierarchy: initialData?.level_hierarchy,

        department: initialData?.department,
        is_active: initialData?.is_active,
      });
    }
  }, [initialData]);

  // const handleChange = (e) =>
  //   setFormData({ ...formData, [e.target.name]: e.target.value });

  // const handleSubmit = (e) => {
  //   e.preventDefault();
  //   onSubmit(formData);
  // };



const handleChange = async (e) => {
  const { name, value } = e.target;

  const updatedForm = {
    ...formData,
    [name]: value,
  };

  setFormData(updatedForm);

  try {
    // validate only that field
    await designationSchema.validateAt(name, updatedForm);

    // If valid → remove error
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  } catch (err) {
    // If invalid (including empty required) → set error
    setErrors((prev) => ({
      ...prev,
      [name]: err.message,
    }));
  }
};



  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await designationSchema.validate(formData, { abortEarly: false });
      setErrors({}); // clear old errors

      // If validation passes → call parent submit
      onSubmit(formData);
    } catch (validationError) {
      const formattedErrors = {};

      validationError.inner.forEach((err) => {
        if (!formattedErrors[err.path]) {
          formattedErrors[err.path] = err.message;
        }
      });

      setErrors(formattedErrors);

      // Optional: show first error toast
      // if (validationError.inner.length > 0) {
      //   toastService.error(validationError.inner[0].message);
      // }
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-transparent bg-opacity-30 backdrop-blur-sm z-50">
      <div className="bg-white text-black rounded-[12px] w-full max-w-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 border-b border-[#dbe9ef]">
          <h2 className="text-[22px] font-semibold text-[#3A3A3A]">
            {isEditMode ? "Edit Designation" : "Create Designation"}
          </h2>
          <button
            onClick={onClose}
            type="button"
            className="text-gray-500 text-xl font-bold hover:text-gray-700 transition cursor-pointer"
          >
            ✕
          </button>
        </div>
        <div className="p-6">
          <form onSubmit={handleSubmit}>
            {/*designation Name */}

            <CustomInput
              label="Designation Name"
              type="text"
              name="designation_name"
              value={formData.designation_name}
              onChange={handleChange}
              error={errors.designation_name}
              required
            />

            {/* Description */}

            <CustomInput
              label="Description"
              type="text"
              name="designation_description"
              value={formData.designation_description}
              error={errors.designation_description}
              onChange={handleChange}
              required
            />

            {/* Level of Hierarchy */}

            {/* <CustomInput
              label="Level of hierarchy"
              type="text"
              name="level_hierarchy"
              value={formData.level_hierarchy}
              onChange={handleChange}
              required
            /> */}

            {/* Department */}

            <CustomInput
              label="Department"
              type="text"
              name="department"
              value={formData.department}
              error={errors.department}
              onChange={handleChange}
              required
            />

            {/* Active Toggle */}
            <ToggleSwitch
              checked={formData.is_active}
              onChange={(val) => setFormData({ ...formData, is_active: val })}
            />

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="w-[101.5px] h-[35px] border border-[#27A5CC] text-[#27A5CC] rounded-[8px] flex items-center justify-center cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="w-[101.5px] h-[35px] bg-[#27A5CC] text-white rounded-[8px] flex items-center justify-center cursor-pointer"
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

export default DesignationModal;




//16-feb


// import { useEffect, useState } from "react";
// import ToggleSwitch from "../Roles/ToggleSwitch";
// import CustomInput from "../../common/custom/CustomInput";



// function DesignationModal({
//   isOpen,
//   onClose,
//   onSubmit,
//   isEditMode,
//   initialData,
// }) {
//   if (!isOpen) return null;
//   const [formData, setFormData] = useState({
//     designation_name: "",
//     designation_description: "",
//     // level_hierarchy: '',
//     is_active: false,
//     department: "",
//   });

//   const [errors, setErrors] = useState({});

//   useEffect(() => {
//     if (initialData) {
//       setFormData({
//         designation_name: initialData?.designation_name,
//         designation_description: initialData?.designation_description,
//         // level_hierarchy: initialData?.level_hierarchy,

//         department: initialData?.department,
//         is_active: initialData?.is_active,
//       });
//     }
//   }, [initialData]);

//   const handleChange = (e) =>
//     setFormData({ ...formData, [e.target.name]: e.target.value });

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     onSubmit(formData);
//   };



//   return (
//     <div className="fixed inset-0 flex items-center justify-center bg-transparent bg-opacity-30 backdrop-blur-sm z-50">
//       <div className="bg-white text-black rounded-[12px] w-full max-w-lg shadow-lg overflow-hidden">
//         {/* Header */}
//         <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 border-b border-[#dbe9ef]">
//           <h2 className="text-[22px] font-semibold text-[#3A3A3A]">
//             {isEditMode ? "Edit Designation" : "Create Designation"}
//           </h2>
//           <button
//             onClick={onClose}
//             type="button"
//             className="text-gray-500 text-xl font-bold hover:text-gray-700 transition cursor-pointer"
//           >
//             ✕
//           </button>
//         </div>
//         <div className="p-6">
//           <form onSubmit={handleSubmit}>
//             {/*designation Name */}

//             <CustomInput
//               label="Designation Name"
//               type="text"
//               name="designation_name"
//               value={formData.designation_name}
//               onChange={handleChange}
   
//               required
//             />

//             {/* Description */}

//             <CustomInput
//               label="Description"
//               type="text"
//               name="designation_description"
//               value={formData.designation_description}
        
//               onChange={handleChange}
//               required
//             />

//             {/* Level of Hierarchy */}

//             {/* <CustomInput
//               label="Level of hierarchy"
//               type="text"
//               name="level_hierarchy"
//               value={formData.level_hierarchy}
//               onChange={handleChange}
//               required
//             /> */}

//             {/* Department */}

//             <CustomInput
//               label="Department"
//               type="text"
//               name="department"
//               value={formData.department}
          
//               onChange={handleChange}
//               required
//             />

//             {/* Active Toggle */}
//             <ToggleSwitch
//               checked={formData.is_active}
//               onChange={(val) => setFormData({ ...formData, is_active: val })}
//             />

//             <div className="flex justify-end gap-3 mt-6">
//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="w-[101.5px] h-[35px] border border-[#27A5CC] text-[#27A5CC] rounded-[8px] flex items-center justify-center cursor-pointer"
//               >
//                 Cancel
//               </button>

//               <button
//                 type="submit"
//                 className="w-[101.5px] h-[35px] bg-[#27A5CC] text-white rounded-[8px] flex items-center justify-center cursor-pointer"
//               >
//                 {isEditMode ? "Save" : "Create"}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default DesignationModal;
