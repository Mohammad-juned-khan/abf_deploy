import { Divider, Menu, MenuItem } from "@mui/material";
import { useState } from "react";
import { DeletButtonIcon, EditButtonIcon } from "../../assets/icons/TableIcons";
import { usePermission } from "../../rbac/usePermission";

function ActionsMenu({ row, onEdit, onDelete }) {
  const [anchorEl, setAnchorEl] = useState(null);

  const handleOpen = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  // --- PERMISSIONS ---
  const canUpdateDesignation = usePermission("update_designation");
  const canDeleteDesignation = usePermission("delete_designation");

  const canUpdateUser = usePermission("update_user");
  const canDeleteUser = usePermission("delete_user");

  const canCancelInvitation = usePermission("cancel_invitation");

  // --- MANUAL ENTRY PERMISSIONS ---

  const canEditRecord = usePermission("edit_manual_record");
  const canDeleteRecord = usePermission("delete_manual_record");

  //anode
  const canEditAnode = usePermission("edit_anode_packet");

  // superadmin
  // normalize role check
  const isSuperAdmin =
    row?.role?.toLowerCase() === "super admin" ||
    row?.role?.toLowerCase() === "superadmin";

  // --- COMBINED PERMISSION LOGIC ---
  const canEdit =
    row.type === "designation"
      ? canUpdateDesignation
      : row.type === "user"
        ? canUpdateUser
        : row.type === "anode"
          ? canEditAnode
          : row.type === "record" // <-- ✔ manual entry
            ? canEditRecord
            : false;


  const canDelete =
    !isSuperAdmin &&
    (row.type === "designation"
      ? canDeleteDesignation
      : row.type === "user"
        ? canDeleteUser
        : row.type === "invitation"
          ? canCancelInvitation //  THIS IS THE KEY
          : row.type === "record"
            ? canDeleteRecord
            : false);

  return (
    <>
      {/* Menu Button */}
      <button onClick={handleOpen} className="cursor-pointer">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M10 19C10 20.1 10.9 21 12 21C13.1 21 14 20.1 14 19C14 17.9 13.1 17 12 17C10.9 17 10 17.9 10 19Z"
            fill="#2DAFE6"
          />
          <path
            d="M10 5C10 6.1 10.9 7 12 7C13.1 7 14 6.1 14 5C14 3.9 13.1 3 12 3C10.9 3 10 3.9 10 5Z"
            fill="#2DAFE6"
          />
          <path
            d="M10 12C10 13.1 10.9 14 12 14C13.1 14 14 13.1 14 12C14 10.9 13.1 10 12 10C10.9 10 10 10.9 10 12Z"
            fill="#2DAFE6"
          />
        </svg>
      </button>

      {/* MENU */}


      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          style: {
            borderRadius: "10px",
            boxShadow: "0 0 10px rgba(45, 175, 230, 0.25)",
            padding: "4px 0",
          },
        }}
      >
        {/* EDIT */}
        {canEdit && [
          <MenuItem
            key="edit"
            onClick={() => {
              onEdit(row);
              handleClose();
            }}
            sx={{
              color: "#212121",
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              gap: "8px",
              px: 2,
              py: 1,
            }}
          >
            <EditButtonIcon />
            Edit
          </MenuItem>,

          <Divider
            key="divider"
            sx={{ borderColor: "#E0E0E0", opacity: 0.8, mx: 1.5 }}
          />,
        ]}

        {/* DELETE */}
        {canDelete && (
          <MenuItem
            onClick={() => {
              onDelete(row);
              handleClose();
            }}
            sx={{
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              gap: "8px",
              px: 2,
              py: 1,
            }}
          >
            <DeletButtonIcon />
            Delete
          </MenuItem>
        )}
      </Menu>

  
    </>
  );
}

export default ActionsMenu;











// 27-jan-2026



// import { Divider, Menu, MenuItem } from "@mui/material";
// import { useState } from "react";
// import { DeletButtonIcon, EditButtonIcon } from "../../assets/icons/TableIcons";
// import { usePermission } from "../../rbac/usePermission";

// function ActionsMenu({ row, onEdit, onDelete }) {
//   const [anchorEl, setAnchorEl] = useState(null);

//   const handleOpen = (e) => setAnchorEl(e.currentTarget);
//   const handleClose = () => setAnchorEl(null);

//   // --- PERMISSIONS ---
//   const canUpdateDesignation = usePermission("update_designation");
//   const canDeleteDesignation = usePermission("delete_designation");

//   const canUpdateUser = usePermission("update_user");
//   const canDeleteUser = usePermission("delete_user");

//   const canCancelInvitation = usePermission("cancel_invitation");

//   // --- MANUAL ENTRY PERMISSIONS ---
//   // const canEditRecord = usePermission('edit_record');
//   // const canDeleteRecord = usePermission('delete_record');

//   const canEditRecord = usePermission("edit_manual_record");
//   const canDeleteRecord = usePermission("delete_manual_record");

//   //anode
//   const canEditAnode = usePermission("edit_anode_packet");

//   // superadmin
//   // normalize role check
//   const isSuperAdmin =
//     row?.role?.toLowerCase() === "super admin" ||
//     row?.role?.toLowerCase() === "superadmin";

