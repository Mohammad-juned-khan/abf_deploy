import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Spinner from "../../components/Spinner";
import { fetchAllPermissions } from "../../features/permissions/permissionsSlice";
import {
  createRole,
  deleteRole,
  fetchRoles,
  updateRole,
} from "../../features/roles/rolesSlice";

import RoleModal from "./RoleModal";
import RolesTable from "./RolesTable";

import ShiftInfo from "../../components/ShiftInfo";
import toastService from "../../components/toastService";

import PageHeader from "../../components/PageHeader";

import CustomDeleteModal from "../../common/custom/CustomDeleteModal";

// Import Tabel search

import TableSearch from "../../common/Table/TableSearch";

function RolesManagement({ isSidebarOpen }) {
  const dispatch = useDispatch();

  // Redux states
  const {
    roles,
    loading: rolesLoading,
    error: rolesError,
  } = useSelector((state) => state.roles);
  const {
    all,
    loading: permissionsLoading,
    error: permissionsError,
  } = useSelector((state) => state.permissions);

  // const permissions = all?.permissions || [];
  const permissions = all || [];

  // Local states
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentRole, setCurrentRole] = useState(null);

  const [showConfirm, setShowConfirm] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState(null);

  // add search bar
  const [globalFilter, setGlobalFilter] = useState("");

  useEffect(() => {
    dispatch(fetchRoles());
    dispatch(fetchAllPermissions());
  }, [dispatch]);

  // Modal Handlers
  const handleOpenCreateModal = () => {
    setIsEditMode(false);
    setCurrentRole(null);
    setModalOpen(true);
  };

  const handleEdit = (role) => {
    setIsEditMode(true);
    setCurrentRole(role);
    setModalOpen(true);
  };

  const handleDelete = (role_id) => {
    setRoleToDelete(role_id);
    setShowConfirm(true);
  };

  const confirmDelete = () => {
    dispatch(deleteRole(roleToDelete)).then((result) => {
      if (deleteRole.fulfilled.match(result)) {
        toastService.success("Role deleted successfully");
      } else {
        const errorMessage =
          result.payload?.detail ||
          result.payload?.message ||
          result.payload?.error ||
          result.error?.message ||
          "Unknown error";

        toastService.error(`${errorMessage}`);
      }
    });

    setShowConfirm(false);
  };

  const handleSubmit = (formData) => {
    const payload = {
      ...formData,
      permissions: formData.permissions.join(","),
    };

    if (isEditMode && currentRole) {
      dispatch(
        updateRole({ role_id: currentRole.role_id, roleData: payload }),
      ).then((result) => {
        if (updateRole.fulfilled.match(result)) {
          toastService.success("Role updated successfully");
          setModalOpen(false);
          setCurrentRole(null);
        } else {
          toastService.error(
            `Failed to update role: ${
              result.payload?.message || "Unknown error"
            }`,
          );
        }
      });
    } else {
      dispatch(createRole(payload)).then((result) => {
        if (createRole.fulfilled.match(result)) {
          toastService.success("Role created successfully");
          setModalOpen(false);

          dispatch(fetchRoles()); // fetch role agaib
        } else {
          const msg =
            result.payload?.detail ||
            result.payload?.message ||
            result.error?.message ||
            "Unknown error";

          if (msg.includes("Role name already exists")) {
            toastService.error("Role already exists!");
            setModalOpen(false);
          } else {
            toastService.error(`Failed to create role: ${msg}`);
          }
        }
      });
    }
  };

  const isLoading = rolesLoading || permissionsLoading;

  const sidebarWidthOpen = "5rem";
  const sidebarWidthClosed = "1rem";

  return (
    <div
      className="
        relative flex flex-col
        transition-all duration-300 ease-in-out
        overflow-hidden
        font-urbanist
        w-full max-w-[1900px]
        mx-auto
        px-4 md:px-6 lg:px-8
        pt-4 md:pt-4
        space-y-1
      "
      style={{
        height: "100vh",
        marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
      }}
    >
      {/* ===== PAGE HEADER ===== */}
      <PageHeader mainTitle="User Management" subTitle="Roles" />

      {/* ===== SHIFT INFO ===== */}
      <ShiftInfo />

      {/* ===== ACTIONS ROW ===== */}
      <div
        className="
          flex flex-wrap justify-between items-center
          gap-4 mt-1 
        "
      ></div>

      {/* ===== TABLE ===== */}

      <div className="flex item-start mt-[1%]">
        <TableSearch
          value={globalFilter}
          onChange={setGlobalFilter}
          placeholder="Search..."
        />
      </div>

      <div className="w-full flex-1 overflow-hidden max-h-[68vh] rounded-[12px] mt-[1%]">
        {isLoading ? (
          <Spinner />
        ) : (
          <RolesTable
            roles={roles}
            onEdit={handleEdit}
            onDelete={handleDelete}
            // ✅ PASS SEARCH STATE
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
          />
        )}
      </div>

      {/* ===== ROLE MODAL ===== */}
      {modalOpen && (
        <RoleModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
          isEditMode={isEditMode}
          initialData={currentRole}
          permissions={permissions}
        />
      )}

      {/* ===== DELETE CONFIRMATION ===== */}
      {showConfirm && (
        <CustomDeleteModal
          isOpen={showConfirm}
          onClose={() => setShowConfirm(false)}
          onConfirm={confirmDelete}
          title="Delete Role?"
          message="Are you sure you want to delete this role?"
        />
      )}
    </div>
  );
}

