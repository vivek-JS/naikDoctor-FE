import React from "react"
import {
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  ResponsiveContainer,
  LabelList
} from "recharts"

const CustomLabel = ({ x, y, value }) => (
  <text x={x} y={y} dy={-10} fontSize="12" fontWeight="bold" fill="#666" textAnchor="middle">
    {value}
  </text>
)

const Barchart = ({ chartData, dataKeyForX, dataKeyForY }) => (
  <ResponsiveContainer width="100%" height="90%">
    <BarChart data={chartData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey={dataKeyForX} type="category" />
      <YAxis />
      <Bar dataKey={dataKeyForY} fill="#8884d8" barSize={30}>
        <LabelList dataKey={dataKeyForY} content={<CustomLabel />} />
      </Bar>
    </BarChart>
  </ResponsiveContainer>
)

export default Barchart
