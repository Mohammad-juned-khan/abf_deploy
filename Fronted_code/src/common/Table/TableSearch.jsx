import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';

function TableSearch({
  value,
  onChange,
  placeholder = 'Search...',
  delay = 300,
  width = 'w-full sm:w-80',
}) {
  const [input, setInput] = useState(value || '');

  useEffect(() => setInput(value || ''), [value]);

  useEffect(() => {
    const t = setTimeout(() => onChange(input), delay);
    return () => clearTimeout(t);
  }, [input, delay, onChange]);

  return (
    <div className={`relative ${width}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />

      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={placeholder}
        className="
          w-full pl-10 pr-4 py-2.5 text-sm
          border border-gray-300 rounded-lg
          focus:outline-none
        "
      />
    </div>
  );
}

export default TableSearch;
