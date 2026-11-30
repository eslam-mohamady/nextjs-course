"use client";
import { ResponsiveContainer,LineChart,Line,XAxis,YAxis,Tooltip,CartesianGrid } from "recharts";
export default function ViewsChart({data}){return <div dir="ltr" className="h-64 w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={data}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="day"/><YAxis allowDecimals={false}/><Tooltip/><Line type="monotone" dataKey="views" stroke="#0f766e"/></LineChart></ResponsiveContainer></div>;}
