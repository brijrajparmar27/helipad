import React from 'react';

interface AddTileProps {
  onClick: () => void;
}

const AddTileComponent: React.FC<AddTileProps> = ({ onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ width: '56px' }}
      className="group flex flex-col items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-2xl cursor-pointer"
      title="Add Shortcut"
    >
      {/* Matching snug 50x50 frosted glass box */}
      <div className="w-[50px] h-[50px] rounded-[14px] bg-white/15 border border-white/20 backdrop-blur-[16px] shadow-lg flex items-center justify-center transition-all duration-200 ease-out group-hover:scale-106 group-hover:brightness-110 group-active:scale-95 text-white/90 group-hover:text-white">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </div>

      <span
        className="w-[56px] text-center text-[11.5px] font-medium text-white truncate tracking-tight pointer-events-none"
        style={{
          textShadow: '0 2px 12px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.3)',
        }}
      >
        Add
      </span>
    </button>
  );
};

export const AddTile = React.memo(AddTileComponent);
