"use client";
import dynamic from "next/dynamic";
const Chart=dynamic(()=>import('./ViewsChartInner'),{ssr:false,loading:()=> <p>بنحمّل الرسم...</p>});
export default function ViewsChart(props){return <Chart {...props}/>;}
