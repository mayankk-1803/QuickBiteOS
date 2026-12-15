import React from 'react';
import { DietaryType } from '../../types/quikbite';

export const DietaryDot: React.FC<{ type: DietaryType }> = ({ type }) => {
  const color =
    type === 'veg'
      ? 'border-emerald-600 text-emerald-600'
      : type === 'egg'
      ? 'border-amber-500 text-amber-500'
      : 'border-rose-600 text-rose-600';
  const fill =
    type === 'veg' ? 'bg-emerald-600' : type === 'egg' ? 'bg-amber-500' : 'bg-rose-600';

  return (
    <span
      title={type === 'veg' ? 'Vegetarian' : type === 'egg' ? 'Contains Egg' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border ${color} shrink-0`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${fill}`} />
    </span>
  );
};
