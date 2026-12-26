import { lazy, Suspense } from "react";

const CommonTable = lazy(() => import("../../common/Table/CommonTable"));

export default function RolesTable({
  roles,
  globalFilter,
  setGlobalFilter,
  onEdit,
  onDelete,
}) {
  const columns = [
    { field: "sno", headerName: "S.No", minWidth: 70, flexGrow: 0.3 },
    {
      field: "role_name",
      headerName: "Role Name",
      minWidth: 180,
      flexGrow: 0.8,
    },
    {
      field: "role_description",
      headerName: "Description",
      minWidth: 250,
      flexGrow: 1.2, // longest column gets more space
    },
    // {
    //   field: 'actions',
    //   headerName: 'Actions',
    //   minWidth: 150,
    //   flexGrow: 0.4,
    //   sortable: false,
    //   renderCell: (params) => (
    //     <ActionsMenu
    //       row={params.row}
    //       onEdit={onEdit}
    //       onDelete={(row) => onDelete(row.role_id)}
    //     />
    //   ),
    // },
  ];

  const rows = roles?.map((r, i) => ({
    sno: i + 1,
    id: r.role_id || i,
    ...r,
  }));

  return (
    <>
      <Suspense
        fallback={
          <div className="py-8 text-center text-gray-500">Loading table...</div>
        }
      >
        <CommonTable
          columns={columns}
          rows={rows}
          autoHeight
          disableColumnMenu
          className="min-w-[640px]"
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
        />
      </Suspense>
    </>
  );
}
