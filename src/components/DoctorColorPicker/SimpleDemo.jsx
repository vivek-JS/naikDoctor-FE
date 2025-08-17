import React, { useState } from 'react';
import DoctorColorPicker from './index';

const SimpleDemo = () => {
  const [selectedColor, setSelectedColor] = useState("#3B82F6");

  const handleColorChange = (color) => {
    setSelectedColor(color);
    console.log('Selected color:', color);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Simple Color Picker
          </h1>
          <p className="text-lg text-gray-600">
            Just simple colored circles - click to choose!
          </p>
        </div>

        {/* Tailwind Test */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-medium text-gray-800 mb-4">Tailwind Test</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="w-16 h-16 bg-red-500 rounded-full"></div>
            <div className="w-20 h-20 bg-blue-500 rounded-full"></div>
            <div className="w-24 h-24 bg-green-500 rounded-full"></div>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            If you see colored circles above, Tailwind is working!
          </p>
        </div>

        {/* Color Picker */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <DoctorColorPicker
            selectedColor={selectedColor}
            onColorChange={handleColorChange}
            doctorName="Dr. Sarah Johnson"
            specialty="Cardiology"
            email="sarah.johnson@clinic.com"
            phone="+1 (555) 123-4567"
            experience="15"
            bio="Experienced cardiologist with expertise in interventional cardiology."
          />
        </div>

        {/* Current Selection */}
        <div className="mt-6 bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-medium text-gray-800 mb-4">Current Selection</h2>
          <div className="flex items-center gap-4">
            <div 
              className="w-12 h-12 rounded-full border-2 border-gray-300"
              style={{ backgroundColor: selectedColor }}
            />
            <div>
              <p className="font-mono text-gray-700">{selectedColor}</p>
              <p className="text-sm text-gray-500">Click any color above to change</p>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 text-center shadow-sm">
            <div className="text-2xl mb-2">🎯</div>
            <h3 className="font-medium text-gray-800 mb-1">Simple</h3>
            <p className="text-gray-600 text-sm">Just colored circles</p>
          </div>
          
          <div className="bg-white rounded-lg p-4 text-center shadow-sm">
            <div className="text-2xl mb-2">⚡</div>
            <h3 className="font-medium text-gray-800 mb-1">Fast</h3>
            <p className="text-gray-600 text-sm">One click selection</p>
          </div>
          
          <div className="bg-white rounded-lg p-4 text-center shadow-sm">
            <div className="text-2xl mb-2">👁️</div>
            <h3 className="font-medium text-gray-800 mb-1">Preview</h3>
            <p className="text-gray-600 text-sm">See your choice</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleDemo; 