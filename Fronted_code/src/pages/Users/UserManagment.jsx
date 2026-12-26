import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchDesignations } from "../../features/designations/designationSlice";
import {
  cancelInvitation,
  fetchPendingInvitations,
} from "../../features/invitations/invitationSlice";
import { fetchRoles } from "../../features/roles/rolesSlice";
import {
  fetchUsers,
  userActionDeletebtn,
  userActionUpdatebtn,
} from "../../features/users/usersSlice";

import { AddUserIcon } from "../../assets/icons/UserIcons";
import CustomButton from "../../common/custom/CustomButton";
import CustomInput from "../../common/custom/CustomInput";
import Spinner from "../../components/Spinner";
import InviteUser from "./InviteUser";
import UserTable from "./UserTable";

import PageHeader from "../../components/PageHeader";
import ShiftInfo from "../../components/ShiftInfo";
import {
  getActiveUsers,
  getPendingInvitations,
  getTotalUsers,
} from "../../features/Kpi/kpiSlice";
// KPI
import CustomDeleteModal from "../../common/custom/CustomDeleteModal";
import {
  fetchAllPermissions,
  fetchUserPermissions,
} from "../../features/permissions/permissionsSlice"; //  ADDED

// permission Hook
import { usePermission } from "../../rbac/usePermission";

//
import { fetchMyPermissions } from "../../features/permissions/permissionsSlice";

import toastService from "../../components/toastService";

// userStates
import UserStats from "./UserStats";
// TabelSearch

import TableSearch from "../../common/Table/TableSearch";

import ExportButton from "../../common/custom/ExportButton";

import { editUserSchema } from "../../validationSchemas/userSchema";

