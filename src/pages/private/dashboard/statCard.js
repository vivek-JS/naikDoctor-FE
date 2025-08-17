import React from "react"
import { Card, CardContent, Typography } from "@mui/material"
import TrendingUpIcon from "@mui/icons-material/TrendingUp"
import TrendingDownIcon from "@mui/icons-material/TrendingDown"
import AttachMoneyIcon from "@mui/icons-material/AttachMoney"
import PaymentIcon from "@mui/icons-material/Payment"
import PendingIcon from "@mui/icons-material/Pending"
import PersonAddIcon from "@mui/icons-material/PersonAdd"
import PersonIcon from "@mui/icons-material/Person"
import CardMembershipIcon from "@mui/icons-material/CardMembership"

const StatCard = ({ heading, value, iconType, nomargin = true }) => {
  const getIcon = () => {
    switch (iconType) {
      case "earnings":
        return <AttachMoneyIcon className="text-green-600 text-lg" />
      case "payment":
        return <PaymentIcon className="text-blue-600 text-lg" />
      case "pending":
        return <PendingIcon className="text-orange-600 text-lg" />
      case "newPatient":
        return <PersonAddIcon className="text-green-600 text-lg" />
      case "oldPatient":
        return <PersonIcon className="text-blue-600 text-lg" />
      case "renewedCard":
        return <CardMembershipIcon className="text-purple-600 text-lg" />
      default:
        return <TrendingUpIcon className="text-gray-600 text-lg" />
    }
  }

  const getCardColor = () => {
    switch (iconType) {
      case "earnings":
        return "from-green-50 to-emerald-50 border-green-200"
      case "payment":
        return "from-blue-50 to-indigo-50 border-blue-200"
      case "pending":
        return "from-orange-50 to-amber-50 border-orange-200"
      case "newPatient":
        return "from-green-50 to-emerald-50 border-green-200"
      case "oldPatient":
        return "from-blue-50 to-indigo-50 border-blue-200"
      case "renewedCard":
        return "from-purple-50 to-violet-50 border-purple-200"
      default:
        return "from-gray-50 to-slate-50 border-gray-200"
    }
  }

  const getValueColor = () => {
    switch (iconType) {
      case "earnings":
        return "text-green-700"
      case "payment":
        return "text-blue-700"
      case "pending":
        return "text-orange-700"
      case "newPatient":
        return "text-green-700"
      case "oldPatient":
        return "text-blue-700"
      case "renewedCard":
        return "text-purple-700"
      default:
        return "text-gray-700"
    }
  }

  return (
    <div className={`bg-gradient-to-br ${getCardColor()} rounded-lg border p-3 transition-all duration-300 ease-in-out hover:shadow-lg hover:scale-105 transform ${nomargin ? '' : 'mb-2'}`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <Typography 
            variant="body2" 
            className="text-gray-600 font-medium mb-1 text-xs uppercase tracking-wide"
          >
            {heading}
          </Typography>
          <Typography 
            variant="h4" 
            className={`font-bold text-lg ${getValueColor()}`}
          >
            {value}
          </Typography>
        </div>
        
        <div className="flex items-center justify-center w-10 h-10 bg-white rounded-full shadow-sm border border-gray-100">
          {getIcon()}
        </div>
      </div>
      
      {/* Subtle indicator line */}
      <div className={`mt-2 h-0.5 rounded-full bg-gradient-to-r ${getCardColor().split(' ')[1]} opacity-60`}></div>
    </div>
  )
}

export default StatCard
