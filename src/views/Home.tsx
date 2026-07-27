interface HomeViewProps {
  onPositionClick: () => void;
  onCreateClick: () => void;
  onVarietiesClick: () => void;
}

export default function HomeView({ onPositionClick, onCreateClick, onVarietiesClick }: HomeViewProps) {
  return (
    <div className="flex flex-col gap-4">
      <button
        className="p-6 bg-green-500 text-black rounded-2xl text-xl font-bold active:scale-95 cursor-pointer"
        onClick={onPositionClick}
      >
        放置位置查詢
      </button>

      <button 
        className="p-6 bg-blue-500 text-white rounded-2xl text-xl font-bold active:scale-95 cursor-pointer"
        onClick={onVarietiesClick}
      >
        品種查詢
      </button>

      <button className="p-6 bg-yellow-500 text-white rounded-2xl text-xl font-bold active:scale-95 cursor-pointer"
        onClick={onCreateClick}
      >
        進貨
      </button>
    </div>
  );
}
