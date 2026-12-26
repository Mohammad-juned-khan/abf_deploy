import { lazy, Suspense } from "react";
import ActionsMenu from "../../common/Table/ActionsMenu";
import { usePermission } from "../../rbac/usePermission";

const CommonTable = lazy(() => import("../../common/Table/CommonTable"));

function DesignationTable({
  designations,
  onEdit,
  onDelete,
  globalFilter,
  setGlobalFilter,
}) {
  // ---- RBAC Checks ----
  const canEditDesignation = usePermission("update_designation");
  const canDeleteDesignation = usePermission("delete_designation");

  const columns = [
    { field: "sno", headerName: "S.No", minWidth: 70, flexGrow: 0.3 },
    {
      field: "designation_name",
      headerName: "Designation Name",
      minWidth: 180,
      flexGrow: 0.8,
    },
    {
      field: "designation_description",
      headerName: "Description",
      minWidth: 240,
      flexGrow: 1.2,
    },
    // {
    //   field: 'level_hierarchy',
    //   headerName: 'Level of Hierarchy',
    //   minWidth: 260,
    //   flexGrow: 1,
    // },

    // ⭐ SHOW ACTIONS ONLY IF PERMISSION EXISTS
    ...(canEditDesignation || canDeleteDesignation
      ? [
          {
            field: "actions",
            headerName: "Actions",
            minWidth: 150,
            flexGrow: 0.4,
            sortable: false,
            renderCell: (params) => (
              <ActionsMenu
                row={{ ...params.row, type: "designation" }}
                onEdit={onEdit}
                onDelete={(row) => onDelete(row.designation_id)}
              />
            ),
          },
        ]
      : []),
  ];

  const rows = designations?.map((d, i) => ({
    sno: i + 1,
    id: d.designation_id || i,
    type: "designation",
    ...d,
  }));

  return (
    <Suspense fallback={<div>Loading table...</div>}>
      <CommonTable
        columns={columns}
        rows={rows}
        autoHeight
        disableColumnMenu
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
      />
    </Suspense>
  );
}

export default DesignationTable;

// import { lazy, Suspense } from 'react';
// import ActionsMenu from '../../common/Table/ActionsMenu';
// import { usePermission } from '../../rbac/usePermission';

// const CommonTable = lazy(() => import('../../common/Table/CommonTable'));

// function DesignationTable({ designations, onEdit, onDelete }) {
//   // ---- RBAC Checks ----
//   const canEditDesignation = usePermission('update_designation');
//   const canDeleteDesignation = usePermission('delete_designation');

//   const columns = [
//     { field: 'sno', headerName: 'S.No', minWidth: 70, flexGrow: 0.3 },
//     {
//       field: 'designation_name',
//       headerName: 'Designation Name',
//       minWidth: 180,
//       flexGrow: 0.8,
//     },
//     {
//       field: 'designation_description',
//       headerName: 'Description',
//       minWidth: 240,
//       flexGrow: 1.2,
//     },
//     {
//       field: 'level_hierarchy',
//       headerName: 'Level of Hierarchy',
//       minWidth: 260,
//       flexGrow: 1,
//     },

//     // ⭐ SHOW ACTIONS ONLY IF PERMISSION EXISTS
//     ...(canEditDesignation || canDeleteDesignation
//       ? [
//           {
//             field: 'actions',
//             headerName: 'Actions',
//             minWidth: 150,
//             flexGrow: 0.4,
//             sortable: false,
//             renderCell: (params) => (
//               <ActionsMenu
//                 row={{ ...params.row, type: 'designation' }}
//                 onEdit={onEdit}
//                 onDelete={(row) => onDelete(row.designation_id)}
//               />
//             ),
//           },
//         ]
//       : []),
//   ];

//   const rows = designations?.map((d, i) => ({
//     sno: i + 1,
//     id: d.designation_id || i,
//     type: 'designation',
//     ...d,
//   }));

//   return (
//     <Suspense fallback={<div>Loading table...</div>}>
//       <CommonTable columns={columns} rows={rows} autoHeight disableColumnMenu />
//     </Suspense>
//   );
// }

// export default DesignationTable;

// import ActionsMenu from '../../common/Table/ActionsMenu';

// import { lazy, Suspense } from 'react';

// const CommonTable = lazy(() => import('../../common/Table/CommonTable'));
// function DesignationTable({ designations, onEdit, onDelete }) {
//   const columns = [
//     {
//       field: 'sno',
//       headerName: 'S.No',
//       minWidth: 70,
//       flexGrow: 0.3,
//     },
//     {
//       field: 'designation_name',
//       headerName: 'Designation Name',
//       minWidth: 180,
//       flexGrow: 0.8,
//     },
//     {
//       field: 'designation_description',
//       headerName: 'Description',
//       minWidth: 240,
//       flexGrow: 1.2, // gets more space for longer text
//     },
//     {
//       field: 'level_hierarchy',
//       headerName: 'Level of Hierarchy',
//       minWidth: 260,
//       flexGrow: 1, // balanced size
//     },
//     {
//       field: 'actions',
//       headerName: 'Actions',
//       minWidth: 150,
//       flexGrow: 0.4,
//       sortable: false,
//       renderCell: (params) => (
//         <ActionsMenu
//           row={params.row}
//           onEdit={onEdit}
//           onDelete={(row) => onDelete(row.designation_id)}
//         />
//       ),
//     },
//   ];

//   const rows = designations?.map((d, i) => ({
//     sno: i + 1,
//     id: d.designation_id || i,
//     ...d,
//   }));

//   return (
//     <>
//       <Suspense fallback={<div>Loading table...</div>}>
//         <CommonTable
//           columns={columns}
//           rows={rows}
//           className="min-w-[640px]"
//           autoHeight
//           disableColumnMenu
//         />
//       </Suspense>
//     </>
//   );
// }

// export default DesignationTable;