export default RolesManagement;

// before rbac 12/10/2025

// import { useEffect, useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import Dasboard_back from '../../assets/images/Dasboard_back.png';
// import Spinner from '../../components/Spinner';
// import { fetchAllPermissions } from '../../features/permissions/permissionsSlice';
// import {
//   createRole,
//   deleteRole,
//   fetchRoles,
//   updateRole,
// } from '../../features/roles/rolesSlice';

// import { AddUserIcon } from '../../assets/icons/UserIcons';
// import RoleModal from './RoleModal';
// import RolesTable from './RolesTable';

// import ShiftInfo from '../../components/ShiftInfo';
// import toastService from '../../components/toastService';

// import PageHeader from '../../components/PageHeader';

// import CustomDeleteModal from '../../common/custom/CustomDeleteModal';

// function RolesManagement({ isSidebarOpen }) {
//   const dispatch = useDispatch();

//   // Redux states
//   const {
//     roles,
//     loading: rolesLoading,
//     error: rolesError,
//   } = useSelector((state) => state.roles);
//   const {
//     all,
//     loading: permissionsLoading,
//     error: permissionsError,
//   } = useSelector((state) => state.permissions);

//   // const permissions = all?.permissions || [];
//   const permissions = all || [];

//   // Local states
//   const [modalOpen, setModalOpen] = useState(false);
//   const [isEditMode, setIsEditMode] = useState(false);
//   const [currentRole, setCurrentRole] = useState(null);

//   const [showConfirm, setShowConfirm] = useState(false);
//   const [roleToDelete, setRoleToDelete] = useState(null);

//   useEffect(() => {
//     dispatch(fetchRoles());
//     dispatch(fetchAllPermissions());
//   }, [dispatch]);

//   // Modal Handlers
//   const handleOpenCreateModal = () => {
//     setIsEditMode(false);
//     setCurrentRole(null);
//     setModalOpen(true);
//   };

//   const handleEdit = (role) => {
//     setIsEditMode(true);
//     setCurrentRole(role);
//     setModalOpen(true);
//   };

//   const handleDelete = (role_id) => {
//     setRoleToDelete(role_id);
//     setShowConfirm(true);
//   };

//   const confirmDelete = () => {
//     dispatch(deleteRole(roleToDelete)).then((result) => {
//       console.log({ result });
//       if (deleteRole.fulfilled.match(result)) {
//         toastService.success('Role deleted successfully');
//       } else {
//         const errorMessage =
//           result.payload?.detail ||
//           result.payload?.message ||
//           result.payload?.error ||
//           result.error?.message ||
//           'Unknown error';
//         // toastService.error(`Failed to delete role: ${errorMessage}`);
//         toastService.error(`${errorMessage}`);
//       }
//     });

//     setShowConfirm(false);
//   };

//   const handleSubmit = (formData) => {
//     const payload = {
//       ...formData,
//       permissions: formData.permissions.join(','),
//     };

//     if (isEditMode && currentRole) {
//       dispatch(
//         updateRole({ role_id: currentRole.role_id, roleData: payload })
//       ).then((result) => {
//         if (updateRole.fulfilled.match(result)) {
//           toastService.success('Role updated successfully');
//           setModalOpen(false);
//           setCurrentRole(null);
//         } else {
//           toastService.error(
//             `Failed to update role: ${
//               result.payload?.message || 'Unknown error'
//             }`
//           );
//           //toastService.error(`You Don't have Permission!`);
//         }
//       });
//     } else {
//       dispatch(createRole(payload)).then((result) => {
//         if (createRole.fulfilled.match(result)) {
//           toastService.success('Role created successfully');
//           setModalOpen(false);

