import React from "react"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"

// Data and colors
// const data = [
//   { name: "Male", value: 400 },
//   { name: "Female", value: 300 },
//   { name: "Other", value: 300 }
// ]

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"]
const RADIAN = Math.PI / 180

// Label rendering function
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, gender }) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)

  return (
    <text
      x={x}
      y={y}
      fill="black"
      textAnchor={x > cx ? "start" : "end"}
      dominantBaseline="central"
      fontSize={12}>
      {`${gender}: ${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

const Piechart = ({ data, dataKey }) => (
  <div style={{ width: "100%", height: 400 }}>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={renderCustomizedLabel}
          outerRadius={80}
          dataKey={dataKey ? dataKey : "total"}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  </div>
)

export default Piechart
