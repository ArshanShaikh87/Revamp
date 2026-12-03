import React, { useEffect, useRef } from 'react';
import { ArcElement, Chart, Legend, PieController, Tooltip } from 'chart.js';

Chart.register(PieController, ArcElement, Tooltip, Legend);

const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** slices: [{ label, value, tone }] where tone is a css token name: --success | --warning | --danger | --primary */
export default function StatusPieChart({ slices }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const chart = new Chart(canvasRef.current, {
      type: 'pie',
      data: {
        labels: slices.map((s) => `${s.label} (${s.value})`),
        datasets: [{ data: slices.map((s) => s.value), backgroundColor: slices.map((s) => cssVar(s.tone) || '#999') }],
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } },
    });
    return () => chart.destroy();
  }, [slices]);

  return <canvas ref={canvasRef} aria-label="Complaint status chart" role="img" />;
}