//           dispatch(fetchRoles()); // fetch role agaib
//         } else {
//           const msg =
//             result.payload?.detail ||
//             result.payload?.message ||
//             result.error?.message ||
//             'Unknown error';

//           if (msg.includes('Role name already exists')) {
//             toastService.error('Role already exists!');
//             setModalOpen(false);
//           } else {
//             toastService.error(`Failed to create role: ${msg}`);
//             //toastService.error(`You Don't have Permission!`);
//           }
//         }
//       });
//     }
//   };

//   // if (rolesError || permissionsError)
//   //   return <p className="text-red-500">Error loading data</p>;

//   const isLoading = rolesLoading || permissionsLoading;

//   const sidebarWidthOpen = '5rem';
//   const sidebarWidthClosed = '1rem';

//   return (
//     <div
//       className="
//         relative flex flex-col
//         transition-all duration-300 ease-in-out
//         overflow-hidden
//         font-urbanist
//         w-full max-w-[1900px]
//         mx-auto
//         px-4 md:px-6 lg:px-8
//         pt-4 md:pt-4
//         space-y-1
//       "
//       style={{
//         height: '100vh',
//         marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
//       }}
//     >
//       {/* ===== PAGE HEADER ===== */}
//       <PageHeader mainTitle="User Management" subTitle="Roles" />

//       {/* ===== SHIFT INFO ===== */}
//       <ShiftInfo />

//       {/* ===== STATS ===== */}
//       <div
//         className="
//           grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
//           gap-4 p-4 rounded-2xl
//         "
//         style={{
//           backgroundImage: `url(${Dasboard_back})`,
//           backgroundSize: 'cover',
//           backgroundPosition: 'center',
//         }}
//       >
//         {[
//           { title: 'Number of Defects', value: 6 },
//           { title: 'Under Maintenance', value: 6 },
//           { title: 'After Maintenance', value: 6 },
//         ].map((item, i) => (
//           <div
//             key={i}
//             className="
//               flex flex-col justify-between
//               bg-[#D9F3F9]/80 rounded-2xl
//               shadow-md px-4 py-3
//               backdrop-blur-sm border border-white
//             "
//           >
//             <span className="text-sm font-semibold text-[#4A4A4A]">Total</span>

//             <div className="flex items-center justify-between">
//               <span className="text-lg font-semibold text-[#212121]">
//                 {item.title}
//               </span>

//               <span className="text-lg font-bold bg-white px-4 py-1 rounded-lg shadow-sm">
//                 {item.value}
//               </span>
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* ===== ACTIONS ROW ===== */}
//       <div
//         className="
//           flex flex-wrap justify-between items-center
//           gap-4 mt-1
//         "
//       >
//         <div></div>

//         <button
//           onClick={handleOpenCreateModal}
//           className="
//             bg-[#27A5CC] text-white
//             w-[8.125rem] h-[2.5rem]
//             flex items-center justify-center gap-2
//             rounded-lg px-3 py-2
//             font-medium shadow-sm hover:shadow-md
//             transition-all
//           "
//         >
//           <AddUserIcon className="w-5 h-5" />
//           Add Role
//         </button>
//       </div>

//       {/* ===== TABLE ===== */}
//       {/* <div className="w-full overflow-x-auto h-[60rem] "> */}
//       {/* <div className="w-full flex-1  max-h-[50vh]"> */}
//       <div className="w-full flex-1 overflow-hidden max-h-[68vh] rounded-[12px]">
//         {isLoading ? (
//           <Spinner />
//         ) : (
//           <RolesTable
//             roles={roles}
//             onEdit={handleEdit}
//             onDelete={handleDelete}
//           />
//         )}
//       </div>

//       {/* ===== ROLE MODAL ===== */}
//       {modalOpen && (
//         <RoleModal
//           isOpen={modalOpen}
//           onClose={() => setModalOpen(false)}
//           onSubmit={handleSubmit}
//           isEditMode={isEditMode}
//           initialData={currentRole}
//           permissions={permissions}
//         />
//       )}

//       {/* ===== DELETE CONFIRMATION ===== */}
//       {showConfirm && (
//         <CustomDeleteModal
//           isOpen={showConfirm}
//           onClose={() => setShowConfirm(false)}
//           onConfirm={confirmDelete}
//           title="Delete Role?"
//           message="Are you sure you want to delete this role?"
//         />
//       )}
//     </div>
//   );
// }

// export default RolesManagement;
