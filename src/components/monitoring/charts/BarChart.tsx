import React from 'react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';

export interface BarChartDataPoint {
  name: string;
  value: number;
  status?: 'success' | 'warning' | 'error' | 'info';
  target?: number;
  label?: string;
}

export interface BarChartProps {
  title: string;
  data: BarChartDataPoint[];
  unit?: string;
  height?: number;
  showTarget?: boolean;
  colorScheme?: 'default' | 'status' | 'gradient';
  orientation?: 'vertical' | 'horizontal';
  className?: string;
}

const BarChart: React.FC<BarChartProps> = ({
  title,
  data,
  unit = '',
  height = 300,
  showTarget = false,
  colorScheme = 'default',
  orientation = 'vertical',
  className = ''
}) => {
  const getBarColor = (dataPoint: BarChartDataPoint, index: number) => {
    switch (colorScheme) {
      case 'status':
        switch (dataPoint.status) {
          case 'success': return 'var(--monitoring-success)';
          case 'warning': return 'var(--monitoring-warning)';
          case 'error': return 'var(--monitoring-error)';
          case 'info': return 'var(--monitoring-info)';
          default: return 'var(--monitoring-primary)';
        }
      case 'gradient':
        const colors = [
          'var(--monitoring-primary)',
          'var(--monitoring-secondary)',
          'var(--monitoring-accent)',
          'var(--monitoring-info)'
        ];
        return colors[index % colors.length];
      default:
        return 'var(--monitoring-primary)';
    }
  };

  const formatTooltipValue = (value: number) => {
    return `${value.toLocaleString()}${unit}`;
  };

  const calculateStats = () => {
    if (data.length === 0) return { total: 0, average: 0, max: 0, min: 0 };
    
    const values = data.map(d => d.value);
    const total = values.reduce((sum, val) => sum + val, 0);
    const average = total / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);
    
    return { total, average, max, min };
  };

  const stats = calculateStats();

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'error': return <AlertTriangle className="h-3 w-3 text-monitoring-error" />;
      case 'warning': return <TrendingDown className="h-3 w-3 text-monitoring-warning" />;
      case 'success': return <TrendingUp className="h-3 w-3 text-monitoring-success" />;
      default: return null;
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="monitoring-tooltip">
          <p className="font-medium">{label}</p>
          <p className="text-monitoring-primary">
            Valeur: {formatTooltipValue(payload[0].value)}
          </p>
          {showTarget && data.target && (
            <p className="text-monitoring-text-secondary">
              Objectif: {formatTooltipValue(data.target)}
            </p>
          )}
          {data.status && (
            <div className="flex items-center gap-1 mt-1">
              {getStatusIcon(data.status)}
              <span className="text-xs capitalize">{data.status}</span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className={`monitoring-card ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
          <div className="flex items-center gap-2">
            {colorScheme === 'status' && (
              <div className="flex gap-1">
                {data.some(d => d.status === 'error') && (
                  <Badge variant="destructive" className="text-xs">
                    Erreurs
                  </Badge>
                )}
                {data.some(d => d.status === 'warning') && (
                  <Badge variant="secondary" className="text-xs bg-monitoring-warning text-white">
                    Alertes
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
          <div className="text-center">
            <div className="text-lg font-bold text-monitoring-primary">
              {stats.total.toLocaleString()}{unit}
            </div>
            <div className="text-xs text-monitoring-text-secondary">Total</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-monitoring-secondary">
              {stats.average.toFixed(1)}{unit}
            </div>
            <div className="text-xs text-monitoring-text-secondary">Moyenne</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-monitoring-success">
              {stats.max.toLocaleString()}{unit}
            </div>
            <div className="text-xs text-monitoring-text-secondary">Maximum</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-monitoring-info">
              {stats.min.toLocaleString()}{unit}
            </div>
            <div className="text-xs text-monitoring-text-secondary">Minimum</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <RechartsBarChart
            data={data}
            layout={orientation === 'horizontal' ? 'horizontal' : 'vertical'}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--monitoring-border)" />
            {orientation === 'vertical' ? (
              <>
                <XAxis 
                  dataKey="name" 
                  stroke="var(--monitoring-text-secondary)"
                  fontSize={12}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  stroke="var(--monitoring-text-secondary)"
                  fontSize={12}
                  tickFormatter={(value) => `${value}${unit}`}
                />
              </>
            ) : (
              <>
                <XAxis 
                  type="number"
                  stroke="var(--monitoring-text-secondary)"
                  fontSize={12}
                  tickFormatter={(value) => `${value}${unit}`}
                />
                <YAxis 
                  type="category"
                  dataKey="name" 
                  stroke="var(--monitoring-text-secondary)"
                  fontSize={12}
                  width={80}
                />
              </>
            )}
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="value" 
              radius={[4, 4, 0, 0]}
              className="monitoring-bar"
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={getBarColor(entry, index)}
                  className="monitoring-bar-cell"
                />
              ))}
            </Bar>
            {showTarget && (
              <Bar 
                dataKey="target" 
                fill="var(--monitoring-border)"
                opacity={0.3}
                radius={[4, 4, 0, 0]}
              />
            )}
          </RechartsBarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default BarChart;