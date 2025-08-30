import React, { useState } from 'react';
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff } from 'lucide-react';

export interface PieChartDataPoint {
  name: string;
  value: number;
  color?: string;
  status?: 'success' | 'warning' | 'error' | 'info';
  percentage?: number;
}

export interface PieChartProps {
  title: string;
  data: PieChartDataPoint[];
  unit?: string;
  height?: number;
  showLegend?: boolean;
  showPercentages?: boolean;
  innerRadius?: number;
  outerRadius?: number;
  colorScheme?: 'default' | 'status' | 'rainbow';
  className?: string;
}

const PieChart: React.FC<PieChartProps> = ({
  title,
  data,
  unit = '',
  height = 300,
  showLegend = true,
  showPercentages = true,
  innerRadius = 0,
  outerRadius = 80,
  colorScheme = 'default',
  className = ''
}) => {
  const [hiddenSections, setHiddenSections] = useState<Set<string>>(new Set());

  // Calculer les pourcentages
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const dataWithPercentages = data.map(item => ({
    ...item,
    percentage: total > 0 ? (item.value / total) * 100 : 0
  }));

  // Filtrer les données visibles
  const visibleData = dataWithPercentages.filter(item => !hiddenSections.has(item.name));

  const getColor = (item: PieChartDataPoint, index: number) => {
    if (item.color) return item.color;
    
    switch (colorScheme) {
      case 'status':
        switch (item.status) {
          case 'success': return 'var(--monitoring-success)';
          case 'warning': return 'var(--monitoring-warning)';
          case 'error': return 'var(--monitoring-error)';
          case 'info': return 'var(--monitoring-info)';
          default: return 'var(--monitoring-primary)';
        }
      case 'rainbow':
        const rainbowColors = [
          '#3b82f6', // blue
          '#10b981', // green
          '#f59e0b', // yellow
          '#ef4444', // red
          '#8b5cf6', // purple
          '#06b6d4', // cyan
          '#f97316', // orange
          '#84cc16'  // lime
        ];
        return rainbowColors[index % rainbowColors.length];
      default:
        const defaultColors = [
          'var(--monitoring-primary)',
          'var(--monitoring-secondary)',
          'var(--monitoring-accent)',
          'var(--monitoring-info)',
          'var(--monitoring-success)',
          'var(--monitoring-warning)'
        ];
        return defaultColors[index % defaultColors.length];
    }
  };

  const toggleSection = (name: string) => {
    const newHidden = new Set(hiddenSections);
    if (newHidden.has(name)) {
      newHidden.delete(name);
    } else {
      newHidden.add(name);
    }
    setHiddenSections(newHidden);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="monitoring-tooltip">
          <p className="font-medium">{data.name}</p>
          <p className="text-monitoring-primary">
            Valeur: {data.value.toLocaleString()}{unit}
          </p>
          {showPercentages && (
            <p className="text-monitoring-text-secondary">
              Pourcentage: {data.percentage.toFixed(1)}%
            </p>
          )}
          {data.status && (
            <Badge 
              className={`mt-1 text-xs ${
                data.status === 'success' ? 'bg-monitoring-success' :
                data.status === 'warning' ? 'bg-monitoring-warning' :
                data.status === 'error' ? 'bg-monitoring-error' :
                'bg-monitoring-info'
              } text-white`}
            >
              {data.status}
            </Badge>
          )}
        </div>
      );
    }
    return null;
  };

  const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (!showPercentages || percent < 0.05) return null; // Ne pas afficher si < 5%
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <Card className={`monitoring-card ${className}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        <div className="text-sm text-monitoring-text-secondary">
          Total: {total.toLocaleString()}{unit}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Graphique */}
          <div className="flex-1">
            <ResponsiveContainer width="100%" height={height}>
              <RechartsPieChart>
                <Pie
                  data={visibleData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={showPercentages ? CustomLabel : false}
                  outerRadius={outerRadius}
                  innerRadius={innerRadius}
                  fill="#8884d8"
                  dataKey="value"
                  className="monitoring-pie"
                >
                  {visibleData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={getColor(entry, index)}
                      className="monitoring-pie-cell"
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                {showLegend && (
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    formatter={(value, entry: any) => (
                      <span style={{ color: entry.color }}>{value}</span>
                    )}
                  />
                )}
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>

          {/* Légende interactive */}
          <div className="lg:w-64">
            <h4 className="font-medium mb-3 text-monitoring-text-primary">Détails</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {dataWithPercentages.map((item, index) => {
                const isHidden = hiddenSections.has(item.name);
                const color = getColor(item, index);
                
                return (
                  <div 
                    key={item.name}
                    className={`flex items-center justify-between p-2 rounded-lg border transition-all cursor-pointer hover:bg-monitoring-hover ${
                      isHidden ? 'opacity-50 bg-monitoring-muted' : 'bg-monitoring-card-bg'
                    }`}
                    onClick={() => toggleSection(item.name)}
                  >
                    <div className="flex items-center gap-2 flex-1">
                      <div 
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{item.name}</div>
                        <div className="text-xs text-monitoring-text-secondary">
                          {item.value.toLocaleString()}{unit} ({item.percentage.toFixed(1)}%)
                        </div>
                      </div>
                    </div>
                    <button className="p-1 hover:bg-monitoring-border rounded">
                      {isHidden ? (
                        <EyeOff className="h-4 w-4 text-monitoring-text-secondary" />
                      ) : (
                        <Eye className="h-4 w-4 text-monitoring-text-secondary" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
            
            {hiddenSections.size > 0 && (
              <button
                onClick={() => setHiddenSections(new Set())}
                className="mt-3 text-xs text-monitoring-primary hover:underline"
              >
                Afficher tout
              </button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PieChart;