//   // --- COMBINED PERMISSION LOGIC ---
//   const canEdit =
//     row.type === "designation"
//       ? canUpdateDesignation
//       : row.type === "user"
//         ? canUpdateUser
//         : row.type === "anode"
//           ? canEditAnode
//           : row.type === "record" // <-- ✔ manual entry
//             ? canEditRecord
//             : false;

//   // const canDelete =
//   //   row.type === 'designation'
//   //     ? canDeleteDesignation
//   //     : row.type === 'user'
//   //     ? canDeleteUser
//   //     : row.type === 'record' // <-- ✔ manual entry
//   //     ? canDeleteRecord
//   //     : false;

//   const canDelete =
//     !isSuperAdmin &&
//     (row.type === "designation"
//       ? canDeleteDesignation
//       : row.type === "user"
//         ? canDeleteUser
//         : row.type === "invitation"
//           ? canCancelInvitation //  THIS IS THE KEY
//           : row.type === "record"
//             ? canDeleteRecord
//             : false);
//   //console.log('TYPE:', row.type, 'EDIT:', canEdit, 'DELETE:', canDelete);

//   return (
//     <>
//       {/* Menu Button */}
//       <button onClick={handleOpen} className="cursor-pointer">
//         <svg
//           width="24"
//           height="24"
//           viewBox="0 0 24 24"
//           fill="none"
//           xmlns="http://www.w3.org/2000/svg"
//         >
//           <path
//             d="M10 19C10 20.1 10.9 21 12 21C13.1 21 14 20.1 14 19C14 17.9 13.1 17 12 17C10.9 17 10 17.9 10 19Z"
//             fill="#2DAFE6"
//           />
//           <path
//             d="M10 5C10 6.1 10.9 7 12 7C13.1 7 14 6.1 14 5C14 3.9 13.1 3 12 3C10.9 3 10 3.9 10 5Z"
//             fill="#2DAFE6"
//           />
//           <path
//             d="M10 12C10 13.1 10.9 14 12 14C13.1 14 14 13.1 14 12C14 10.9 13.1 10 12 10C10.9 10 10 10.9 10 12Z"
//             fill="#2DAFE6"
//           />
//         </svg>
//       </button>

//       {/* MENU */}
//       {/* <Menu
//         anchorEl={anchorEl}
//         open={Boolean(anchorEl)}
//         onClose={handleClose}
//         PaperProps={{
//           style: {
//             borderRadius: '10px',
//             boxShadow: '0 0 10px rgba(45, 175, 230, 0.25)',
//             padding: '4px 0',
//           },
//         }}
//       > */}
//       {/* EDIT */}
//       {/* {canEdit && (
//           <>
//             <MenuItem
//               onClick={() => {
//                 onEdit(row);
//                 handleClose();
//               }}
//               sx={{
//                 color: '#212121',
//                 fontWeight: 500,
//                 display: 'flex',
//                 alignItems: 'center',
//                 gap: '8px',
//                 px: 2,
//                 py: 1,
//               }}
//             >
//               <EditButtonIcon />
//               Edit
//             </MenuItem>

//             <Divider sx={{ borderColor: '#E0E0E0', opacity: 0.8, mx: 1.5 }} />
//           </>
//         )} */}
//       <Menu
//         anchorEl={anchorEl}
//         open={Boolean(anchorEl)}
//         onClose={handleClose}
//         PaperProps={{
//           style: {
//             borderRadius: "10px",
//             boxShadow: "0 0 10px rgba(45, 175, 230, 0.25)",
//             padding: "4px 0",
//           },
//         }}
//       >
//         {/* EDIT */}
//         {canEdit && [
//           <MenuItem
//             key="edit"
//             onClick={() => {
//               onEdit(row);
//               handleClose();
//             }}
//             sx={{
//               color: "#212121",
//               fontWeight: 500,
//               display: "flex",
//               alignItems: "center",
//               gap: "8px",
//               px: 2,
//               py: 1,
//             }}
//           >
//             <EditButtonIcon />
//             Edit
//           </MenuItem>,

//           <Divider
//             key="divider"
//             sx={{ borderColor: "#E0E0E0", opacity: 0.8, mx: 1.5 }}
//           />,
//         ]}

//         {/* DELETE */}
//         {canDelete && (
//           <MenuItem
//             onClick={() => {
//               onDelete(row);
//               handleClose();
//             }}
//             sx={{
//               fontWeight: 500,
//               display: "flex",
//               alignItems: "center",
//               gap: "8px",
//               px: 2,
//               py: 1,
//             }}
//           >
//             <DeletButtonIcon />
//             Delete
//           </MenuItem>
//         )}
//       </Menu>

//       {/* DELETE */}
//       {/* {canDelete && (
//         <MenuItem
//           onClick={() => {
//             onDelete(row);
//             handleClose();
//           }}
//           sx={{
//             fontWeight: 500,
//             display: 'flex',
//             alignItems: 'center',
//             gap: '8px',
//             px: 2,
//             py: 1,
//           }}
//         >
//           <DeletButtonIcon />

//           {row.type === 'invitation' ? 'Delete' : 'Delete'}
//         </MenuItem>
//       )} */}
//     </>
//   );
// }

// export default ActionsMenu;
