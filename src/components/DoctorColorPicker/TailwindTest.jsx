import React from 'react';

const TailwindTest = () => {
  return (
    <div className="p-8 bg-blue-100">
      <h1 className="text-3xl font-bold text-blue-800 mb-4">Tailwind CSS Test</h1>
      
      {/* Test the exact classes we use in DoctorColorPicker */}
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-medium text-gray-700 mb-4">Testing DoctorColorPicker Classes</h2>
          
          {/* Test grid layout */}
          <div className="grid grid-cols-6 gap-4 mb-6">
            <div className="w-20 h-20 bg-red-500 rounded-full border-2 border-gray-300"></div>
            <div className="w-20 h-20 bg-blue-500 rounded-full border-2 border-blue-500"></div>
            <div className="w-20 h-20 bg-green-500 rounded-full border-2 border-gray-300"></div>
            <div className="w-20 h-20 bg-yellow-500 rounded-full border-2 border-gray-300"></div>
            <div className="w-20 h-20 bg-purple-500 rounded-full border-2 border-gray-300"></div>
            <div className="w-20 h-20 bg-pink-500 rounded-full border-2 border-gray-300"></div>
          </div>
          
          <p className="text-sm text-gray-600">
            Above: 6 columns with w-20 h-20 (80x80px) circles using grid grid-cols-6 gap-4
          </p>
        </div>
        
        {/* Test other classes */}
        <div>
          <h2 className="text-lg font-medium text-gray-700 mb-4">Testing Other Classes</h2>
          <div className="space-y-2">
            <div className="w-8 h-8 bg-gray-500 rounded-full border border-gray-300"></div>
            <div className="w-10 h-10 bg-gray-600 rounded-full border border-gray-300"></div>
            <div className="w-12 h-12 bg-gray-700 rounded-full border border-gray-300"></div>
          </div>
          <p className="text-sm text-gray-600">
            Above: w-8 h-8, w-10 h-10, w-12 h-12 circles
          </p>
        </div>
        
        {/* Test text and spacing */}
        <div>
          <h2 className="text-lg font-medium text-gray-700 mb-4">Testing Text & Spacing</h2>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Small gray text</p>
            <p className="text-base font-mono text-gray-700">Monospace text</p>
            <p className="font-medium text-gray-800">Medium weight text</p>
          </div>
        </div>
        
        {/* Test flexbox */}
        <div>
          <h2 className="text-lg font-medium text-gray-700 mb-4">Testing Flexbox</h2>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-blue-500 rounded-full"></div>
            <div>
              <div className="font-medium text-gray-800">Test Name</div>
              <div className="text-sm text-gray-600">Test Specialty</div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-8 p-4 bg-green-100 rounded-lg">
        <h3 className="font-bold text-green-800">If you see all the above elements styled correctly, Tailwind is working!</h3>
        <p className="text-green-700 mt-2">
          The color picker should now show 80x80px circular buttons in a 6-column grid.
        </p>
      </div>
    </div>
  );
};

export default TailwindTest; 