function UserManagement({ isSidebarOpen }) {
  //RBAC
  const canInviteUser = usePermission("invite_user");

  const dispatch = useDispatch();

  // Redux state
  const { loading: usersLoading, users } = useSelector((state) => state.users);

  const { list: invitations, loading: invitationsLoading } = useSelector(
    (state) => state.invitations,
  );
  const { roles, loading: rolesLoading } = useSelector((state) => state.roles);
  const { designations, loading: designationsLoading } = useSelector(
    (state) => state.designations,
  );
  const { user } = useSelector((state) => state.auth);

  const { totalUsers, activeUsers, pendingInvitations } = useSelector(
    (state) => state.kpi,
  );
  const userPermissions = useSelector(
    (s) => s.permissions.user, //  comes from fetchUserPermissions
  );

  // permission
  const allPermissions = useSelector(
    (s) => s.permissions?.all || [], //  ADDED
  );

  // Local states
  const [getUser, setUser] = useState(null);
  const [deleteSuccess, setDeleteSuccess] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [showInvite, setShowInvite] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [updatedFirstName, setUpdatedFirstName] = useState("");
  const [updatedLastName, setUpdatedLastName] = useState("");
  const [updatedRoleId, setUpdatedRoleId] = useState("");
  const [updatedDesignationId, setUpdatedDesignationId] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null); // holds row data

  // add serach

  const [globalFilter, setGlobalFilter] = useState("");

  //  ADDED – permission states
  const [updatedAllowPermissions, setUpdatedAllowPermissions] = useState([]);

  // erro state for yup
  const [editErrors, setEditErrors] = useState({});

  useEffect(() => {
    if (user) setUser(user);
  }, [user]);

  useEffect(() => {
    dispatch(fetchUsers());
    dispatch(fetchPendingInvitations());
    dispatch(fetchRoles());
    dispatch(fetchDesignations());

    //kpi
    dispatch(getTotalUsers());
    dispatch(getActiveUsers());
    dispatch(getPendingInvitations());
    dispatch(fetchAllPermissions()); //  ADDED
  }, [dispatch]);

  useEffect(() => {
    if (deleteSuccess || deleteError) {
      const timer = setTimeout(() => {
        setDeleteSuccess(null);
        setDeleteError(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [deleteSuccess, deleteError]);

  // Add THIS useEffect anywhere in UserManagement:

  useEffect(() => {
    if (userPermissions && Array.isArray(userPermissions)) {
      setUpdatedAllowPermissions(userPermissions);
      //setUpdatedDenyPermissions([]); // adjust if backend sends deny list
    }
  }, [userPermissions]);

  const handleDelete = (row) => {
    setItemToDelete(row);
    setShowDeleteModal(true);
  };
  const confirmDelete = () => {
    if (!itemToDelete) return;

    if (itemToDelete.type === "user") {
      dispatch(userActionDeletebtn(itemToDelete.id))
        .unwrap()
        .then(() => {
          toastService.success("User deleted successfully");
          setShowDeleteModal(false);
          dispatch(fetchUsers());
        })
        .catch(console.error);
    }

    if (itemToDelete.type === "invitation") {
      dispatch(cancelInvitation(itemToDelete.id))
        .unwrap()
        .then(() => {
          toastService.success("Invitation cancelled successfully");
          setShowDeleteModal(false);
          dispatch(fetchPendingInvitations());
        })
        .catch(console.error);
    }
  };

  const handleEdit = (row) => {
    if (
      !rolesLoading &&
      !designationsLoading &&
      roles.length &&
      designations.length
    ) {
      setSelectedUser(row);

      const [firstName, lastName] = (row.name || "").split(" ");
      setUpdatedFirstName(firstName || "");
      setUpdatedLastName(lastName || "");

      setUpdatedRoleId(
        roles.find((r) => r.role_name === row.role)?.role_id || "",
      );

      setUpdatedDesignationId(
        designations.find((d) => d.designation_name === row.designation)
          ?.designation_id || "",
      );

      //  THIS IS THE KEY LINE
      dispatch(fetchUserPermissions(row.id));

      setEditModalOpen(true);

      //console.log("EDIT ROW DATA:", row);
    }
  };

  const toggleEditPermission = (perm, checked) => {
    if (checked) {
      setUpdatedAllowPermissions((prev) =>
        prev.includes(perm) ? prev : [...prev, perm],
      );
    } else {
      setUpdatedAllowPermissions((prev) => prev.filter((p) => p !== perm));
    }
  };

  // ✅ Field-level validation for Edit Modal
  const validateEditField = async (field, value) => {
    try {
      await editUserSchema.validateAt(field, {
        firstName: field === "firstName" ? value : updatedFirstName,
        lastName: field === "lastName" ? value : updatedLastName,
        role_id: field === "role_id" ? value : updatedRoleId,
        designation_id:
          field === "designation_id" ? value : updatedDesignationId,
      });

      setEditErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    } catch (err) {
      setEditErrors((prev) => ({
        ...prev,
        [field]: err.message,
      }));
    }
  };

  /// this is perfect
  // const handleEditSubmit = () => {
  //   // console.log("FINAL ALLOW PERMISSIONS (FRONTEND):", updatedAllowPermissions);

  //   const denyPermissions = allPermissions.filter(
  //     (perm) => !updatedAllowPermissions.includes(perm),
  //   );
  //   if (!selectedUser) return;
  //   const data = {
  //     first_name: updatedFirstName,
  //     last_name: updatedLastName,
  //     role_id: updatedRoleId,
  //     designation_id: updatedDesignationId,
  //   };

  //   dispatch(
  //     userActionUpdatebtn({
  //       user_id: selectedUser.id,
  //       userupdatedData: {
  //         first_name: updatedFirstName,
  //         last_name: updatedLastName,
  //         role_id: updatedRoleId,
  //         designation_id: updatedDesignationId,
  //       },
  //       allow_permissions: updatedAllowPermissions,
  //       // deny_permissions: updatedDenyPermissions,
  //       deny_permissions: denyPermissions, // ✅ derived
  //     }),
  //   )
  //     .unwrap()
  //     .then(() => {
  //       toastService.success("User permissions update successfully");
  //       //  CLOSE EDIT MODAL
  //       setEditModalOpen(false);
  //       // console.log("UPDATED USER:", selectedUser.id);
  //       // console.log("LOGGED USER:", user?.user_id);

  //       if (user?.user_id === selectedUser.id) {
  //         // console.log("REFETCHING MY PERMISSIONS");
  //         dispatch(fetchMyPermissions());
  //       }
  //     })

  //     .catch(console.error);
  // };

  const handleEditSubmit = async () => {
    if (!selectedUser) return;

    const formData = {
      firstName: updatedFirstName,
      lastName: updatedLastName,
      role_id: updatedRoleId,
      designation_id: updatedDesignationId,
    };

    // ✅ Full validation
    try {
      await editUserSchema.validate(formData, { abortEarly: false });
      setEditErrors({});
    } catch (validationError) {
      const formattedErrors = {};

      validationError.inner.forEach((err) => {
        if (!formattedErrors[err.path]) {
          formattedErrors[err.path] = err.message;
        }
      });

      setEditErrors(formattedErrors);

      if (validationError.inner.length > 0) {
        toastService.error(validationError.inner[0].message);
      }

      return;
    }

    const denyPermissions = allPermissions.filter(
      (perm) => !updatedAllowPermissions.includes(perm),
    );

    dispatch(
      userActionUpdatebtn({
        user_id: selectedUser.id,
        userupdatedData: {
          first_name: updatedFirstName.trim(),
          last_name: updatedLastName.trim(),
          role_id: updatedRoleId,
          designation_id: updatedDesignationId,
        },
        allow_permissions: updatedAllowPermissions,
        deny_permissions: denyPermissions,
      }),
    )
      .unwrap()
      .then(() => {
        toastService.success("User updated successfully");
        setEditModalOpen(false);

        // ✅ Fetch update user
        dispatch(fetchUsers());

        if (user?.user_id === selectedUser.id) {
          dispatch(fetchMyPermissions());
        }
      })
      .catch(() => {
        toastService.error("Failed to update user");
      });
  };

  const isLoading =
    usersLoading || invitationsLoading || rolesLoading || designationsLoading;

  const sidebarWidthOpen = "5rem";
  const sidebarWidthClosed = "1rem";

  const exportColumns = [
    { field: "sno", headerName: "S.No" },
    { field: "name", headerName: "Name" },
    { field: "email", headerName: "Email" },
    { field: "role", headerName: "Role" },
    { field: "designation", headerName: "Designation" },
    { field: "status", headerName: "Status" },
    { field: "createdAt", headerName: "Created At" },
    { field: "updatedAt", headerName: "Updated At" },
  ];

  const invitationList = Array.isArray(invitations)
    ? invitations
    : invitations?.data || invitations?.invitations || [];

  const exportRows = [
    // USERS
    ...(users || []).map((user, index) => ({
      sno: index + 1,

      name:
        user.name || `${user.first_name || ""} ${user.last_name || ""}`.trim(),

      email: user.email_id || "",

      role: user.role_name || "",

      designation: user.designation_name || "",

      status: user.is_active ? "Active" : "Inactive",

      createdAt: user.created_at
        ? new Date(user.created_at).toLocaleDateString()
        : "",

      updatedAt: user.updated_at
        ? new Date(user.updated_at).toLocaleDateString()
        : "",
    })),

    // PENDING INVITATIONS
    ...invitationList.map((invite, index) => ({
      sno: (users?.length || 0) + index + 1,

      name: invite.name || "-",

      email: invite.email || invite.email_id || "",

      role: invite.role_name || "-",

      designation: invite.designation_name || "-",

      status: "Pending",

      createdAt: invite.created_at
        ? new Date(invite.created_at).toLocaleDateString()
        : "",

      updatedAt: "",
    })),
  ];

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
      <PageHeader mainTitle="User Management" subTitle="Users" />

      {/* ===== SHIFT INFO ===== */}
      <ShiftInfo />

      {/* ===== STATS ===== */}
      <UserStats
        totalUsers={totalUsers}
        activeUsers={activeUsers}
        pendingInvitations={pendingInvitations}
      />

      {/* ===== ACTIONS ===== */}

      <div className="flex flex-wrap items-center justify-between gap-3 mt-2 mb-2">
        <div className="flex item-center ">
          <TableSearch
            value={globalFilter}
            onChange={setGlobalFilter}
            placeholder="Search..."
          />
        </div>

        <div className="flex items-center gap-3">
          {canInviteUser && (
            <button
              onClick={() => setShowInvite(true)}
              className="
              bg-[#27A5CC] text-white
              w-[8.125rem] h-[2.5rem]
              flex items-center justify-center gap-2
              rounded-lg px-3 py-2
              font-medium shadow-sm hover:shadow-md
              transition-all
            "
            >
              <AddUserIcon className="w-5 h-5" /> Add user
            </button>
          )}

          {showInvite && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
              <InviteUser onClose={() => setShowInvite(false)} />
            </div>
          )}

          <ExportButton
            rows={exportRows}
            columns={exportColumns}
            fileName="users"
          />
        </div>

        {/* Buttons unchanged */}
      </div>
      {/* </div> */}

      {/* ===== FILTER + TABLE ===== */}
      <div className="w-full mt-1 ">
        {isLoading ? (
          <Spinner />
        ) : (
          <>
            {deleteSuccess && (
              <div className="mb-2 text-green-600 bg-green-50 border border-green-200 rounded-md px-4 py-2">
                {deleteSuccess}
              </div>
            )}

            {deleteError && (
              <div className="mb-2 text-red-600 bg-red-50 border border-red-200 rounded-md px-4 py-2">
                {deleteError}
              </div>
            )}

            <UserTable
              users={users || []}
              invitations={invitations || []}
              onEdit={handleEdit}
              onDelete={handleDelete}
              // ✅ PASS SEARCH STATE
              globalFilter={globalFilter}
              setGlobalFilter={setGlobalFilter}
            />
          </>
        )}
      </div>

      {/* ===== EDIT MODAL ===== */}
      {editModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm z-50">
          <div className="rounded-xl shadow-2xl bg-white w-[90%] sm:w-[33rem]  ">
            <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 border-b border-[#D3EAF4] ">
              <h2 className="text-xl font-semibold text-gray-800">
                Edit User: {selectedUser?.name}
              </h2>
              <button
                onClick={() => setEditModalOpen(false)}
                className="text-gray-600 text-xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[90vh] overflow-y-auto">
              <CustomInput
                label="First Name"
                type="text"
                value={updatedFirstName}
                // onChange={(e) => setUpdatedFirstName(e.target.value)}
                onChange={(e) => {
                  const value = e.target.value;
                  setUpdatedFirstName(value);
                  validateEditField("firstName", value);
                }}
                error={editErrors.firstName}
              />

              <CustomInput
                label="Last Name"
                type="text"
                value={updatedLastName}
                // onChange={(e) => setUpdatedLastName(e.target.value)}
                onChange={(e) => {
                  const value = e.target.value;
                  setUpdatedLastName(value);
                  validateEditField("lastName", value);
                }}
                error={editErrors.lastName}
              />

              <div>
                <label className="block text-sm mb-1 font-medium text-gray-700">
                  Role Name
                </label>
                <select
                  value={updatedRoleId}
                  // onChange={(e) => setUpdatedRoleId(e.target.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    setUpdatedRoleId(value);
                    validateEditField("role_id", value);
                  }}
                  disabled={rolesLoading}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-[#2DAFE6]"
                >
                  <option value="">Select Role</option>
                  {roles.map((r) => (
                    <option key={r.role_id} value={r.role_id}>
                      {r.role_name}
                    </option>
                  ))}
                </select>
                {editErrors.role_id && (
                  <p className="text-red-500 text-sm mt-1">
                    {editErrors.role_id}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm mb-1 font-medium text-gray-700">
                  Designation Name
                </label>
                <select
                  value={updatedDesignationId}
                  // onChange={(e) => setUpdatedDesignationId(e.target.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    setUpdatedDesignationId(value);
                    validateEditField("designation_id", value);
                  }}
                  disabled={designationsLoading}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-[#2DAFE6]"
                >
                  <option value="">Select Designation</option>
                  {designations.map((des) => (
                    <option key={des.designation_id} value={des.designation_id}>
                      {des.designation_name}
                    </option>
                  ))}
                </select>
                {editErrors.designation_id && (
                  <p className="text-red-500 text-sm mt-1">
                    {editErrors.designation_id}
                  </p>
                )}
              </div>

              {/* ===== PERMISSIONS (SAME AS INVITE USER) ===== */}
              <div>
                <label className="block mb-2 text-gray-700 font-medium">
                  User-Specific Permissions
                </label>

                <div className="rounded-lg bg-white border border-gray-300 p-2">
                  <div className="max-h-40 overflow-y-auto custom-scrollbar pr-2">
                    {allPermissions.map((perm) => {
                      const isAllowed = updatedAllowPermissions.includes(perm);
                      //const isDenied = updatedDenyPermissions.includes(perm);

                      return (
                        <label key={perm} className="flex items-center mb-1.5">
                          <input
                            type="checkbox"
                            checked={isAllowed}
                            onChange={(e) =>
                              toggleEditPermission(perm, e.target.checked)
                            }
                            className="mr-2 cursor-pointer"
                          />

                          <span className="text-gray-800">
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

              <div className="flex justify-end gap-3 p-4 cursor-pointer">
                <CustomButton
                  onClick={() => setEditModalOpen(false)}
                  className="w-[100px] bg-gray-300 h-[40px] text-black"
                >
                  Cancel
                </CustomButton>

                {/* <CustomButton
                  onClick={handleEditSubmit}
                  disabled={
                    rolesLoading ||
                    designationsLoading ||
                    !updatedRoleId ||
                    !updatedDesignationId ||
                    !updatedFirstName ||
                    !updatedLastName
                  }
                  className="w-[100px] bg-[#2DAFE6]"
                >
                  Save
                </CustomButton> */}

                <CustomButton
                  onClick={handleEditSubmit}
                  disabled={rolesLoading || designationsLoading}
                  className="w-[100px] bg-[#2DAFE6]"
                >
                  Save
                </CustomButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <CustomDeleteModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={confirmDelete}
          title={
            itemToDelete?.type === "invitation"
              ? "Cancel Invitation?"
              : "Delete User?"
          }
          message={
            itemToDelete?.type === "invitation"
              ? "Are you sure you want to delete this invitation?"
              : "Are you sure you want to delete this user?"
          }
        />
      )}
    </div>
  );
}

export default UserManagement;

//feb-16
// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";

// import { fetchDesignations } from "../../features/designations/designationSlice";
// import {
//   cancelInvitation,
//   fetchPendingInvitations,
// } from "../../features/invitations/invitationSlice";
// import { fetchRoles } from "../../features/roles/rolesSlice";
// import {
//   fetchUsers,
//   userActionDeletebtn,
//   userActionUpdatebtn,
// } from "../../features/users/usersSlice";

// import { AddUserIcon } from "../../assets/icons/UserIcons";
// import CustomButton from "../../common/custom/CustomButton";
// import CustomInput from "../../common/custom/CustomInput";
// import Spinner from "../../components/Spinner";
// import InviteUser from "./InviteUser";
// import UserTable from "./UserTable";

// import PageHeader from "../../components/PageHeader";
// import ShiftInfo from "../../components/ShiftInfo";
// import {
//   getActiveUsers,
//   getPendingInvitations,
//   getTotalUsers,
// } from "../../features/Kpi/kpiSlice";
// // KPI
// import CustomDeleteModal from "../../common/custom/CustomDeleteModal";
// import {
//   fetchAllPermissions,
//   fetchUserPermissions,
// } from "../../features/permissions/permissionsSlice"; //  ADDED

// // permission Hook
// import { usePermission } from "../../rbac/usePermission";

// //
// import { fetchMyPermissions } from "../../features/permissions/permissionsSlice";

// import toastService from "../../components/toastService";

// // userStates
// import UserStats from "./UserStats";
// // TabelSearch

// import TableSearch from "../../common/Table/TableSearch";

// import ExportButton from "../../common/custom/ExportButton";

// function UserManagement({ isSidebarOpen }) {

//   //RBAC
//   const canInviteUser = usePermission("invite_user");

//   const dispatch = useDispatch();

//   // Redux state
//   const { loading: usersLoading, users } = useSelector((state) => state.users);

//   const { list: invitations, loading: invitationsLoading } = useSelector(
//     (state) => state.invitations,
//   );
//   const { roles, loading: rolesLoading } = useSelector((state) => state.roles);
//   const { designations, loading: designationsLoading } = useSelector(
//     (state) => state.designations,
//   );
//   const { user } = useSelector((state) => state.auth);

//   const { totalUsers, activeUsers, pendingInvitations } = useSelector(
//     (state) => state.kpi,
//   );
//   const userPermissions = useSelector(
//     (s) => s.permissions.user, //  comes from fetchUserPermissions
//   );

//   // permission
//   const allPermissions = useSelector(
//     (s) => s.permissions?.all || [], //  ADDED
//   );

//   // Local states
//   const [getUser, setUser] = useState(null);
//   const [deleteSuccess, setDeleteSuccess] = useState(null);
//   const [deleteError, setDeleteError] = useState(null);
//   const [showInvite, setShowInvite] = useState(false);
//   const [editModalOpen, setEditModalOpen] = useState(false);
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [updatedFirstName, setUpdatedFirstName] = useState("");
//   const [updatedLastName, setUpdatedLastName] = useState("");
//   const [updatedRoleId, setUpdatedRoleId] = useState("");
//   const [updatedDesignationId, setUpdatedDesignationId] = useState("");

//   const [showDeleteModal, setShowDeleteModal] = useState(false);
//   const [itemToDelete, setItemToDelete] = useState(null); // holds row data

//   // add serach

//   const [globalFilter, setGlobalFilter] = useState("");

//   //  ADDED – permission states
//   const [updatedAllowPermissions, setUpdatedAllowPermissions] = useState([]);

//   useEffect(() => {
//     if (user) setUser(user);
//   }, [user]);

//   useEffect(() => {
//     dispatch(fetchUsers());
//     dispatch(fetchPendingInvitations());
//     dispatch(fetchRoles());
//     dispatch(fetchDesignations());

//     //kpi
//     dispatch(getTotalUsers());
//     dispatch(getActiveUsers());
//     dispatch(getPendingInvitations());
//     dispatch(fetchAllPermissions()); //  ADDED
//   }, [dispatch]);

//   useEffect(() => {
//     if (deleteSuccess || deleteError) {
//       const timer = setTimeout(() => {
//         setDeleteSuccess(null);
//         setDeleteError(null);
//       }, 3000);
//       return () => clearTimeout(timer);
//     }
//   }, [deleteSuccess, deleteError]);

//   // Add THIS useEffect anywhere in UserManagement:

//   useEffect(() => {
//     if (userPermissions && Array.isArray(userPermissions)) {
//       setUpdatedAllowPermissions(userPermissions);
//       //setUpdatedDenyPermissions([]); // adjust if backend sends deny list
//     }
//   }, [userPermissions]);

//   const handleDelete = (row) => {
//     setItemToDelete(row);
//     setShowDeleteModal(true);
//   };
//   const confirmDelete = () => {
//     if (!itemToDelete) return;

//     if (itemToDelete.type === "user") {
//       dispatch(userActionDeletebtn(itemToDelete.id))
//         .unwrap()
//         .then(() => {
//           toastService.success("User deleted successfully");
//           setShowDeleteModal(false);
//           dispatch(fetchUsers());
//         })
//         .catch(console.error);
//     }

//     if (itemToDelete.type === "invitation") {
//       dispatch(cancelInvitation(itemToDelete.id))
//         .unwrap()
//         .then(() => {
//           toastService.success("Invitation cancelled successfully");
//           setShowDeleteModal(false);
//           dispatch(fetchPendingInvitations());
//         })
//         .catch(console.error);
//     }
//   };

//   const handleEdit = (row) => {
//     if (
//       !rolesLoading &&
//       !designationsLoading &&
//       roles.length &&
//       designations.length
//     ) {
//       setSelectedUser(row);

//       const [firstName, lastName] = (row.name || "").split(" ");
//       setUpdatedFirstName(firstName || "");
//       setUpdatedLastName(lastName || "");

//       setUpdatedRoleId(
//         roles.find((r) => r.role_name === row.role)?.role_id || "",
//       );

//       setUpdatedDesignationId(
//         designations.find((d) => d.designation_name === row.designation)
//           ?.designation_id || "",
//       );

//       //  THIS IS THE KEY LINE
//       dispatch(fetchUserPermissions(row.id));

//       setEditModalOpen(true);

//       //console.log("EDIT ROW DATA:", row);
//     }
//   };

//   const toggleEditPermission = (perm, checked) => {
//     if (checked) {
//       setUpdatedAllowPermissions((prev) =>
//         prev.includes(perm) ? prev : [...prev, perm],
//       );
//     } else {
//       setUpdatedAllowPermissions((prev) => prev.filter((p) => p !== perm));
//     }
//   };

//   /// this is perfect
//   const handleEditSubmit = () => {
//     // console.log("FINAL ALLOW PERMISSIONS (FRONTEND):", updatedAllowPermissions);

//     const denyPermissions = allPermissions.filter(
//       (perm) => !updatedAllowPermissions.includes(perm),
//     );
//     if (!selectedUser) return;
//     const data = {
//       first_name: updatedFirstName,
//       last_name: updatedLastName,
//       role_id: updatedRoleId,
//       designation_id: updatedDesignationId,
//     };

//     dispatch(
//       userActionUpdatebtn({
//         user_id: selectedUser.id,
//         userupdatedData: {
//           first_name: updatedFirstName,
//           last_name: updatedLastName,
//           role_id: updatedRoleId,
//           designation_id: updatedDesignationId,
//         },
//         allow_permissions: updatedAllowPermissions,
//         // deny_permissions: updatedDenyPermissions,
//         deny_permissions: denyPermissions, // ✅ derived
//       }),
//     )
//       .unwrap()
//       .then(() => {
//         toastService.success("User permissions update successfully");
//         //  CLOSE EDIT MODAL
//         setEditModalOpen(false);
//         // console.log("UPDATED USER:", selectedUser.id);
//         // console.log("LOGGED USER:", user?.user_id);

//         if (user?.user_id === selectedUser.id) {
//           // console.log("REFETCHING MY PERMISSIONS");
//           dispatch(fetchMyPermissions());
//         }
//       })

//       .catch(console.error);
//   };

//   const isLoading =
//     usersLoading || invitationsLoading || rolesLoading || designationsLoading;

//   const sidebarWidthOpen = "5rem";
//   const sidebarWidthClosed = "1rem";

//   const exportColumns = [
//     { field: "sno", headerName: "S.No" },
//     { field: "name", headerName: "Name" },
//     { field: "email", headerName: "Email" },
//     { field: "role", headerName: "Role" },
//     { field: "designation", headerName: "Designation" },
//     { field: "status", headerName: "Status" },
//     { field: "createdAt", headerName: "Created At" },
//     { field: "updatedAt", headerName: "Updated At" },
//   ];

//   const invitationList = Array.isArray(invitations)
//     ? invitations
//     : invitations?.data || invitations?.invitations || [];

//   const exportRows = [
//     // USERS
//     ...(users || []).map((user, index) => ({
//       sno: index + 1,

//       name:
//         user.name || `${user.first_name || ""} ${user.last_name || ""}`.trim(),

//       email: user.email_id || "",

//       role: user.role_name || "",

//       designation: user.designation_name || "",

//       status: user.is_active ? "Active" : "Inactive",

//       createdAt: user.created_at
//         ? new Date(user.created_at).toLocaleDateString()
//         : "",

//       updatedAt: user.updated_at
//         ? new Date(user.updated_at).toLocaleDateString()
//         : "",
//     })),

//     // PENDING INVITATIONS
//     ...invitationList.map((invite, index) => ({
//       sno: (users?.length || 0) + index + 1,

//       name: invite.name || "-",

//       email: invite.email || invite.email_id || "",

//       role: invite.role_name || "-",

//       designation: invite.designation_name || "-",

//       status: "Pending",

//       createdAt: invite.created_at
//         ? new Date(invite.created_at).toLocaleDateString()
//         : "",

//       updatedAt: "",
//     })),
//   ];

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
//         height: "100vh",
//         marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
//       }}
//     >
//       {/* ===== PAGE HEADER ===== */}
//       <PageHeader mainTitle="User Management" subTitle="Users" />

//       {/* ===== SHIFT INFO ===== */}
//       <ShiftInfo />

//       {/* ===== STATS ===== */}
//       <UserStats
//         totalUsers={totalUsers}
//         activeUsers={activeUsers}
//         pendingInvitations={pendingInvitations}
//       />

//       {/* ===== ACTIONS ===== */}

//       <div className="flex flex-wrap items-center justify-between gap-3 mt-2 mb-2">
//         <div className="flex item-center ">
//           <TableSearch
//             value={globalFilter}
//             onChange={setGlobalFilter}
//             placeholder="Search..."
//           />
//         </div>

//         <div className="flex items-center gap-3">
//           {canInviteUser && (
//             <button
//               onClick={() => setShowInvite(true)}
//               className="
//               bg-[#27A5CC] text-white
//               w-[8.125rem] h-[2.5rem]
//               flex items-center justify-center gap-2
//               rounded-lg px-3 py-2
//               font-medium shadow-sm hover:shadow-md
//               transition-all
//             "
//             >
//               <AddUserIcon className="w-5 h-5" /> Add user
//             </button>
//           )}

//           {showInvite && (
//             <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
//               <InviteUser onClose={() => setShowInvite(false)} />
//             </div>
//           )}

//           <ExportButton
//             rows={exportRows}
//             columns={exportColumns}
//             fileName="users"
//           />
//         </div>

//         {/* Buttons unchanged */}
//       </div>
//       {/* </div> */}

//       {/* ===== FILTER + TABLE ===== */}
//       <div className="w-full mt-1 ">
//         {isLoading ? (
//           <Spinner />
//         ) : (
//           <>
//             {deleteSuccess && (
//               <div className="mb-2 text-green-600 bg-green-50 border border-green-200 rounded-md px-4 py-2">
//                 {deleteSuccess}
//               </div>
//             )}

//             {deleteError && (
//               <div className="mb-2 text-red-600 bg-red-50 border border-red-200 rounded-md px-4 py-2">
//                 {deleteError}
//               </div>
//             )}

//             <UserTable
//               users={users || []}
//               invitations={invitations || []}
//               onEdit={handleEdit}
//               onDelete={handleDelete}
//               // ✅ PASS SEARCH STATE
//               globalFilter={globalFilter}
//               setGlobalFilter={setGlobalFilter}
//             />
//           </>
//         )}
//       </div>

//       {/* ===== EDIT MODAL ===== */}
//       {editModalOpen && (
//         <div className="fixed inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm z-50">
//           <div className="rounded-xl shadow-2xl bg-white w-[90%] sm:w-[33rem]  ">
//             <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 border-b border-[#D3EAF4] ">
//               <h2 className="text-xl font-semibold text-gray-800">
//                 Edit User: {selectedUser?.name}
//               </h2>
//               <button
//                 onClick={() => setEditModalOpen(false)}
//                 className="text-gray-600 text-xl font-bold cursor-pointer"
//               >
//                 ✕
//               </button>
//             </div>

//             <div className="p-6 space-y-4 max-h-[90vh] overflow-y-auto">
//               <CustomInput
//                 label="First Name"
//                 type="text"
//                 value={updatedFirstName}
//                 onChange={(e) => setUpdatedFirstName(e.target.value)}
//               />

//               <CustomInput
//                 label="Last Name"
//                 type="text"
//                 value={updatedLastName}
//                 onChange={(e) => setUpdatedLastName(e.target.value)}
//               />

//               <div>
//                 <label className="block text-sm mb-1 font-medium text-gray-700">
//                   Role Name
//                 </label>
//                 <select
//                   value={updatedRoleId}
//                   onChange={(e) => setUpdatedRoleId(e.target.value)}
//                   disabled={rolesLoading}
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-[#2DAFE6]"
//                 >
//                   <option value="">Select Role</option>
//                   {roles.map((r) => (
//                     <option key={r.role_id} value={r.role_id}>
//                       {r.role_name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-sm mb-1 font-medium text-gray-700">
//                   Designation Name
//                 </label>
//                 <select
//                   value={updatedDesignationId}
//                   onChange={(e) => setUpdatedDesignationId(e.target.value)}
//                   disabled={designationsLoading}
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-[#2DAFE6]"
//                 >
//                   <option value="">Select Designation</option>
//                   {designations.map((des) => (
//                     <option key={des.designation_id} value={des.designation_id}>
//                       {des.designation_name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* ===== PERMISSIONS (SAME AS INVITE USER) ===== */}
//               <div>
//                 <label className="block mb-2 text-gray-700 font-medium">
//                   User-Specific Permissions
//                 </label>

//                 <div className="rounded-lg bg-white border border-gray-300 p-2">
//                   <div className="max-h-40 overflow-y-auto custom-scrollbar pr-2">
//                     {allPermissions.map((perm) => {
//                       const isAllowed = updatedAllowPermissions.includes(perm);
//                       //const isDenied = updatedDenyPermissions.includes(perm);

//                       return (
//                         <label key={perm} className="flex items-center mb-1.5">
//                           <input
//                             type="checkbox"
//                             checked={isAllowed}
//                             onChange={(e) =>
//                               toggleEditPermission(perm, e.target.checked)
//                             }
//                             className="mr-2 cursor-pointer"
//                           />

//                           <span className="text-gray-800">
//                             {perm
//                               .replace(/_/g, " ")
//                               .replace(/\b\w/g, (c) => c.toUpperCase())}
//                           </span>
//                         </label>
//                       );
//                     })}
//                   </div>
//                 </div>
//               </div>

//               <div className="flex justify-end gap-3 p-4 cursor-pointer">
//                 <CustomButton
//                   onClick={() => setEditModalOpen(false)}
//                   className="w-[100px] bg-gray-300 h-[40px] text-black"
//                 >
//                   Cancel
//                 </CustomButton>

//                 <CustomButton
//                   onClick={handleEditSubmit}
//                   disabled={
//                     rolesLoading ||
//                     designationsLoading ||
//                     !updatedRoleId ||
//                     !updatedDesignationId ||
//                     !updatedFirstName ||
//                     !updatedLastName
//                   }
//                   className="w-[100px] bg-[#2DAFE6]"
//                 >
//                   Save
//                 </CustomButton>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {showDeleteModal && (
//         <CustomDeleteModal
//           isOpen={showDeleteModal}
//           onClose={() => setShowDeleteModal(false)}
//           onConfirm={confirmDelete}
//           title={
//             itemToDelete?.type === "invitation"
//               ? "Cancel Invitation?"
//               : "Delete User?"
//           }
//           message={
//             itemToDelete?.type === "invitation"
//               ? "Are you sure you want to delete this invitation?"
//               : "Are you sure you want to delete this user?"
//           }
//         />
//       )}
//     </div>
//   );
// }

// export default UserManagement;
