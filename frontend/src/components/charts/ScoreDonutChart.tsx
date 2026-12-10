import React from 'react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface ScoreDonutChartProps {
  data: Array<{ name: string; value: number }>;
  height?: number;
}

const COLORS = ['#10b981', '#4f46e5', '#f59e0b', '#ef4444'];

export const ScoreDonutChart: React.FC<ScoreDonutChartProps> = ({ data, height = 260 }) => {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="46%"
            innerRadius={56}
            outerRadius={86}
            paddingAngle={3}
            dataKey="value"
            nameKey="name"
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#e2e8f0',
              borderRadius: '10px',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
