export default function CustomButton({
  type = "button",
  loading = false,
  disabled = false,
  children,
  variant = "primary",
  width = "",
  height = "",
  className = "",
  ...props
}) {
  const baseStyle = `
    bg-[#2DAFE6] text-white font-semibold
    flex items-center justify-center
    rounded-[12px]
    gap-[8px]
    cursor-pointer
    transition
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${baseStyle} ${width} ${height} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
