import { useEffect, useRef, useState } from 'react';

const CustomDropdown = ({
  label,
  name,
  value,
  onChange,
  options = [],
  optionLabel = 'label',
  optionValue = 'value',
  placeholder = 'Select',
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const selectedLabel =
    options.find((o) => o[optionValue] === value)?.[optionLabel] || '';

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!open) return;

      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Enter') setOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <div className="flex flex-col space-y-1 relative" ref={containerRef}>
      {label && (
        <label className="text-sm font-medium text-gray-700">{label}</label>
      )}

      {/* Selected Box */}
      <div
        className={`w-full px-3 py-2 rounded-lg border bg-white text-gray-900 flex items-center justify-between transition-all
          ${
            disabled
              ? 'border-gray-300 opacity-50 cursor-not-allowed'
              : 'border-gray-300 hover:border-[#27A5CC] cursor-pointer'
          }`}
        onClick={() => !disabled && setOpen(!open)}
      >
        <span className={value ? 'text-gray-900' : 'text-gray-400'}>
          {selectedLabel || placeholder}
        </span>

        {/* Arrow */}
        <svg
          className={`w-5 h-5 text-gray-600 transition-transform ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>

      {open && (
        <div className="absolute  w-full bg-white border border-gray-200 rounded-lg shadow-lg z-20 animate-fadeSlide">
          {/* Scrollable area */}
          <div className="max-h-48 overflow-y-auto custom-scrollbar">
            {options.length === 0 ? (
              <div className="px-3 py-2 text-gray-400 select-none">
                No options available
              </div>
            ) : (
              options.map((item, idx) => {
                const isSelected = item[optionValue] === value;

                return (
                  <div
                    key={idx}
                    className={`px-3 py-2 cursor-pointer transition 
                ${
                  isSelected
                    ? 'bg-[#E8F7FF] text-[#27A5CC] font-medium'
                    : 'hover:bg-[#EBF5FA]'
                }`}
                    onClick={() => {
                      onChange({
                        target: { name, value: item[optionValue] },
                      });
                      setOpen(false);
                    }}
                  >
                    {item[optionLabel]}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;
