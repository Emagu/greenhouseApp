interface SortButtonProps {
  label: string;
  field: string;
  // 目前這個欄位被啟用的狀態：'none' | 'asc' | 'desc'
  currentStatus: 'none' | 'asc' | 'desc'; 
  // 當點擊時，通知父組件
  onToggle: (field: string, nextState: 'none' | 'asc' | 'desc') => void;
}

export default function SortButton({ label, field, currentStatus, onToggle }: SortButtonProps) {
  const handleToggle = () => {
    let nextState: 'none' | 'asc' | 'desc' = 'none';
    if (currentStatus === 'none') nextState = 'asc';
    else if (currentStatus === 'asc') nextState = 'desc';
    else if (currentStatus === 'desc') nextState = 'none';

    onToggle(field, nextState);
  };

  return (
    <button
      onClick={handleToggle}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200 select-none
        ${
          currentStatus === 'none'
            ? 'bg-gray-900 border-gray-700 text-gray-400 hover:text-gray-200 hover:border-gray-600'
            : 'bg-emerald-950/40 border-emerald-500 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.1)]'
        }
      `}
    >
      <span>{label}</span>
      <div className="w-4 h-4 flex items-center justify-center">
        {currentStatus === 'none' && (
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5L7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
          </svg>
        )}
        {currentStatus === 'asc' && (
          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18" />
          </svg>
        )}
        {currentStatus === 'desc' && (
          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
          </svg>
        )}
      </div>
    </button>
  );
}
