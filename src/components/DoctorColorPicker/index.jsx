import React from 'react';

// Simple color palette - just the colors
const DOCTOR_COLORS = [
  "#3B82F6", "#14B8A6", "#84CC16", "#F59E0B", "#EF4444", "#8B5CF6",
  "#06B6D4", "#10B981", "#F97316", "#EC4899", "#6B7280", "#059669"
];

const DoctorColorPicker = ({ 
  selectedColor, 
  onColorChange,
  doctorName = '',
  specialty = ''
}) => {
  const handleColorSelect = (color) => {
    onColorChange(color);
  };

  return (
    <div className="p-4">
      {/* Simple Title */}
      <h3 className="text-lg font-medium text-gray-700 mb-4">Choose Color</h3>
      
      {/* Simple Color Circles - Smaller 64x64 pixels using Tailwind */}
      <div className="grid grid-cols-6 gap-4 mb-6">
        {DOCTOR_COLORS.map((color, index) => (
          <button
            key={index}
            type="button"
            onClick={() => handleColorSelect(color)}
            className={`w-16 h-16 rounded-full border-2 transition-colors ${
              selectedColor === color
                ? 'border-blue-500'
                : 'border-gray-300 hover:border-gray-400'
            }`}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>

      {/* Simple Selected Color Display */}
      <div className="mb-4">
        <label className="block text-sm text-gray-600 mb-2">Selected:</label>
        <div className="flex items-center gap-3">
          <div 
            className="w-8 h-8 rounded-full border border-gray-300"
            style={{ backgroundColor: selectedColor }}
          />
          <span className="text-sm font-mono text-gray-700">{selectedColor}</span>
        </div>
      </div>

      {/* Simple Profile Preview */}
      <div className="border-t pt-4">
        <label className="block text-sm text-gray-600 mb-2">Preview:</label>
        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
            style={{ backgroundColor: selectedColor }}
          >
            {doctorName ? doctorName.charAt(0).toUpperCase() : 'D'}
          </div>
          <div>
            <div className="font-medium text-gray-800">
              {doctorName || 'Doctor Name'}
            </div>
            <div className="text-sm text-gray-600">
              {specialty || 'Specialty'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorColorPicker; 