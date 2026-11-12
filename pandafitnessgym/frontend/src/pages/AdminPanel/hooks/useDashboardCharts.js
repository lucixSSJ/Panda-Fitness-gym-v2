import { useEffect, useRef } from 'react';

export function useDashboardCharts({ activeView, isDark }) {
  const revenueCanvasRef = useRef(null);
  const peakCanvasRef = useRef(null);
  const revenueChartRef = useRef(null);
  const peakChartRef = useRef(null);

  useEffect(() => {
    if (activeView !== 'dashboard') return;

    const ChartLib = window.Chart;
    if (!ChartLib) return;

    ChartLib.defaults.font.family = "'Inter', sans-serif";
    ChartLib.defaults.color = isDark ? '#A1A1AA' : '#6B7280';

    if (revenueChartRef.current) {
      revenueChartRef.current.destroy();
      revenueChartRef.current = null;
    }
    if (peakChartRef.current) {
      peakChartRef.current.destroy();
      peakChartRef.current = null;
    }

    if (revenueCanvasRef.current) {
      revenueChartRef.current = new ChartLib(revenueCanvasRef.current.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
          datasets: [
            {
              label: 'Ingresos Reales (S/)',
              data: [38000, 42000, 39500, 45230, 41000, 46000],
              backgroundColor: '#1F5B9B',
              borderRadius: 4
            },
            {
              label: 'Proyección',
              data: [35000, 38000, 40000, 42000, 43000, 45000],
              backgroundColor: isDark ? '#374151' : '#E5E7EB',
              borderRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: {
                boxWidth: 12,
                padding: 15,
                color: isDark ? '#E4E4E7' : '#374151'
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: { color: isDark ? '#27272A' : '#F3F4F6' },
              ticks: { color: isDark ? '#A1A1AA' : '#6B7280' }
            },
            x: {
              grid: { display: false },
              ticks: { color: isDark ? '#A1A1AA' : '#6B7280' }
            }
          }
        }
      });
    }

    if (peakCanvasRef.current) {
      peakChartRef.current = new ChartLib(peakCanvasRef.current.getContext('2d'), {
        type: 'line',
        data: {
          labels: ['6am', '9am', '12pm', '3pm', '6pm', '9pm'],
          datasets: [
            {
              label: 'Asistencia Promedio',
              data: [45, 20, 35, 15, 95, 60],
              borderColor: '#C1272D',
              backgroundColor: 'rgba(193, 39, 45, 0.1)',
              borderWidth: 2,
              fill: true,
              tension: 0.4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { display: false },
            x: {
              grid: { display: false },
              ticks: { color: isDark ? '#A1A1AA' : '#6B7280' }
            }
          }
        }
      });
    }

    return () => {
      if (revenueChartRef.current) {
        revenueChartRef.current.destroy();
        revenueChartRef.current = null;
      }
      if (peakChartRef.current) {
        peakChartRef.current.destroy();
        peakChartRef.current = null;
      }
    };
  }, [activeView, isDark]);

  return {
    revenueCanvasRef,
    peakCanvasRef
  };
}

