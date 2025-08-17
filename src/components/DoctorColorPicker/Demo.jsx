import React, { useState } from 'react';
import DoctorColorPicker from './index';

const DoctorColorPickerDemo = () => {
  const [selectedColor, setSelectedColor] = useState("#E8F4FD");
  const [demoData, setDemoData] = useState({
    doctorName: "Dr. Sarah Johnson",
    specialty: "Cardiology",
    email: "sarah.johnson@heartclinic.com",
    phone: "+1 (555) 123-4567",
    experience: "12",
    bio: "Experienced cardiologist specializing in interventional cardiology with over 12 years of practice. Committed to providing compassionate care and innovative treatment approaches."
  });

  const handleColorChange = (color) => {
    const colorValue = color.hex || color;
    setSelectedColor(colorValue);
    console.log('Selected color:', color);
  };

  const updateDemoData = (field, value) => {
    setDemoData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            DoctorColorPicker Demo
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Experience the refactored, aesthetic color selection component designed for medical professionals.
            Choose from carefully curated color palettes organized by category.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Demo Controls */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Demo Controls</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Doctor Name
                </label>
                <input
                  type="text"
                  value={demoData.doctorName}
                  onChange={(e) => updateDemoData('doctorName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specialty
                </label>
                <input
                  type="text"
                  value={demoData.specialty}
                  onChange={(e) => updateDemoData('specialty', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={demoData.email}
                  onChange={(e) => updateDemoData('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={demoData.phone}
                  onChange={(e) => updateDemoData('phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Years of Experience
                </label>
                <input
                  type="number"
                  value={demoData.experience}
                  onChange={(e) => updateDemoData('experience', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                <textarea
                  rows="3"
                  value={demoData.bio}
                  onChange={(e) => updateDemoData('bio', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-800 mb-2">Current Selection</h3>
              <div className="flex items-center gap-3">
                <div 
                  className="w-8 h-8 rounded-lg border-2 border-white shadow-md"
                  style={{ backgroundColor: selectedColor }}
                />
                <span className="font-mono text-sm text-blue-700">{selectedColor}</span>
              </div>
            </div>
          </div>

          {/* Right Column - DoctorColorPicker */}
          <div>
            <DoctorColorPicker
              selectedColor={selectedColor}
              onColorChange={handleColorChange}
              doctorName={demoData.doctorName}
              specialty={demoData.specialty}
              email={demoData.email}
              phone={demoData.phone}
              experience={demoData.experience}
              bio={demoData.bio}
            />
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-12 bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
            ✨ New Features & Improvements
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="text-center p-4">
              <div className="text-3xl mb-3">🎨</div>
              <h3 className="font-semibold text-gray-800 mb-2">Organized Categories</h3>
              <p className="text-gray-600 text-sm">
                Colors organized by Professional, Natural, Warm, Gentle, and Modern categories
              </p>
            </div>
            
            <div className="text-center p-4">
              <div className="text-3xl mb-3">🔍</div>
              <h3 className="font-semibold text-gray-800 mb-2">Smart Filtering</h3>
              <p className="text-gray-600 text-sm">
                Filter colors by category or view all at once for easy selection
              </p>
            </div>
            
            <div className="text-center p-4">
              <div className="text-3xl mb-3">🎯</div>
              <h3 className="font-semibold text-gray-800 mb-2">Live Preview</h3>
              <p className="text-gray-600 text-sm">
                See how your color choice looks in a profile preview
              </p>
            </div>
            
            <div className="text-center p-4">
              <div className="text-3xl mb-3">🎲</div>
              <h3 className="font-semibold text-gray-800 mb-2">Random Selection</h3>
              <p className="text-gray-600 text-sm">
                Quick random color assignment with one click
              </p>
            </div>
            
            <div className="text-center p-4">
              <div className="text-3xl mb-3">📱</div>
              <h3 className="font-semibold text-gray-800 mb-2">Responsive Design</h3>
              <p className="text-gray-600 text-sm">
                Works seamlessly on all devices and screen sizes
              </p>
            </div>
            
            <div className="text-center p-4">
              <div className="text-3xl mb-3">⚡</div>
              <h3 className="font-semibold text-gray-800 mb-2">Performance</h3>
              <p className="text-gray-600 text-sm">
                Optimized rendering and smooth animations
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorColorPickerDemo; 