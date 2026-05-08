import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Title, Tooltip, Legend, Filler
);

const lineOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#141b2d',
      borderColor: 'rgba(99,130,255,0.3)',
      borderWidth: 1,
      titleColor: '#8892b0',
      bodyColor: '#e8eaf6',
      callbacks: {
        label: ctx => ` ${ctx.parsed.y.toLocaleString()} km/h`,
      },
    },
  },
  scales: {
    x: {
      ticks: { color: '#4a5568', font: { size: 10 }, maxTicksLimit: 8 },
      grid: { color: 'rgba(99,130,255,0.06)' },
    },
    y: {
      ticks: { color: '#4a5568', font: { size: 10 }, callback: v => `${(v/1000).toFixed(0)}k` },
      grid: { color: 'rgba(99,130,255,0.06)' },
    },
  },
  elements: { point: { radius: 2, hoverRadius: 5 } },
};

export function SpeedChart({ speeds }) {
  const data = {
    labels: speeds.map(s => s.time),
    datasets: [{
      data: speeds.map(s => s.speed),
      borderColor: '#6382ff',
      backgroundColor: 'rgba(99,130,255,0.08)',
      fill: true,
      tension: 0.4,
      borderWidth: 2,
    }],
  };
  return (
    <div className="chart-container">
      <Line data={data} options={lineOptions} />
    </div>
  );
}

const PIE_COLORS = ['#6382ff','#00d4aa','#ffd166','#ff4d6d','#a78bfa'];

export function NewsDistributionChart({ counts, categories, onSliceClick }) {
  const data = {
    labels: categories.map(c => c.label),
    datasets: [{
      data: categories.map(c => counts[c.id] || 0),
      backgroundColor: PIE_COLORS.map(c => c + 'cc'),
      borderColor: PIE_COLORS,
      borderWidth: 2,
      hoverOffset: 8,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#8892b0', font: { size: 11 }, padding: 12, usePointStyle: true },
      },
      tooltip: {
        backgroundColor: '#141b2d',
        borderColor: 'rgba(99,130,255,0.3)',
        borderWidth: 1,
        titleColor: '#8892b0',
        bodyColor: '#e8eaf6',
        callbacks: { label: ctx => ` ${ctx.parsed} articles` },
      },
    },
    onClick: (evt, elements) => {
      if (elements.length > 0 && onSliceClick) {
        onSliceClick(categories[elements[0].index].id);
      }
    },
  };

  return (
    <div className="chart-container" style={{ height: '260px' }}>
      <Doughnut data={data} options={options} />
    </div>
  );
}
