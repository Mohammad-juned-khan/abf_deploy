// InviteUser.jsx
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import CustomButton from "../../common/custom/CustomButton";
import CustomDropdown from "../../common/custom/CustomDropdown";
import CustomInput from "../../common/custom/CustomInput";
import toastService from "../../components/toastService";

import { fetchDesignations } from "../../features/designations/designationSlice";
import { fetchPendingInvitations } from "../../features/invitations/invitationSlice";
import {
  fetchAllPermissions,
  fetchMyPermissions,
} from "../../features/permissions/permissionsSlice";
import { fetchRoles } from "../../features/roles/rolesSlice";
import { inviteUser } from "../../features/users/usersSlice";

import { inviteUserSchema } from "../../validationSchemas/userSchema";

export default function InviteUser({ onClose }) {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    role: "",
    designation: "",
    allow_permissions: [],
    deny_permissions: [],
  });

  const [errors, setErrors] = useState({});

  // Redux selectors
  const roles = useSelector((state) => state.roles?.roles || []);

  // my role

  const myRole = useSelector((state) => state.auth?.user?.role);
  const designations = useSelector(
    (state) => state.designations?.designations || [],
  );
  const allPermissions = useSelector((state) => state.permissions?.all || []);
  //console.log('all permission', allPermissions);
  const myPermissions = useSelector((state) => state.permissions?.my || []);

  //console.log('my permission', myPermissions);

  const loading = useSelector((state) => state.users?.loading || false);

  // Fetch required data
  useEffect(() => {
    dispatch(fetchRoles());
    dispatch(fetchDesignations());
    dispatch(fetchAllPermissions());
    dispatch(fetchMyPermissions());
  }, [dispatch]);

  // const handleChange = (e) => {
  //   const { name, value } = e.target;

  //   //  Role change logic → auto-select role permissions
  //   if (name === "role") {
  //     const selectedRole = roles.find((r) => r.role_name === value);

  //     if (selectedRole) {
  //       setFormData((prev) => ({
  //         ...prev,
  //         role: value,
  //         allow_permissions: [...selectedRole.permissions], // ROLE BASE PERMISSION
  //         deny_permissions: [],
  //       }));
  //     } else {
  //       setFormData({ ...formData, role: value });
  //     }

  //     return;
  //   }

  //   setFormData({ ...formData, [name]: value });
  // };
  const handleChange = async (e) => {
    const { name, value } = e.target;

    let updatedForm = {
      ...formData,
      [name]: value,
    };

    // ✅ Role change logic (keep your existing logic)
    if (name === "role") {
      const selectedRole = roles.find((r) => r.role_name === value);

      if (selectedRole) {
        updatedForm = {
          ...updatedForm,
          role: value,
          allow_permissions: [...selectedRole.permissions],
          deny_permissions: [],
        };
      }
    }

    setFormData(updatedForm);

    // ✅ Field-level Yup validation
    try {
      await inviteUserSchema.validateAt(name, updatedForm);

      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [name]: err.message,
      }));
    }
  };

  const togglePermission = (perm) => {
    setFormData((prev) => {
      const isAllowed = prev.allow_permissions.includes(perm);

      if (isAllowed) {
        //  Unchecked → move to deny
        return {
          ...prev,
          allow_permissions: prev.allow_permissions.filter((p) => p !== perm),
          deny_permissions: prev.deny_permissions.includes(perm)
            ? prev.deny_permissions
            : [...prev.deny_permissions, perm],
        };
      }

      //  Checked → allow
      return {
        ...prev,
        allow_permissions: [...prev.allow_permissions, perm],
        deny_permissions: prev.deny_permissions.filter((p) => p !== perm),
      };
    });
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();

  //   if (!myPermissions.includes("invite_user")) {
  //     toastService.error("You do not have permission to invite users.");
  //     return;
  //   }

  //   const roleId = roles.find((r) => r.role_name === formData.role)?.role_id;
  //   const designationId = designations.find(
  //     (d) => d.designation_name === formData.designation,
  //   )?.designation_id;

  //   if (!roleId || !designationId) {
  //     toastService.error("Please select role & designation");
  //     return;
  //   }

  //   const payload = {
  //     email: formData.email,
  //     first_name: formData.firstName,
  //     last_name: formData.lastName,
  //     role_id: roleId,
  //     designation_id: designationId,
  //     allow_permissions: formData.allow_permissions,
  //     deny_permissions: formData.deny_permissions,
  //   };

  //   try {
  //     const result = await dispatch(inviteUser(payload));

  //     if (result.meta.requestStatus === "fulfilled") {
  //       toastService.success("Invitation sent successfully!");

  //       setFormData({
  //         email: "",
  //         firstName: "",
  //         lastName: "",
  //         role: "",
  //         designation: "",
  //         allow_permissions: [],
  //         deny_permissions: [],
  //       });

  //       dispatch(fetchMyPermissions());
  //       dispatch(fetchPendingInvitations());
  //       onClose();
  //     } else {
  //       toastService.error("Failed: " + JSON.stringify(result.payload));
  //     }
  //   } catch (err) {
  //     toastService.error("Something went wrong!");
  //   }
  // };

  // role filter
  
  
  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ 1. Yup Validation
    try {
      await inviteUserSchema.validate(formData, { abortEarly: false });
      setErrors({}); // clear previous errors
    } catch (validationError) {
      const formattedErrors = {};

      validationError.inner.forEach((err) => {
        if (!formattedErrors[err.path]) {
          formattedErrors[err.path] = err.message;
        }
      });

      setErrors(formattedErrors);

      // show first error in toast
      // if (validationError.inner.length > 0) {
      //   toastService.error(validationError.inner[0].message);
      // }

      return; // stop submit if validation fails
    }

    // ✅ 2. Permission Check
    if (!myPermissions.includes("invite_user")) {
      toastService.error("You do not have permission to invite users.");
      return;
    }

    // ✅ 3. Get Role & Designation IDs
    const roleId = roles.find((r) => r.role_name === formData.role)?.role_id;

    const designationId = designations.find(
      (d) => d.designation_name === formData.designation,
    )?.designation_id;

    if (!roleId || !designationId) {
      toastService.error("Please select role & designation");
      return;
    }

    // ✅ 4. Create Payload
    const payload = {
      email: formData.email.trim(),
      first_name: formData.firstName.trim(),
      last_name: formData.lastName.trim(),
      role_id: roleId,
      designation_id: designationId,
      allow_permissions: formData.allow_permissions,
      deny_permissions: formData.deny_permissions,
    };

    // ✅ 5. API Call
    try {
      const result = await dispatch(inviteUser(payload));

      if (result.meta.requestStatus === "fulfilled") {
        toastService.success("Invitation sent successfully!");

        // Reset Form
        setFormData({
          email: "",
          firstName: "",
          lastName: "",
          role: "",
          designation: "",
          allow_permissions: [],
          deny_permissions: [],
        });

        setErrors({});

        dispatch(fetchMyPermissions());
        dispatch(fetchPendingInvitations());
        onClose();
      } else {
        toastService.error(
          typeof result.payload === "string"
            ? result.payload
            : "Failed to send invitation",
        );
      }
    } catch (error) {
      toastService.error("Something went wrong!");
    }
  };

  const normalizedMyRole = myRole?.toLowerCase().replace(/\s+/g, "");

  const filteredRoles = roles.filter((role) => {
    const roleName = role.role_name?.toLowerCase().replace(/\s+/g, "");

    //  Super Admin role sirf Super Admin ko dikhe
    if (roleName === "superadmin" && normalizedMyRole !== "superadmin") {
      return false;
    }

    // baaki sab roles allowed
    return true;
  });

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm z-50">
      <div
        className="rounded-[16px] shadow-2xl flex flex-col bg-white"
        style={{
          width: "540px",
          height: "auto",
          maxHeight: "90vh",
          paddingBottom: "20px",
        }}
      >
        {/* Header */}
        <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 rounded-t-[16px] border-b border-[#D3EAF4]">
          <h2 className="text-xl font-semibold text-gray-800">Invite User</h2>
          <button
            onClick={onClose}
            type="button"
            className="text-gray-500 text-xl font-semibold cursor-pointer hover:text-gray-700 transition"
          >
            ✕
          </button>
        </div>

        {/* Form Section */}
        <div className="px-6 pt-5 overflow-y-auto max-h-[70vh]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <CustomInput
              label="Email Address"
              type="email"
              name="email"
              placeholder="Enter email"
              value={formData.email}
              error={errors.email}
              onChange={handleChange}
              required
            />

            <CustomInput
              label="First Name"
              type="text"
              name="firstName"
              placeholder="Enter first name"
              value={formData.firstName}
              error={errors.firstName}
              onChange={handleChange}
              required
            />

            <CustomInput
              label="Last Name"
              type="text"
              name="lastName"
              placeholder="Enter last name"
              value={formData.lastName}
              error={errors.lastName}
              onChange={handleChange}
              required
            />

            {/* Role */}
            <CustomDropdown
              label="Role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              options={filteredRoles}
              optionLabel="role_name"
              optionValue="role_name"
              error={errors.role}
              placeholder="Select Role"
            />

            {/* Designation */}
            <CustomDropdown
              label="Designation"
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              options={designations}
              optionLabel="designation_name"
              optionValue="designation_name"
              placeholder="Select Designation"
              error={errors.designation}
            />

            {/* Permissions Section */}
            <div>
              <label className="block mb-2 text-gray-700 font-medium">
                User-Specific Permissions
              </label>

              <div className="rounded-lg bg-white border border-gray-300 p-2">
                <div className="max-h-40 overflow-y-auto custom-scrollbar pr-2">
                  {allPermissions.map((perm) => {
                    const isAllowed = formData.allow_permissions.includes(perm);
                    const isDenied = formData.deny_permissions.includes(perm);

                    return (
                      <label key={perm} className="flex items-center mb-1.5">
                        <input
                          type="checkbox"
                          onChange={() => togglePermission(perm)}
                          checked={isAllowed}
                          className="mr-2 cursor-pointer"
                        />

                        <span>
                          {perm
                            .replace(/_/g, " ")
                            .replace(/\b\w/g, (c) => c.toUpperCase())}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-4">
              <CustomButton
                type="submit"
                loading={loading}
                disabled={!myPermissions.includes("invite_user")}
                className="w-full bg-[#27A5CC] hover:bg-[#1E8FB0] text-white font-semibold py-2 rounded-lg shadow-md transition"
              >
                Invite
              </CustomButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

//16-jan-2026
// // InviteUser.jsx
// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";

// import CustomButton from "../../common/custom/CustomButton";
// import CustomDropdown from "../../common/custom/CustomDropdown";
// import CustomInput from "../../common/custom/CustomInput";
// import toastService from "../../components/toastService";

// import { fetchDesignations } from "../../features/designations/designationSlice";
// import { fetchPendingInvitations } from "../../features/invitations/invitationSlice";
// import {
//   fetchAllPermissions,
//   fetchMyPermissions,
// } from "../../features/permissions/permissionsSlice";
// import { fetchRoles } from "../../features/roles/rolesSlice";
// import { inviteUser } from "../../features/users/usersSlice";

// export default function InviteUser({ onClose }) {
//   const dispatch = useDispatch();

//   const [formData, setFormData] = useState({
//     email: "",
//     firstName: "",
//     lastName: "",
//     role: "",
//     designation: "",
//     allow_permissions: [],
//     deny_permissions: [],
//   });

//   // Redux selectors
//   const roles = useSelector((state) => state.roles?.roles || []);

//   // my role

//   const myRole = useSelector((state) => state.auth?.user?.role);
// ;

//   const designations = useSelector(
//     (state) => state.designations?.designations || [],
//   );
//   const allPermissions = useSelector((state) => state.permissions?.all || []);
//     //console.log('all permission', allPermissions);
//   const myPermissions = useSelector((state) => state.permissions?.my || []);

//   //console.log('my permission', myPermissions);

//   const loading = useSelector((state) => state.users?.loading || false);

//   // Fetch required data
//   useEffect(() => {
//     dispatch(fetchRoles());
//     dispatch(fetchDesignations());
//     dispatch(fetchAllPermissions());
//     dispatch(fetchMyPermissions());
//   }, [dispatch]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;

//     //  Role change logic → auto-select role permissions
//     if (name === "role") {
//       const selectedRole = roles.find((r) => r.role_name === value);

//       if (selectedRole) {
//         setFormData((prev) => ({
//           ...prev,
//           role: value,
//           allow_permissions: [...selectedRole.permissions], // ROLE BASE PERMISSION
//           deny_permissions: [],
//         }));
//       } else {
//         setFormData({ ...formData, role: value });
//       }

//       return;
//     }

//     setFormData({ ...formData, [name]: value });
//   };

//   const togglePermission = (perm) => {
//     setFormData((prev) => {
//       const isAllowed = prev.allow_permissions.includes(perm);

//       if (isAllowed) {
//         //  Unchecked → move to deny
//         return {
//           ...prev,
//           allow_permissions: prev.allow_permissions.filter((p) => p !== perm),
//           deny_permissions: prev.deny_permissions.includes(perm)
//             ? prev.deny_permissions
//             : [...prev.deny_permissions, perm],
//         };
//       }

//       //  Checked → allow
//       return {
//         ...prev,
//         allow_permissions: [...prev.allow_permissions, perm],
//         deny_permissions: prev.deny_permissions.filter((p) => p !== perm),
//       };
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!myPermissions.includes("invite_user")) {
//       toastService.error("You do not have permission to invite users.");
//       return;
//     }

//     const roleId = roles.find((r) => r.role_name === formData.role)?.role_id;
//     const designationId = designations.find(
//       (d) => d.designation_name === formData.designation,
//     )?.designation_id;

//     if (!roleId || !designationId) {
//       toastService.error("Please select role & designation");
//       return;
//     }

//     const payload = {
//       email: formData.email,
//       first_name: formData.firstName,
//       last_name: formData.lastName,
//       role_id: roleId,
//       designation_id: designationId,
//       allow_permissions: formData.allow_permissions,
//       deny_permissions: formData.deny_permissions,
//     };

//     try {
//       const result = await dispatch(inviteUser(payload));

//       if (result.meta.requestStatus === "fulfilled") {
//         toastService.success("Invitation sent successfully!");

//         setFormData({
//           email: "",
//           firstName: "",
//           lastName: "",
//           role: "",
//           designation: "",
//           allow_permissions: [],
//           deny_permissions: [],
//         });

//         dispatch(fetchMyPermissions());
//         dispatch(fetchPendingInvitations());
//         onClose();
//       } else {
//         toastService.error("Failed: " + JSON.stringify(result.payload));
//       }
//     } catch (err) {
//       toastService.error("Something went wrong!");
//     }
//   };

//   // role filter

//   const normalizedMyRole = myRole?.toLowerCase().replace(/\s+/g, "");

//   const filteredRoles = roles.filter((role) => {
//     const roleName = role.role_name?.toLowerCase().replace(/\s+/g, "");

//     //  Super Admin role sirf Super Admin ko dikhe
//     if (roleName === "superadmin" && normalizedMyRole !== "superadmin") {
//       return false;
//     }

//     // baaki sab roles allowed
//     return true;
//   });

//   return (
//     <div className="fixed inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm z-50">
//       <div
//         className="rounded-[16px] shadow-2xl flex flex-col bg-white"
//         style={{
//           width: "540px",
//           height: "auto",
//           maxHeight: "90vh",
//           paddingBottom: "20px",
//         }}
//       >
//         {/* Header */}
//         <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 rounded-t-[16px] border-b border-[#D3EAF4]">
//           <h2 className="text-xl font-semibold text-gray-800">Invite User</h2>
//           <button
//             onClick={onClose}
//             type="button"
//             className="text-gray-500 text-xl font-semibold cursor-pointer hover:text-gray-700 transition"
//           >
//             ✕
//           </button>
//         </div>

//         {/* Form Section */}
//         <div className="px-6 pt-5 overflow-y-auto max-h-[70vh]">
//           <form onSubmit={handleSubmit} className="flex flex-col gap-4">
//             <CustomInput
//               label="Email Address"
//               type="email"
//               name="email"
//               placeholder="Enter email"
//               value={formData.email}
//               onChange={handleChange}
//               required
//             />

//             <CustomInput
//               label="First Name"
//               type="text"
//               name="firstName"
//               placeholder="Enter first name"
//               value={formData.firstName}
//               onChange={handleChange}
//               required
//             />

//             <CustomInput
//               label="Last Name"
//               type="text"
//               name="lastName"
//               placeholder="Enter last name"
//               value={formData.lastName}
//               onChange={handleChange}
//               required
//             />

//             {/* Role */}
//             <CustomDropdown
//               label="Role"
//               name="role"
//               value={formData.role}
//               onChange={handleChange}
//               options={filteredRoles}
//               optionLabel="role_name"
//               optionValue="role_name"
//               placeholder="Select Role"
//             />

//             {/* Designation */}
//             <CustomDropdown
//               label="Designation"
//               name="designation"
//               value={formData.designation}
//               onChange={handleChange}
//               options={designations}
//               optionLabel="designation_name"
//               optionValue="designation_name"
//               placeholder="Select Designation"
//             />

//             {/* Permissions Section */}
//             <div>
//               <label className="block mb-2 text-gray-700 font-medium">
//                 User-Specific Permissions
//               </label>

//               <div className="rounded-lg bg-white border border-gray-300 p-2">
//                 <div className="max-h-40 overflow-y-auto custom-scrollbar pr-2">
//                   {allPermissions.map((perm) => {
//                     const isAllowed = formData.allow_permissions.includes(perm);
//                     const isDenied = formData.deny_permissions.includes(perm);

//                     return (
//                       <label key={perm} className="flex items-center mb-1.5">
//                         <input
//                           type="checkbox"
//                           onChange={() => togglePermission(perm)}
//                           checked={isAllowed}
//                           className="mr-2 cursor-pointer"
//                         />

//                         <span>
//                           {perm
//                             .replace(/_/g, " ")
//                             .replace(/\b\w/g, (c) => c.toUpperCase())}
//                         </span>
//                       </label>
//                     );
//                   })}
//                 </div>
//               </div>
//             </div>

//             {/* Submit */}
//             <div className="pt-4">
//               <CustomButton
//                 type="submit"
//                 loading={loading}
//                 disabled={!myPermissions.includes("invite_user")}
//                 className="w-full bg-[#27A5CC] hover:bg-[#1E8FB0] text-white font-semibold py-2 rounded-lg shadow-md transition"
//               >
//                 Invite
//               </CustomButton>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }
