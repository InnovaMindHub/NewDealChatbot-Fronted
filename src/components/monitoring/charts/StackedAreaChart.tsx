import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, TrendingUp, TrendingDown } from 'lucide-react';

export interface StackedAreaDataPoint {
  timestamp: string;
  [key: string]: string | number;
}

export interface StackedAreaSeries {
  key: string;
  name: string;
  color: string;
  unit?: string;
  visible?: boolean;
}

export interface StackedAreaChartProps {
  title: string;
  data: StackedAreaDataPoint[];
  series: StackedAreaSeries[];
  height?: number;
  showLegend?: boolean;
  stackOffset?: 'none' | 'expand' | 'wiggle' | 'silhouette';
  className?: string;
}

const StackedAreaChart: React.FC<StackedAreaChartProps> = ({
  title,
  data,
  series,
  height = 400,
  showLegend = true,
  stackOffset = 'none',
  className = ''
}) => {
  const [visibleSeries, setVisibleSeries] = useState<Set<string>>(
    new Set(series.filter(s => s.visible !== false).map(s => s.key))
  );

  const toggleSeries = (seriesKey: string) => {
    const newVisible = new Set(visibleSeries);
    if (newVisible.has(seriesKey)) {
      newVisible.delete(seriesKey);
    } else {
      newVisible.add(seriesKey);
    }
    setVisibleSeries(newVisible);
  };

  const showAllSeries = () => {
    setVisibleSeries(new Set(series.map(s => s.key)));
  };

  const hideAllSeries = () => {
    setVisibleSeries(new Set());
  };

  const formatXAxisLabel = (tickItem: string) => {
    const date = new Date(tickItem);
    return date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatTooltipLabel = (label: string) => {
    return new Date(label).toLocaleString('fr-FR');
  };

  const formatTooltipValue = (value: number, name: string) => {
    const seriesInfo = series.find(s => s.name === name);
    const unit = seriesInfo?.unit || '';
    return [`${value.toLocaleString()}${unit}`, name];
  };

  const calculateTrend = (seriesKey: string) => {
    if (data.length < 2) return { direction: 'stable', percentage: 0 };
    
    const recent = data.slice(-5); // 5 derniers points
    const older = data.slice(-10, -5); // 5 points précédents
    
    if (recent.length === 0 || older.length === 0) return { direction: 'stable', percentage: 0 };
    
    const recentAvg = recent.reduce((sum, point) => sum + (Number(point[seriesKey]) || 0), 0) / recent.length;
    const olderAvg = older.reduce((sum, point) => sum + (Number(point[seriesKey]) || 0), 0) / older.length;
    
    if (olderAvg === 0) return { direction: 'stable', percentage: 0 };
    
    const percentage = ((recentAvg - olderAvg) / olderAvg) * 100;
    
    return {
      direction: percentage > 2 ? 'up' : percentage < -2 ? 'down' : 'stable',
      percentage: Math.abs(percentage)
    };
  };

  const getCurrentValue = (seriesKey: string) => {
    if (data.length === 0) return 0;
    return Number(data[data.length - 1][seriesKey]) || 0;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const total = payload.reduce((sum: number, entry: any) => sum + entry.value, 0);
      
      return (
        <div className="monitoring-tooltip">
          <p className="font-medium mb-2">{formatTooltipLabel(label)}</p>
          {stackOffset === 'expand' && (
            <p className="text-sm text-monitoring-text-secondary mb-2">
              Total: 100%
            </p>
          )}
          {stackOffset === 'none' && (
            <p className="text-sm text-monitoring-text-secondary mb-2">
              Total: {total.toLocaleString()}
            </p>
          )}
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => {
              const percentage = stackOffset === 'expand' ? entry.value : 
                               total > 0 ? (entry.value / total) * 100 : 0;
              return (
                <div key={index} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-sm">{entry.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      {stackOffset === 'expand' ? 
                        `${entry.value.toFixed(1)}%` : 
                        entry.value.toLocaleString()
                      }
                    </div>
                    {stackOffset !== 'expand' && (
                      <div className="text-xs text-monitoring-text-secondary">
                        {percentage.toFixed(1)}%
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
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
            <Button
              variant="outline"
              size="sm"
              onClick={showAllSeries}
              className="text-xs"
            >
              Tout afficher
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={hideAllSeries}
              className="text-xs"
            >
              Tout masquer
            </Button>
          </div>
        </div>
        
        {/* Résumé des séries */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
          {series.slice(0, 4).map((seriesInfo) => {
            const trend = calculateTrend(seriesInfo.key);
            const currentValue = getCurrentValue(seriesInfo.key);
            const isVisible = visibleSeries.has(seriesInfo.key);
            
            return (
              <div 
                key={seriesInfo.key}
                className={`text-center p-2 rounded-lg border transition-all ${
                  isVisible ? 'bg-monitoring-card-bg' : 'bg-monitoring-muted opacity-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1 mb-1">
                  <div 
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: seriesInfo.color }}
                  />
                  <span className="text-xs font-medium truncate">{seriesInfo.name}</span>
                </div>
                <div className="text-lg font-bold" style={{ color: seriesInfo.color }}>
                  {currentValue.toLocaleString()}{seriesInfo.unit || ''}
                </div>
                <div className="flex items-center justify-center gap-1 text-xs">
                  {trend.direction === 'up' ? (
                    <TrendingUp className="h-3 w-3 text-monitoring-success" />
                  ) : trend.direction === 'down' ? (
                    <TrendingDown className="h-3 w-3 text-monitoring-error" />
                  ) : null}
                  <span className="text-monitoring-text-secondary">
                    {trend.percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Graphique */}
          <div className="flex-1">
            <ResponsiveContainer width="100%" height={height}>
              <AreaChart data={data} stackOffset={stackOffset}>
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
                  tickFormatter={(value) => 
                    stackOffset === 'expand' ? `${value}%` : value.toLocaleString()
                  }
                />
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
                {series.map((seriesInfo) => {
                  if (!visibleSeries.has(seriesInfo.key)) return null;
                  
                  return (
                    <Area
                      key={seriesInfo.key}
                      type="monotone"
                      dataKey={seriesInfo.key}
                      stackId="1"
                      stroke={seriesInfo.color}
                      fill={seriesInfo.color}
                      fillOpacity={0.6}
                      strokeWidth={2}
                      name={seriesInfo.name}
                    />
                  );
                })}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Contrôles des séries */}
          <div className="lg:w-64">
            <h4 className="font-medium mb-3 text-monitoring-text-primary">Séries de données</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {series.map((seriesInfo) => {
                const isVisible = visibleSeries.has(seriesInfo.key);
                const currentValue = getCurrentValue(seriesInfo.key);
                const trend = calculateTrend(seriesInfo.key);
                
                return (
                  <div 
                    key={seriesInfo.key}
                    className={`flex items-center justify-between p-2 rounded-lg border transition-all cursor-pointer hover:bg-monitoring-hover ${
                      isVisible ? 'bg-monitoring-card-bg' : 'bg-monitoring-muted opacity-50'
                    }`}
                    onClick={() => toggleSeries(seriesInfo.key)}
                  >
                    <div className="flex items-center gap-2 flex-1">
                      <div 
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: seriesInfo.color }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{seriesInfo.name}</div>
                        <div className="text-xs text-monitoring-text-secondary">
                          {currentValue.toLocaleString()}{seriesInfo.unit || ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          trend.direction === 'up' ? 'text-monitoring-success border-monitoring-success' :
                          trend.direction === 'down' ? 'text-monitoring-error border-monitoring-error' :
                          'text-monitoring-text-secondary border-monitoring-border'
                        }`}
                      >
                        {trend.direction === 'up' ? '↗' : trend.direction === 'down' ? '↘' : '→'}
                        {trend.percentage.toFixed(0)}%
                      </Badge>
                      <button className="p-1 hover:bg-monitoring-border rounded">
                        {isVisible ? (
                          <Eye className="h-4 w-4 text-monitoring-text-secondary" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-monitoring-text-secondary" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StackedAreaChart;