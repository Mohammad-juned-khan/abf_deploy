import { RxCross2 } from "react-icons/rx";
import ActionsMenu from "../../common/Table/ActionsMenu";
import CommonTable from "../../common/Table/CommonTable";
import { usePermission } from "../../rbac/usePermission";
import AnodeImage from "./AnodeImage";

import { useState } from "react";
import useResponsiveMaxHeight from "../../common/custom/useResponsiveMaxHeight";

const BASE_URL = import.meta.env.VITE_BASE_URL;

/* -------- helpers -------- */
function formatTimestamp(ts) {
  if (!ts) return "-";

  // backend: "2026-01-06 07:13:18.050588"
  const [date, time] = ts.split(" ");
  return `${date} • ${time?.split(".")[0]}`;
}
/* ------------------------ */

function AnodeDetailsTable({
  data = [],
  onEdit,
  onDelete,
  globalFilter,
  setGlobalFilter,
}) {
  const canEditAnode = usePermission("edit_anode_packet");

  const [zoomItem, setZoomItem] = useState(null);

  /* ---------------- columns ---------------- */
  const columns = [
    {
      field: "sn",
      headerName: "S.No",
      minWidth: 60,
      flexGrow: 0.1,
      renderCell: (params) => (
        <div className="text-sm font-medium text-start">{params.row.sn}</div>
      ),
    },
    {
      field: "image",
      headerName: "Image",
      minWidth: 120,
      flexGrow: 0.4,
      sortable: false,
      renderCell: (params) => {
        const sn = params.row.sn;

        return (
          <div className="flex text-start w-full h-full">
            <AnodeImage
              sn={sn}
              onZoom={(imageUrl) =>
                setZoomItem({
                  imageUrl,
                })
              }
            />
          </div>
        );
      },
    },

    {
      field: "anode_ocr_number",
      headerName: "Anode OCR Number",
      minWidth: 220,
      flexGrow: 1,
      renderCell: (params) => (
        <div className="text-sm font-medium whitespace-nowrap">
          {params.row.anode_ocr_number || "-"}
        </div>
      ),
    },
    {
      field: "timestamp",
      headerName: "Timestamp",
      minWidth: 220,
      flexGrow: 0.8,
      renderCell: (params) => (
        <div className="text-sm text-gray-700 whitespace-nowrap">
          {formatTimestamp(params.row.timestamp)}
        </div>
      ),
    },
    ...(canEditAnode
      ? [
          {
            field: "actions",
            headerName: "Actions",
            minWidth: 120,
            flexGrow: 0.4,
            sortable: false,
            renderCell: (params) => (
              <ActionsMenu
                row={params.row}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ),
          },
        ]
      : []),
  ];

  /* -------- normalize backend data -------- */
  const rows = data.map((item, index) => ({
    id: item.sn ?? index,
    sn: item.sn,
    anode_ocr_number: item.anode_ocr_number,
    timestamp: item.timestamp,
    type: "anode", // REQUIRED for ActionsMenu
    raw: item.image_url,
  }));
  /* ---------------------------------------- */

  const maxHeight = useResponsiveMaxHeight();
  return (
    <>
      <CommonTable
        columns={columns}
        rows={rows}
        //maxHeight="70vh"
        maxHeight={maxHeight}
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
      />
      {zoomItem && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={() => setZoomItem(null)}
        >
          <div
            className="relative bg-white rounded-xl w-[600px] h-[600px]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-3 right-3 bg-black/70 text-white rounded-full p-1"
              onClick={() => setZoomItem(null)}
            >
              <RxCross2 size={18} />
            </button>

            <img
              // src={`${BASE_URL}${zoomItem.image_path}`}
              src={zoomItem.imageUrl}
              alt="zoom"
              className="w-full h-full object-contain p-4"
              onError={(e) => (e.currentTarget.src = "/fallback.png")}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default AnodeDetailsTable;
