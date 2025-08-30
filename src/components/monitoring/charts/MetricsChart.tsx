import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export interface MetricsDataPoint {
  timestamp: string;
  value: number;
  label?: string;
}

export interface MetricsChartProps {
  title: string;
  data: MetricsDataPoint[];
  color?: string;
  unit?: string;
  type?: 'line' | 'area';
  showTrend?: boolean;
  height?: number;
  className?: string;
}

const MetricsChart: React.FC<MetricsChartProps> = ({
  title,
  data,
  color = '#3b82f6',
  unit = '',
  type = 'line',
  showTrend = true,
  height = 300,
  className = ''
}) => {
  // Calculer la tendance
  const calculateTrend = () => {
    if (data.length < 2) return { direction: 'stable', percentage: 0 };
    
    const recent = data.slice(-5); // 5 derniers points
    const older = data.slice(-10, -5); // 5 points précédents
    
    if (recent.length === 0 || older.length === 0) return { direction: 'stable', percentage: 0 };
    
    const recentAvg = recent.reduce((sum, point) => sum + point.value, 0) / recent.length;
    const olderAvg = older.reduce((sum, point) => sum + point.value, 0) / older.length;
    
    const percentage = ((recentAvg - olderAvg) / olderAvg) * 100;
    
    return {
      direction: percentage > 2 ? 'up' : percentage < -2 ? 'down' : 'stable',
      percentage: Math.abs(percentage)
    };
  };

  const trend = calculateTrend();
  const currentValue = data.length > 0 ? data[data.length - 1].value : 0;

  const formatTooltipValue = (value: number) => {
    return `${value.toFixed(2)}${unit}`;
  };

  const formatXAxisLabel = (tickItem: string) => {
    const date = new Date(tickItem);
    return date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const TrendIcon = trend.direction === 'up' ? TrendingUp : 
                   trend.direction === 'down' ? TrendingDown : Minus;

  const trendColor = trend.direction === 'up' ? 'text-green-600' : 
                    trend.direction === 'down' ? 'text-red-600' : 'text-gray-600';

  return (
    <Card className={`monitoring-card ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
          {showTrend && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={`${trendColor} border-current`}>
                <TrendIcon className="h-3 w-3 mr-1" />
                {trend.percentage.toFixed(1)}%
              </Badge>
            </div>
          )}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-monitoring-primary">
            {currentValue.toFixed(1)}{unit}
          </span>
          <span className="text-sm text-monitoring-text-secondary">
            Valeur actuelle
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          {type === 'area' ? (
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--monitoring-border)" />
              <XAxis 
                dataKey="timestamp" 
                tickFormatter={formatXAxisLabel}
                stroke="var(--monitoring-text-secondary)"
                fontSize={12}
              />
              <YAxis 
                stroke="var(--monitoring-text-secondary)"
                fontSize={12}
                tickFormatter={(value) => `${value}${unit}`}
              />
              <Tooltip 
                formatter={(value: number) => [formatTooltipValue(value), title]}
                labelFormatter={(label) => new Date(label).toLocaleString('fr-FR')}
                contentStyle={{
                  backgroundColor: 'var(--monitoring-card-bg)',
                  border: '1px solid var(--monitoring-border)',
                  borderRadius: '8px',
                  boxShadow: 'var(--monitoring-shadow-md)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke={color} 
                fill={color}
                fillOpacity={0.1}
                strokeWidth={2}
                dot={{ fill: color, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: color, strokeWidth: 2 }}
              />
            </AreaChart>
          ) : (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--monitoring-border)" />
              <XAxis 
                dataKey="timestamp" 
                tickFormatter={formatXAxisLabel}
                stroke="var(--monitoring-text-secondary)"
                fontSize={12}
              />
              <YAxis 
                stroke="var(--monitoring-text-secondary)"
                fontSize={12}
                tickFormatter={(value) => `${value}${unit}`}
              />
              <Tooltip 
                formatter={(value: number) => [formatTooltipValue(value), title]}
                labelFormatter={(label) => new Date(label).toLocaleString('fr-FR')}
                contentStyle={{
                  backgroundColor: 'var(--monitoring-card-bg)',
                  border: '1px solid var(--monitoring-border)',
                  borderRadius: '8px',
                  boxShadow: 'var(--monitoring-shadow-md)'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={color} 
                strokeWidth={2}
                dot={{ fill: color, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: color, strokeWidth: 2 }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default MetricsChart;