const ExportButton = ({ rows = [], columns = [], fileName = 'export' }) => {
  const handleExport = () => {
    if (!rows.length || !columns.length) return;

    const headers = columns.map((c) => c.headerName);

    const data = rows.map((row) =>
      columns.map((c) => {
        const value = row[c.field];
        return value === null || value === undefined ? '' : value;
      })
    );

    const csvContent = [headers, ...data]
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${fileName}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExport}
      disabled={!rows.length}
      className="
        flex items-center justify-center gap-[6px]
        w-[93px] h-[40px]
        rounded-[8px] px-[8px]
        bg-[#DCF0F7]
        text-sm font-medium text-[#27A5CC]
        transition
        hover:bg-[#CBE8F2]
        disabled:opacity-50 disabled:cursor-not-allowed
      "
    >
      {/* CUSTOM SVG ICON */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z"
          stroke="#27A5CC"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 9.50977L12 6.50977L15 9.50977"
          stroke="#27A5CC"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 6.50977V14.5098"
          stroke="#27A5CC"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6 16.5098C9.89 17.8098 14.11 17.8098 18 16.5098"
          stroke="#27A5CC"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span>Export</span>
    </button>
  );
};

export default ExportButton;
