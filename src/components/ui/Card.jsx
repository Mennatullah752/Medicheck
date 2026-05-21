import React from 'react';

export function Card({ children, className = '', onClick = null, glow = false, hover = true }) {
  return (
    <div 
      onClick={onClick}
      className={`
        glass-panel rounded-2xl p-6 transition-all duration-300
        ${onClick ? 'cursor-pointer' : ''}
        ${glow ? 'glow-red' : ''}
        ${hover ? 'hover:-translate-y-1 hover:border-white/10 hover:bg-dark-card/85' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
