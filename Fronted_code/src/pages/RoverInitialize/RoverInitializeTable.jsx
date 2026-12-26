import { useState } from "react";
import CommonTable from "../../common/Table/CommonTable";
import TableSearch from "../../common/Table/TableSearch";

import useResponsiveMaxHeight from "../../common/custom/useResponsiveMaxHeight";

/* ============================
   DATE FORMATTER
============================ */
const formatDateTime = (dateString) => {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

function RoverInitializeTable({
  data,
  loading,
  onEdit,
  onClose,
  onHold = [],
  closingId,
  globalFilter,
  setGlobalFilter,
}) {
  /* ============================
     COLUMNS
  ============================ */
  const columns = [
    { field: "sno", headerName: "S.No", minWidth: 70, flexGrow: 0.3 },
    {
      field: "operator_name",
      headerName: "Operator",
      minWidth: 140,
      flexGrow: 0.6,
    },
    {
      field: "shift_name",
      headerName: "Shift",
      minWidth: 100,
      flexGrow: 0.4,
    },
    {
      field: "section_no",
      headerName: "Section",
      minWidth: 100,
      flexGrow: 0.4,
    },
    {
      field: "created_at",
      headerName: "Start Time",
      minWidth: 180,
      flexGrow: 0.7,
      renderCell: (params) => formatDateTime(params.row.created_at),
    },
    {
      field: "closed_at",
      headerName: "Closed At",
      minWidth: 180,
      flexGrow: 0.7,
      renderCell: (params) =>
        params.row.closed_at ? (
          <span className=" ">{formatDateTime(params.row.closed_at)}</span>
        ) : (
          <span className="text-gray-400">Active</span>
        ),
    },
    {
      field: "comment",
      headerName: "Comment",
      minWidth: 240,
      flexGrow: 1,
    },
    {
      field: "actions",
      headerName: "Action",
      minWidth: 200,
      flexGrow: 0.7,
      sortable: false,
      renderCell: (params) => {
        const row = params.row;
        const isClosed = Boolean(row.closed_at);

        return (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(row)}
              className="
      px-3 py-1.5 text-xs font-medium
      rounded-md
      border border-[#27A5CC]
      text-[#27A5CC]
      bg-white
      hover:bg-[#27A5CC]/10
      transition-all
      active:scale-[0.97]
    "
            >
              Edit
            </button>

            {/* CLOSE / CLOSED */}
            {!isClosed ? (
              <button
                onClick={() => onClose(row.id)}
                disabled={Boolean(closingId)}
                title={onHold.includes(row.id) ? "No data found. Click to check again." : ""}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border bg-white
        transition-all active:scale-[0.97] disabled:opacity-50 ${
          onHold.includes(row.id)
            ? "border-amber-400 text-amber-600 hover:bg-amber-50"
            : "border-red-400 text-red-600 hover:bg-red-50"
        }`}
              >
                {closingId === row.id
                  ? "Checking..."
                  : onHold.includes(row.id)
                    ? "On Hold"
                    : "Close"}
              </button>
            ) : (
              <span
                className="
        px-3 py-1.5 text-xs font-medium
        rounded-md
        bg-gray-100
        text-gray-500
        border border-gray-200
      "
              >
                Closed
              </span>
            )}
          </div>
        );
      },
    },
  ];

  /* ============================
     ROWS
  ============================ */
  const rows =
    data?.map((item, index) => ({
      id: item.id, // required by CommonTable
      sno: index + 1,
      ...item,
    })) || [];

      const maxHeight = useResponsiveMaxHeight();

  return (
    <div className="w-full ">
      {/* TABLE */}
      <CommonTable
        columns={columns}
        rows={rows}
        loading={loading}
         maxHeight={maxHeight}
        // maxHeight="67vh"
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
      />
    </div>
  );
}

export default RoverInitializeTable;
