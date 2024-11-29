// src/components/common/slider.tsx
import React from 'react';

interface SliderProps {
  min: number;
  max: number;
  step?: number;
  value: number[];
  onValueChange: (value: number[]) => void;
  className?: string;
}

export const Slider: React.FC<SliderProps> = ({
  min,
  max,
  step = 1,
  value,
  onValueChange,
  className = ''
}) => {
  const handleChange = (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = [...value];
    newValue[index] = parseFloat(e.target.value);
    onValueChange(newValue);
  };

  return (
    <div className={`flex gap-2 items-center ${className}`}>
      {value.map((val, index) => (
        <input
          key={index}
          type="range"
          min={min}
          max={max}
          step={step}
          value={val}
          onChange={handleChange(index)}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
      ))}
    </div>
  );
};
