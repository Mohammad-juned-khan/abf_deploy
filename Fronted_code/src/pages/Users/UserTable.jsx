import { lazy, Suspense } from "react";

import ActionsMenu from "../../common/Table/ActionsMenu";
import { usePermission } from "../../rbac/usePermission";

import useResponsiveMaxHeight from "../../common/custom/useResponsiveMaxHeight";

const CommonTable = lazy(() => import("../../common/Table/CommonTable"));
function UserTable({
  users,
  invitations,
  onEdit,
  onDelete,
  globalFilter,
  setGlobalFilter,
}) {
  // ---- RBAC Checks ----
  const canEditUser = usePermission("update_user");
  const canDeleteUser = usePermission("delete_user");

  const canReadUser = usePermission("read_user");

  const showActionsColumn = canEditUser || canDeleteUser;

  const columns = [
    {
      field: "sno",
      headerName: "S.No",
      minWidth: 60,
      flexGrow: 0.3,
    },
    {
      field: "name",
      headerName: "Name",
      minWidth: 150,
      flexGrow: 0.8,
    },
    {
      field: "email",
      headerName: "Email",
      minWidth: 220,
      flexGrow: 1.2, // sabse zyada jagah email ko milti hai
    },
    {
      field: "role",
      headerName: "Role",
      minWidth: 120,
      flexGrow: 0.5,
    },
    {
      field: "designation",
      headerName: "Designation",
      minWidth: 160,
      flexGrow: 0.6,
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 110,
      flexGrow: 0.4,
    },
    {
      field: "createdAt",
      headerName: "Created At",
      minWidth: 140,
      flexGrow: 0.5,
    },
    {
      field: "updatedAt",
      headerName: "Updated At",
      minWidth: 140,
      flexGrow: 0.5,
    },
    //  SHOW ACTIONS ONLY IF PERMISSION EXISTS
    ...(showActionsColumn
      ? [
          {
            field: "actions",
            headerName: "Actions",
            minWidth: 160,
            flexGrow: 0.4,
            sortable: false,
            renderCell: (params) => (
              <ActionsMenu
                row={params.row}
                onEdit={onEdit}
                onDelete={onDelete}
                onCancelInvitation={onDelete} // 👈 reuse delete handler or create separate
              />
            ),
          },
        ]
      : []),
    // {
    //   field: 'actions',
    //   headerName: 'Actions',
    //   minWidth: 160,
    //   flexGrow: 0.4,
    //   sortable: false,
    //   renderCell: (params) => (
    //     <ActionsMenu row={params.row} onEdit={onEdit} onDelete={onDelete} />
    //   ),
    // },
  ];

  const userList = Array.isArray(users) ? users : [];

  const activeUsers = Array.isArray(users)
    ? users.filter((u) => u.is_active) //  only include active users
    : [];

  const invitationList = Array.isArray(invitations?.invitations)
    ? invitations.invitations
    : [];

  //  console.log('user tabel me invitationLisy', invitationList);

  //console.log('user tabel me userList', userList);
  //   // Merge both lists into rows
  const rows = [
    ...activeUsers.map((u, index) => ({
      id: u.user_id || `user-${index + 1}`,
      sno: index + 1,
      name:
        u.user_name ||
        `${u.first_name || ""} ${u.last_name || ""}`.trim() ||
        "—", // Use user_name if available
      email: u.email_id || "—",
      role: u.role_name || "—",
      designation: u.designation_name || "—",
      status: u.is_active ? "Active" : "Inactive",

      createdAt: u.created_at
        ? new Date(u.created_at).toLocaleDateString("en-GB")
        : "—",
      updatedAt: u.updated_at
        ? new Date(u.updated_at).toLocaleDateString("en-GB")
        : "—",
      type: "user",
    })),
    ...invitationList.map((inv, index) => ({
      // id: inv.id || `inv-${index + 1}`,
      id: inv.id || inv.invitation_id || `inv-${index + 1}`,

      sno: userList.length + index + 1,
      name: `${inv.first_name || ""} ${inv.last_name || ""}`.trim() || "—",
      email: inv.email || "—",
      role: inv.role_name || "—",
      designation: inv.designation_name || "—",
      status: inv.status || "Pending",
      createdAt: inv.created_at
        ? new Date(inv.created_at).toLocaleDateString("en-GB")
        : "—",
      updatedAt: inv.accepted_at
        ? new Date(inv.accepted_at).toLocaleDateString("en-GB")
        : "—",
      type: "invitation",
    })),
  ];

  const maxHeight = useResponsiveMaxHeight();
  return (
    <>
      <Suspense fallback={<div>Loading table...</div>}>
        <CommonTable
          columns={columns}
          rows={rows}
          // maxHeight="50vh"
          //maxHeight="58vh"
          maxHeight={maxHeight}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
        />
      </Suspense>
    </>
  );
}

export default UserTable;
