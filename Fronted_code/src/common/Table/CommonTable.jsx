import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';

import {
  DoubleLeftIcon,
  DoubleRightIcon,
  SingleLeftIcon,
  SingleRightIcon,
} from '../../assets/icons/TableIcons';

function CustomTable({
  columns,
  rows,
  onRowClick,
  // defaultPageSize = 10,
    defaultPageSize = 25,
    maxHeight = '55vh',
    // ✅ NEW
  globalFilter = '',
  onGlobalFilterChange = () => {},
}) {
  const [pageIndex, setPageIndex] = useState(0);

  // reset only when the search changes; when data refreshes keep the current page (clamped)
  useEffect(() => setPageIndex(0), [globalFilter]);
  useEffect(() => {
    const pages = Math.max(1, Math.ceil((rows?.length || 0) / defaultPageSize));
    setPageIndex((p) => Math.min(p, pages - 1));
  }, [rows?.length, defaultPageSize]);

  const statusClasses = {
    active: 'bg-[#DFF8E9] text-[#17974B]',
    resolved: 'bg-green-100 text-green-700',
    completed: 'bg-green-100 text-green-700',
    processing: 'bg-[#FFBB0026] text-[#B68200]',
    pending: 'bg-[#FFBB0026] text-[#FFBB00]',
    'pending for maintenance': 'bg-[#FFBB0026] text-[#FFBB00]',
    failed: 'bg-[#DD000026] text-[#DD0000]',
    inactive: 'bg-[#DD000026] text-[#DD0000]',
    rejected: 'bg-[#DD000026] text-[#DD0000]',
  };

  /** 🔥 Memoize columns (no UI change) */
  const tableColumns = useMemo(
    () =>
      columns.map((col) => ({
        accessorKey: col.field,
        enableSorting: false,
        header: col.headerName,
        cell: ({ getValue, row }) => {
          const value = getValue();

          if (col.field.toLowerCase() === 'status') {
            const raw = String(value || '')
              .toLowerCase()
              .trim();
            const cls = statusClasses[raw] || 'bg-gray-100 text-gray-600';

            return (
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full
                text-xs font-medium capitalize ${cls}`}
              >
                {value || '—'}
              </span>
            );
          }

          if (col.renderCell) return col.renderCell({ row: row.original });

          return <span>{value ?? '—'}</span>;
        },
      })),
    [columns]
  );

  const table = useReactTable({
    data: rows,
    columns: tableColumns,

    state: {
      globalFilter,
      pagination: { pageIndex, pageSize: defaultPageSize },
    },

    /** 🔥 Faster filter – same result */
    globalFilterFn: (row, columnId, filterValue) => {
      const value = row.getValue(columnId);
      return String(value ?? '')
        .toLowerCase()
        .includes(filterValue.toLowerCase());
    },

    onGlobalFilterChange,

    onPaginationChange: (updater) => {
      const next =
        typeof updater === 'function'
          ? updater(table.getState().pagination)
          : updater;

      setPageIndex(next.pageIndex);
    },

    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const totalPages = table.getPageCount();
  const currentPage = pageIndex + 1;

  return (
    <div className="w-full space-y-3">
    

      {/* ===== TABLE UI (UNCHANGED) ===== */}
      <div className="bg-white rounded-2xl shadow-lg border border-[#EAF7FD] overflow-hidden w-full">
        <div className="overflow-x-auto ">
          <div className="overflow-y-auto" style={{ maxHeight }}>
            <table className="w-full min-w-[800px] border-collapse">
              <thead className="bg-[#F6FBFF] sticky top-0 z-20 shadow-sm font-urbanist">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className="px-4 py-3 text-left text-sm font-medium
                        text-gray-600 uppercase bg-gray-50"
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>

              <tbody className="bg-white divide-y divide-gray-100">
                {table.getRowModel().rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="py-10 text-center text-gray-500"
                    >
                      No results found
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => onRowClick?.(row.original)}
                      className="hover:bg-[#EAF7FD]/30 transition-colors duration-150 cursor-pointer"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={cell.id}
                          className="px-6 py-4 text-sm text-[#212121] whitespace-nowrap
                          border-r border-gray-100"
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ===== PAGINATION UI (UNCHANGED) ===== */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-gray-600 gap-3 ">
          <div className="ml-2">
            Showing {table.getRowModel().rows.length} of {rows.length}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
              className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
            >
              <DoubleLeftIcon className="h-4 w-4" />
            </button>

            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
            >
              <SingleLeftIcon className="h-4 w-4" />
            </button>

            <span className="px-3 font-medium">
              Page {currentPage} of {totalPages || 1}
            </span>

            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
            >
              <SingleRightIcon className="h-4 w-4" />
            </button>

            <button
              onClick={() => table.setPageIndex(totalPages - 1)}
              disabled={!table.getCanNextPage()}
              className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
            >
              <DoubleRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
     
    </div>
  );
}

export default CustomTable;

//15-jan
// import {
//   flexRender,
//   getCoreRowModel,
//   getFilteredRowModel,
//   getPaginationRowModel,
//   useReactTable,
// } from '@tanstack/react-table';
// import { Search } from 'lucide-react';
// import { useEffect, useMemo, useState } from 'react';

// import {
//   DoubleLeftIcon,
//   DoubleRightIcon,
//   SingleLeftIcon,
//   SingleRightIcon,
// } from '../../assets/icons/TableIcons';

// function CustomTable({
//   columns,
//   rows,
//   onRowClick,
//   defaultPageSize = 10,
//   maxHeight = '55vh',
// }) {
//   const [pageIndex, setPageIndex] = useState(0);

//   /** 🔥 Debounced search (UI stays same) */
//   const [searchInput, setSearchInput] = useState('');
//   const [globalFilter, setGlobalFilter] = useState('');

//   useEffect(() => {
//     const t = setTimeout(() => setGlobalFilter(searchInput), 300);
//     return () => clearTimeout(t);
//   }, [searchInput]);

//   useEffect(() => setPageIndex(0), [rows]);

//   const statusClasses = {
//     active: 'bg-[#DFF8E9] text-[#17974B]',
//     resolved: 'bg-green-100 text-green-700',
//     completed: 'bg-green-100 text-green-700',
//     processing: 'bg-[#FFBB0026] text-[#B68200]',
//     pending: 'bg-[#FFBB0026] text-[#FFBB00]',
//     'pending for maintenance': 'bg-[#FFBB0026] text-[#FFBB00]',
//     failed: 'bg-[#DD000026] text-[#DD0000]',
//     inactive: 'bg-[#DD000026] text-[#DD0000]',
//     rejected: 'bg-[#DD000026] text-[#DD0000]',
//   };

//   /** 🔥 Memoize columns (no UI change) */
//   const tableColumns = useMemo(
//     () =>
//       columns.map((col) => ({
//         accessorKey: col.field,
//         enableSorting: false,
//         header: col.headerName,
//         cell: ({ getValue, row }) => {
//           const value = getValue();

//           if (col.field.toLowerCase() === 'status') {
//             const raw = String(value || '')
//               .toLowerCase()
//               .trim();
//             const cls = statusClasses[raw] || 'bg-gray-100 text-gray-600';

//             return (
//               <span
//                 className={`inline-flex items-center px-3 py-1 rounded-full
//                 text-xs font-medium capitalize ${cls}`}
//               >
//                 {value || '—'}
//               </span>
//             );
//           }

//           if (col.renderCell) return col.renderCell({ row: row.original });

//           return <span>{value ?? '—'}</span>;
//         },
//       })),
//     [columns]
//   );

//   const table = useReactTable({
//     data: rows,
//     columns: tableColumns,

//     state: {
//       globalFilter,
//       pagination: { pageIndex, pageSize: defaultPageSize },
//     },

//     /** 🔥 Faster filter – same result */
//     globalFilterFn: (row, columnId, filterValue) => {
//       const value = row.getValue(columnId);
//       return String(value ?? '')
//         .toLowerCase()
//         .includes(filterValue.toLowerCase());
//     },

//     onGlobalFilterChange: setGlobalFilter,

//     onPaginationChange: (updater) => {
//       const next =
//         typeof updater === 'function'
//           ? updater(table.getState().pagination)
//           : updater;

//       setPageIndex(next.pageIndex);
//     },

//     getCoreRowModel: getCoreRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     getPaginationRowModel: getPaginationRowModel(),
//   });

//   const totalPages = table.getPageCount();
//   const currentPage = pageIndex + 1;

//   return (
//     <div className="w-full space-y-3">
//       {/* ===== SEARCH (UI unchanged) ===== */}
//       <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
//         <div className="relative w-full sm:w-96 m-[1.5] ">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />

//           <input
//             type="text"
//             value={searchInput}
//             onChange={(e) => setSearchInput(e.target.value)}
//             placeholder="Search..."
//             className="
//     w-full pl-10 pr-4 py-2.5 text-sm
//     border border-gray-300 rounded-lg
//     focus:outline-none
//     focus:ring-offset-0
//     transition
//   "
//           />
//         </div>
//       </div>

//       {/* ===== TABLE UI (UNCHANGED) ===== */}
//       <div className="bg-white rounded-2xl shadow-lg border border-[#EAF7FD] overflow-hidden w-full">
//         <div className="overflow-x-auto ">
//           <div className="overflow-y-auto" style={{ maxHeight }}>
//             <table className="w-full min-w-[800px] border-collapse">
//               <thead className="bg-[#F6FBFF] sticky top-0 z-20 shadow-sm font-urbanist">
//                 {table.getHeaderGroups().map((headerGroup) => (
//                   <tr key={headerGroup.id}>
//                     {headerGroup.headers.map((header) => (
//                       <th
//                         key={header.id}
//                         className="px-4 py-3 text-left text-sm font-medium
//                         text-gray-600 uppercase bg-gray-50"
//                       >
//                         {flexRender(
//                           header.column.columnDef.header,
//                           header.getContext()
//                         )}
//                       </th>
//                     ))}
//                   </tr>
//                 ))}
//               </thead>

//               <tbody className="bg-white divide-y divide-gray-100">
//                 {table.getRowModel().rows.length === 0 ? (
//                   <tr>
//                     <td
//                       colSpan={columns.length}
//                       className="py-10 text-center text-gray-500"
//                     >
//                       No results found
//                     </td>
//                   </tr>
//                 ) : (
//                   table.getRowModel().rows.map((row) => (
//                     <tr
//                       key={row.id}
//                       onClick={() => onRowClick?.(row.original)}
//                       className="hover:bg-[#EAF7FD]/30 transition-colors duration-150 cursor-pointer"
//                     >
//                       {row.getVisibleCells().map((cell) => (
//                         <td
//                           key={cell.id}
//                           className="px-6 py-4 text-sm text-[#212121] whitespace-nowrap
//                           border-r border-gray-100"
//                         >
//                           {flexRender(
//                             cell.column.columnDef.cell,
//                             cell.getContext()
//                           )}
//                         </td>
//                       ))}
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* ===== PAGINATION UI (UNCHANGED) ===== */}
//         <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-gray-600 gap-3 ">
//           <div className="ml-2">
//             Showing {table.getRowModel().rows.length} of {rows.length}
//           </div>

//           <div className="flex items-center gap-2">
//             <button
//               onClick={() => table.setPageIndex(0)}
//               disabled={!table.getCanPreviousPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <DoubleLeftIcon className="h-4 w-4" />
//             </button>

//             <button
//               onClick={() => table.previousPage()}
//               disabled={!table.getCanPreviousPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <SingleLeftIcon className="h-4 w-4" />
//             </button>

//             <span className="px-3 font-medium">
//               Page {currentPage} of {totalPages || 1}
//             </span>

//             <button
//               onClick={() => table.nextPage()}
//               disabled={!table.getCanNextPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <SingleRightIcon className="h-4 w-4" />
//             </button>

//             <button
//               onClick={() => table.setPageIndex(totalPages - 1)}
//               disabled={!table.getCanNextPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <DoubleRightIcon className="h-4 w-4" />
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default CustomTable;

//13-jan-2026 (its doent have debounce ,memo,virtualization)
// import {
//   flexRender,
//   getCoreRowModel,
//   getFilteredRowModel,
//   getPaginationRowModel,
//   useReactTable,
// } from '@tanstack/react-table';
// import { Search } from 'lucide-react';
// import { useEffect, useState } from 'react';

// import {
//   DoubleLeftIcon,
//   DoubleRightIcon,
//   SingleLeftIcon,
//   SingleRightIcon,
// } from '../../assets/icons/TableIcons';

// function CustomTable({
//   columns,
//   rows,
//   onRowClick,
//   defaultPageSize = 10,
//   maxHeight = '55vh', // ✅ DEFAULT HEIGHT
// }) {
//   //console.log('columns', columns);
//   const [pageIndex, setPageIndex] = useState(0);

//   const [globalFilter, setGlobalFilter] = useState('');

//   useEffect(() => setPageIndex(0), [rows]);

//   // status badge colors
//   const statusClasses = {
//     active: 'bg-[#DFF8E9] text-[#17974B]',
//     resolved: 'bg-green-100 text-green-700',
//     completed: 'bg-green-100 text-green-700',
//     processing: 'bg-[#FFBB0026] text-[#B68200]',
//     pending: 'bg-[#FFBB0026] text-[#FFBB00]',
//     'pending for maintenance': 'bg-[#FFBB0026] text-[#FFBB00]',
//     failed: 'bg-[#DD000026] text-[#DD0000]',
//     inactive: 'bg-[#DD000026] text-[#DD0000]',
//     rejected: 'bg-[#DD000026] text-[#DD0000]',
//   };

//   // Build table
//   const table = useReactTable({
//     data: rows,
//     columns: columns.map((col) => ({
//       accessorKey: col.field,
//       enableSorting: false,

//       // PERFECT ALIGNMENT → NO WRAPPING ELEMENT
//       header: col.headerName,

//       cell: ({ getValue, row }) => {
//         const value = getValue();

//         if (col.field.toLowerCase() === 'status') {
//           const raw = String(value || '')
//             .toLowerCase()
//             .trim();
//           const cls = statusClasses[raw] || 'bg-gray-100 text-gray-600';

//           return (
//             <span
//               className={`inline-flex items-center px-3 py-1 rounded-full
//               text-xs font-medium capitalize ${cls}`}
//             >
//               {value || '—'}
//             </span>
//           );
//         }

//         if (col.renderCell) return col.renderCell({ row: row.original });

//         return <span>{value ?? '—'}</span>;
//       },
//     })),

//     state: {
//       globalFilter,
//       pagination: { pageIndex, pageSize: defaultPageSize },
//     },

//     onGlobalFilterChange: setGlobalFilter,

//     onPaginationChange: (updater) => {
//       const newState =
//         typeof updater === 'function'
//           ? updater(table.getState().pagination)
//           : updater;
//       //console.log("newStatet", newState)

//       setPageIndex(newState.pageIndex);
//     },

//     getCoreRowModel: getCoreRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     getPaginationRowModel: getPaginationRowModel(),
//   });

//   const totalPages = table.getPageCount();
//   const currentPage = pageIndex + 1;

//   return (
//     <div className="w-full space-y-3">
//       {/* ===== SEARCH ===== */}
//       <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
//         <div className="relative w-full sm:w-96 m-[1.5] ">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
//           <input
//             type="text"
//             value={globalFilter}
//             onChange={(e) => setGlobalFilter(e.target.value)}
//             placeholder="Search..."
//             className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg
//             focus:ring-2 focus:ring-[#2DAFE6] transition"
//           />
//         </div>
//       </div>

//       {/* ===== TABLE WRAPPER ===== */}
//       {/* <div className="rounded-lg bg-white shadow-sm overflow-hidden w-full"> */}
//       <div className="bg-white rounded-2xl shadow-lg border border-[#EAF7FD] overflow-hidden w-full">
//         <div className="overflow-x-auto ">
//           {/* <div className="max-h-[55vh] overflow-y-auto"> */}
//           <div className="overflow-y-auto" style={{ maxHeight }}>
//             <table className="w-full min-w-[800px] border-collapse">
//               {/* ===== STICKY HEADER ===== */}
//               <thead className="bg-[#F6FBFF] sticky top-0 z-20 shadow-sm font-urbanist">
//                 {table.getHeaderGroups().map((headerGroup) => (
//                   <tr key={headerGroup.id}>
//                     {headerGroup.headers.map((header) => (
//                       <th
//                         key={header.id}
//                         className="px-4 py-3 text-left text-sm font-medium
//                         text-gray-600 uppercase bg-gray-50"
//                       >
//                         {flexRender(
//                           header.column.columnDef.header,
//                           header.getContext()
//                         )}
//                       </th>
//                     ))}
//                   </tr>
//                 ))}
//               </thead>

//               {/* ===== BODY ===== */}
//               {/* <tbody> */}
//               <tbody className="bg-white divide-y divide-gray-100">
//                 {table.getRowModel().rows.length === 0 ? (
//                   <tr>
//                     <td
//                       colSpan={columns.length}
//                       className="py-10 text-center text-gray-500"
//                     >
//                       No results found
//                     </td>
//                   </tr>
//                 ) : (
//                   table.getRowModel().rows.map((row) => {
//                     //console.log('table row', row);
//                     return (
//                       <tr
//                         key={row.id}
//                         onClick={() => onRowClick?.(row.original)}
//                         // className="hover:bg-gray-50 cursor-pointer transition"
//                         className="hover:bg-[#EAF7FD]/30 transition-colors duration-150 cursor-pointer"
//                       >
//                         {row.getVisibleCells().map((cell) => (
//                           <td
//                             key={cell.id}
//                             className="px-6 py-4 text-sm text-[#212121] whitespace-nowrap
// border-r border-gray-100"
//                           >
//                             {flexRender(
//                               cell.column.columnDef.cell,
//                               cell.getContext()
//                             )}
//                           </td>
//                         ))}
//                       </tr>
//                     );
//                   })
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* ===== PAGINATION FOOTER ===== */}
//         <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-gray-600 gap-3 ">
//           <div className="ml-2">
//             Showing {table.getRowModel().rows.length} of {rows.length}
//           </div>

//           <div className="flex items-center gap-2">
//             <button
//               onClick={() => table.setPageIndex(0)}
//               disabled={!table.getCanPreviousPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <DoubleLeftIcon className="h-4 w-4" />
//             </button>

//             <button
//               onClick={() => table.previousPage()}
//               disabled={!table.getCanPreviousPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <SingleLeftIcon className="h-4 w-4" />
//             </button>

//             <span className="px-3 font-medium">
//               Page {currentPage} of {totalPages || 1}
//             </span>

//             <button
//               onClick={() => table.nextPage()}
//               disabled={!table.getCanNextPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <SingleRightIcon className="h-4 w-4" />
//             </button>

//             <button
//               onClick={() => table.setPageIndex(totalPages - 1)}
//               disabled={!table.getCanNextPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <DoubleRightIcon className="h-4 w-4" />
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default CustomTable;

// 12-jan-2026
// import {
//   flexRender,
//   getCoreRowModel,
//   getFilteredRowModel,
//   getPaginationRowModel,
//   useReactTable,
// } from '@tanstack/react-table';
// import { Search } from 'lucide-react';
// import { useEffect, useState } from 'react';

// import {
//   DoubleLeftIcon,
//   DoubleRightIcon,
//   SingleLeftIcon,
//   SingleRightIcon,
// } from '../../assets/icons/TableIcons';

// function CustomTable({ columns, rows, onRowClick, defaultPageSize = 10 }) {
//   //console.log('columns', columns);
//   const [pageIndex, setPageIndex] = useState(0);
//   const [globalFilter, setGlobalFilter] = useState('');

//   useEffect(() => setPageIndex(0), [rows]);

//   // status badge colors
//   const statusClasses = {
//     active: 'bg-[#DFF8E9] text-[#17974B]',
//     resolved: 'bg-green-100 text-green-700',
//     completed: 'bg-green-100 text-green-700',
//     processing: 'bg-[#FFBB0026] text-[#B68200]',
//     pending: 'bg-[#FFBB0026] text-[#FFBB00]',
//     'pending for maintenance': 'bg-[#FFBB0026] text-[#FFBB00]',
//     failed: 'bg-[#DD000026] text-[#DD0000]',
//     inactive: 'bg-[#DD000026] text-[#DD0000]',
//     rejected: 'bg-[#DD000026] text-[#DD0000]',
//   };

//   // Build table
//   const table = useReactTable({
//     data: rows,
//     columns: columns.map((col) => ({
//       accessorKey: col.field,
//       enableSorting: false,

//       // PERFECT ALIGNMENT → NO WRAPPING ELEMENT
//       header: col.headerName,

//       cell: ({ getValue, row }) => {
//         const value = getValue();

//         if (col.field.toLowerCase() === 'status') {
//           const raw = String(value || '')
//             .toLowerCase()
//             .trim();
//           const cls = statusClasses[raw] || 'bg-gray-100 text-gray-600';

//           return (
//             <span
//               className={`inline-flex items-center px-3 py-1 rounded-full
//               text-xs font-medium capitalize ${cls}`}
//             >
//               {value || '—'}
//             </span>
//           );
//         }

//         if (col.renderCell) return col.renderCell({ row: row.original });

//         return <span>{value ?? '—'}</span>;
//       },
//     })),

//     state: {
//       globalFilter,
//       pagination: { pageIndex, pageSize: defaultPageSize },
//     },

//     onGlobalFilterChange: setGlobalFilter,

//     onPaginationChange: (updater) => {
//       const newState =
//         typeof updater === 'function'
//           ? updater(table.getState().pagination)
//           : updater;
//       //console.log("newStatet", newState)

//       setPageIndex(newState.pageIndex);
//     },

//     getCoreRowModel: getCoreRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     getPaginationRowModel: getPaginationRowModel(),
//   });

//   const totalPages = table.getPageCount();
//   const currentPage = pageIndex + 1;

//   return (
//     <div className="w-full space-y-3">
//       {/* ===== SEARCH ===== */}
//       <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
//         <div className="relative w-full sm:w-96">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
//           <input
//             type="text"
//             value={globalFilter}
//             onChange={(e) => setGlobalFilter(e.target.value)}
//             placeholder="Search..."
//             className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg
//             focus:ring-2 focus:ring-[#2DAFE6] transition"
//           />
//         </div>
//       </div>

//       {/* ===== TABLE WRAPPER ===== */}
//       <div className="rounded-lg bg-white shadow-sm overflow-hidden w-full">
//         <div className="overflow-x-auto">
//           <div className="max-h-[55vh] overflow-y-auto">
//             <table className="w-full min-w-[800px] border-collapse">
//               {/* ===== STICKY HEADER ===== */}
//               <thead className="bg-gray-50 sticky top-0 z-20 ">
//                 {table.getHeaderGroups().map((headerGroup) => (
//                   <tr key={headerGroup.id}>
//                     {headerGroup.headers.map((header) => (
//                       <th
//                         key={header.id}
//                         className="px-4 py-3 text-left text-sm font-medium
//                         text-gray-600 uppercase bg-gray-50"
//                       >
//                         {flexRender(
//                           header.column.columnDef.header,
//                           header.getContext()
//                         )}
//                       </th>
//                     ))}
//                   </tr>
//                 ))}
//               </thead>

//               {/* ===== BODY ===== */}
//               <tbody>
//                 {table.getRowModel().rows.length === 0 ? (
//                   <tr>
//                     <td
//                       colSpan={columns.length}
//                       className="py-10 text-center text-gray-500"
//                     >
//                       No results found
//                     </td>
//                   </tr>
//                 ) : (
//                   table.getRowModel().rows.map((row) => {
//                     //console.log('table row', row);
//                     return (
//                       <tr
//                         key={row.id}
//                         onClick={() => onRowClick?.(row.original)}
//                         className="hover:bg-gray-50 cursor-pointer transition"
//                       >
//                         {row.getVisibleCells().map((cell) => (
//                           <td
//                             key={cell.id}
//                             className="px-4 py-3 text-sm align-middle"
//                           >
//                             {flexRender(
//                               cell.column.columnDef.cell,
//                               cell.getContext()
//                             )}
//                           </td>
//                         ))}
//                       </tr>
//                     );
//                   })
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* ===== PAGINATION FOOTER ===== */}
//         <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-gray-600 gap-3 ">
//           <div className="ml-2">
//             Showing {table.getRowModel().rows.length} of {rows.length}
//           </div>

//           <div className="flex items-center gap-2">
//             <button
//               onClick={() => table.setPageIndex(0)}
//               disabled={!table.getCanPreviousPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <DoubleLeftIcon className="h-4 w-4" />
//             </button>

//             <button
//               onClick={() => table.previousPage()}
//               disabled={!table.getCanPreviousPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <SingleLeftIcon className="h-4 w-4" />
//             </button>

//             <span className="px-3 font-medium">
//               Page {currentPage} of {totalPages || 1}
//             </span>

//             <button
//               onClick={() => table.nextPage()}
//               disabled={!table.getCanNextPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <SingleRightIcon className="h-4 w-4" />
//             </button>

//             <button
//               onClick={() => table.setPageIndex(totalPages - 1)}
//               disabled={!table.getCanNextPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <DoubleRightIcon className="h-4 w-4" />
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default CustomTable;

// import {
//   flexRender,
//   getCoreRowModel,
//   getFilteredRowModel,
//   getPaginationRowModel,
//   useReactTable,
// } from '@tanstack/react-table';
// import { Search } from 'lucide-react';
// import { useEffect, useState } from 'react';

// import {
//   DoubleLeftIcon,
//   DoubleRightIcon,
//   SingleLeftIcon,
//   SingleRightIcon,
// } from '../../assets/icons/TableIcons';

// function CustomTable({ columns, rows, onRowClick, defaultPageSize = 10 }) {
//   const [pageIndex, setPageIndex] = useState(0);
//   const [globalFilter, setGlobalFilter] = useState('');

//   useEffect(() => setPageIndex(0), [rows]);

//   // Status color mapping
//   const statusClasses = {
//     active: 'bg-[#DFF8E9] text-[#17974B]',
//     resolved: 'bg-green-100 text-green-700',
//     completed: 'bg-green-100 text-green-700',
//     processing: 'bg-[#FFBB0026] text-[#B68200]',
//     pending: 'bg-[#FFBB0026] text-[#FFBB00]',
//     'pending for maintenance': 'bg-[#FFBB0026] text-[#FFBB00]',
//     failed: 'bg-[#DD000026] text-[#DD0000]',
//     inactive: 'bg-[#DD000026] text-[#DD0000]',
//     rejected: 'bg-[#DD000026] text-[#DD0000]',
//   };

//   const table = useReactTable({
//     data: rows,
//     columns: columns.map((col) => ({
//       accessorKey: col.field,
//       enableSorting: false, //  disable sorting

//       header: () => (
//         // <div className="px-3 py-2 text-sm font-semibold text-gray-700">
//         <div className="px-4 py-2 text-sm font-semibold text-gray-700">
//           {col.headerName}
//         </div>
//       ),

//       cell: ({ getValue, row }) => {
//         const value = getValue();

//         // Status Color Badge
//         if (col.field.toLowerCase() === 'status') {
//           const raw = String(value || '')
//             .toLowerCase()
//             .trim();
//           const cls = statusClasses[raw] || 'bg-gray-100 text-gray-600';

//           return (
//             <span
//               className={`inline-flex items-center px-3 py-1 rounded-full
//               text-xs font-medium capitalize ${cls}`}
//             >
//               {value || '—'}
//             </span>
//           );
//         }

//         // Actions
//         if (col.renderCell) return col.renderCell({ row: row.original });

//         return <span>{value ?? '—'}</span>;
//       },
//     })),

//     state: {
//       globalFilter,
//       pagination: { pageIndex, pageSize: defaultPageSize },
//     },

//     onGlobalFilterChange: setGlobalFilter,

//     onPaginationChange: (updater) => {
//       const newState =
//         typeof updater === 'function'
//           ? updater(table.getState().pagination)
//           : updater;
//       setPageIndex(newState.pageIndex);
//     },

//     getCoreRowModel: getCoreRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     getPaginationRowModel: getPaginationRowModel(),
//   });

//   const totalPages = table.getPageCount();
//   const currentPage = pageIndex + 1;

//   return (
//     <div className="w-full space-y-6">
//       {/* ===== SEARCH ===== */}
//       <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
//         <div className="relative w-full sm:w-96">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
//           <input
//             type="text"
//             value={globalFilter}
//             onChange={(e) => setGlobalFilter(e.target.value)}
//             placeholder="Search..."
//             className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg
//               focus:ring-2 focus:ring-[#2DAFE6] transition"
//           />
//         </div>
//       </div>

//       {/* ===== TABLE ===== */}
//       <div className="rounded-lg bg-white shadow-sm overflow-hidden w-full">
//         <div className="overflow-x-auto">
//           <div className="max-h-[55vh] overflow-y-auto">
//             <table className="w-full min-w-[800px] border-collapse">
//               <thead className="bg-gray-50 sticky top-0 z-20">
//                 {table.getHeaderGroups().map((headerGroup) => (
//                   <tr key={headerGroup.id}>
//                     {headerGroup.headers.map((header) => (
//                       <th
//                         key={header.id}
//                         className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase"
//                       >
//                         {flexRender(
//                           header.column.columnDef.header,
//                           header.getContext()
//                         )}
//                       </th>
//                     ))}
//                   </tr>
//                 ))}
//               </thead>

//               <tbody>
//                 {table.getRowModel().rows.length === 0 ? (
//                   <tr>
//                     <td
//                       colSpan={columns.length}
//                       className="py-10 text-center text-gray-500"
//                     >
//                       No results found
//                     </td>
//                   </tr>
//                 ) : (
//                   table.getRowModel().rows.map((row) => (
//                     <tr
//                       key={row.id}
//                       onClick={() => onRowClick?.(row.original)}
//                       className="hover:bg-gray-50 cursor-pointer transition"
//                     >
//                       {row.getVisibleCells().map((cell) => (
//                         <td key={cell.id} className="px-4 py-3 text-sm">
//                           {flexRender(
//                             cell.column.columnDef.cell,
//                             cell.getContext()
//                           )}
//                         </td>
//                       ))}
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//         <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-gray-600 gap-3">
//           <div className="ml-2">
//             Showing {table.getRowModel().rows.length} of {rows.length}
//           </div>

//           <div className="flex items-center gap-2">
//             <button
//               onClick={() => table.setPageIndex(0)}
//               disabled={!table.getCanPreviousPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <DoubleLeftIcon className="h-4 w-4" />
//             </button>

//             <button
//               onClick={() => table.previousPage()}
//               disabled={!table.getCanPreviousPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <SingleLeftIcon className="h-4 w-4" />
//             </button>

//             <span className="px-3 font-medium">
//               Page {currentPage} of {totalPages || 1}
//             </span>

//             <button
//               onClick={() => table.nextPage()}
//               disabled={!table.getCanNextPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <SingleRightIcon className="h-4 w-4" />
//             </button>

//             <button
//               onClick={() => table.setPageIndex(totalPages - 1)}
//               disabled={!table.getCanNextPage()}
//               className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
//             >
//               <DoubleRightIcon className="h-4 w-4" />
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* ===== PAGINATION ===== */}
//     </div>
//   );
// }

// export default CustomTable;
