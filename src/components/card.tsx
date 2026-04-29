import React from "react";

// 定義 Props 的型別
interface CardProps {
  children: React.ReactNode; // 內容物
  onClick?: () => void;      // 點擊事件
  className?: string;        // 允許額外傳入樣式（選填）
}

const Card = ({ children, onClick, className = "" }: CardProps) => {
  return (
    <div
      onClick={onClick}
      className={`p-5 bg-gray-900 text-white rounded-2xl border border-gray-700 shadow-lg cursor-pointer active:scale-95 hover:border-green-500/50 transition ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
