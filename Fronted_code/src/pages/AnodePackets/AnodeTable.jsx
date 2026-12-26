import { useState } from "react";
import { RxCross2 } from "react-icons/rx";
import ActionsMenu from "../../common/Table/ActionsMenu";
import CommonTable from "../../common/Table/CommonTable";

import { usePermission } from "../../rbac/usePermission";

import AnodeImage from "../AnodeDetails/AnodeImage";
import useResponsiveMaxHeight from "../../common/custom/useResponsiveMaxHeight";
const BASE_URL = import.meta.env.VITE_BASE_URL;

// ---------- helpers ----------
function parseAnodeNumbers(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;

  try {
    return JSON.parse(val);
  } catch {
    return [];
  }
}

function formatTimestamp(ts) {
  if (!ts) return "";
  const d = new Date(ts);

  const date = d.toISOString().split("T")[0]; // yyyy-mm-dd
  const time = d.toTimeString().slice(0, 8); // HH:mm:ss

  return `${date} ${time}`;
}
// ----------------------------

function AnodeTable({
  data = [],
  onEdit,
  onDelete,
  globalFilter,
  setGlobalFilter,
}) {
  // rbac
  const canEditAnode = usePermission("edit_anode_packet");
  const [zoomItem, setZoomItem] = useState(null);

  const columns = [
    {
      field: "sn",
      headerName: "S.No",
      minWidth: 80,
      flexGrow: 0.3,
      renderCell: (params) => (
        <div className="text-sm font-medium text-center">{params.row.sn}</div>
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
          <div className="flex items-center justify-center w-full h-full">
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
      field: "packet_number",
      headerName: "Packet Number",
      minWidth: 150,
      flexGrow: 0.6,
      renderCell: (params) => (
        <div className="text-sm font-medium whitespace-nowrap">
          {params.row.packet_number}
        </div>
      ),
    },
    {
      field: "anode_numbers",
      headerName: "Anode Numbers",
      minWidth: 280,
      flexGrow: 1.5,
      renderCell: (params) => (
        <div className="flex flex-wrap gap-1">
          {params.row.anode_numbers.map((num, idx) => (
            <span
              key={idx}
              className="border border-gray-300 px-2 py-[2px] rounded-full text-xs bg-gray-50 whitespace-nowrap"
            >
              {num}
            </span>
          ))}
        </div>
      ),
    },
    {
      field: "packet_timestamp",
      headerName: "Timestamp",
      minWidth: 200,
      flexGrow: 0.8,
      renderCell: (params) => {
        const [date, time] = params.row.packet_timestamp.split(" ");
        return (
          <div className="text-sm text-gray-700 whitespace-nowrap">
            {date} • {time}
          </div>
        );
      },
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

  // ---------- normalize backend data ----------
  const rows = data.map((item, index) => ({
    id: item.sn ?? index,
    sn: item.sn,
    packet_number: item.packet_no,
    anode_numbers: parseAnodeNumbers(item.anode_ocr_number),
    packet_timestamp: formatTimestamp(item.timestamp),
    image_path: item.image,
    type: "anode",
    raw: item.image_url,
  }));
  // ------------------------------------------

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
            className="relative bg-white rounded-xl w-[600px] h-[400px]"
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

export default AnodeTable;
