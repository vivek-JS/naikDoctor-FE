import React, { useState } from 'react';
import { 
  ExpandMore, 
  ExpandLess, 
  Person,
  Schedule,
  Visibility
} from '@mui/icons-material';

// Component logic here

const DoctorToggle = ({ 
  doctors = [], 
  selectedDoctors = [], 
  onDoctorToggle,
  showStats = true,
  title = "Filter by Doctor"
}) => {
  const [expanded, setExpanded] = useState(true);
  const [showAll, setShowAll] = useState(true);

  const handleDoctorToggle = (doctorId) => {
    if (onDoctorToggle) {
      onDoctorToggle(doctorId);
    }
  };

  const handleShowAll = () => {
    setShowAll(!showAll);
    if (onDoctorToggle) {
      // Toggle all doctors
      if (showAll) {
        // Show only selected doctors
        selectedDoctors.forEach(doctorId => {
          onDoctorToggle(doctorId);
        });
      } else {
        // Show all doctors
        doctors.forEach(doctor => {
          if (!selectedDoctors.includes(doctor._id)) {
            onDoctorToggle(doctor._id);
          }
        });
      }
    }
  };

  const isDoctorSelected = (doctorId) => {
    return selectedDoctors.includes(doctorId);
  };

  const getDoctorStats = (doctor) => {
    // This would be populated with actual appointment data
    return {
      totalAppointments: doctor.totalAppointments || 0,
      todayAppointments: doctor.todayAppointments || 0,
      completedAppointments: doctor.completedAppointments || 0,
    };
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
      <div 
        className="flex items-center justify-between mb-6 cursor-pointer hover:bg-gray-50 rounded-lg p-2 -m-2 transition-all duration-200"
        onClick={() => setExpanded(!expanded)}
      >
        <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-3">
          <Person className="text-primary-600" />
          {title}
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">
            {selectedDoctors.length} of {doctors.length} selected
          </span>
          <button className="p-1 rounded-full hover:bg-gray-100 transition-colors">
            {expanded ? (
              <ExpandLess className="text-gray-600 transition-transform duration-200" />
            ) : (
              <ExpandMore className="text-gray-600 transition-transform duration-200" />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="space-y-6">
          {/* All Doctors Toggle */}
          <div 
            className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
              showAll 
                ? 'bg-primary-50 border-primary-500 text-primary-700' 
                : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
            }`}
            onClick={handleShowAll}
          >
            <span className="block text-center font-medium">
              {showAll ? '✓ Show All Doctors' : 'Show All Doctors'}
            </span>
          </div>

          {/* Individual Doctor Toggles */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctors.map((doctor) => {
              const stats = getDoctorStats(doctor);
              const isSelected = isDoctorSelected(doctor._id);
              
              return (
                <div
                  key={doctor._id}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer relative overflow-hidden hover:-translate-y-1 hover:shadow-lg ${
                    isSelected 
                      ? 'border-primary-500 shadow-lg shadow-primary-200' 
                      : 'border-transparent hover:border-gray-200'
                  }`}
                  onClick={() => handleDoctorToggle(doctor._id)}
                >
                  {/* Doctor Color Bar */}
                  <div 
                    className="w-full h-2 rounded-t-lg -mt-4 -mx-4 mb-3"
                    style={{ backgroundColor: doctor.details?.color || '#E8F4FD' }}
                  />
                  
                  {/* Doctor Info */}
                  <div className="flex items-center gap-3 mb-3">
                    <Person 
                      className="text-xl" 
                      style={{ color: doctor.details?.color || '#E8F4FD' }} 
                    />
                    <span className="font-semibold text-gray-800">
                      {doctor.details?.doctorName || 'Dr. Unknown'}
                    </span>
                  </div>

                  {/* Doctor Stats */}
                  {showStats && (
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-sm text-gray-600" title="Total Appointments">
                        <Schedule className="text-lg" />
                        <span>{stats.totalAppointments}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600" title="Today's Appointments">
                        <Visibility className="text-lg" />
                        <span>{stats.todayAppointments}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorToggle; 