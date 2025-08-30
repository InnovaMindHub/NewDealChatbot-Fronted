import React from 'react';
import { Card, CardContent } from '../../ui/card';
import { Badge } from '../../ui/badge';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Cpu,
  HardDrive,
  Database
} from 'lucide-react';
import { DashboardMetrics } from '../../../types/api';

export interface MetricsOverviewProps {
  metrics: DashboardMetrics;
}

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: number;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'orange' | 'red' | 'purple';
  description?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  trend,
  trendValue,
  icon,
  color,
  description
}) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200'
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-3 w-3" />;
      case 'down':
        return <TrendingDown className="h-3 w-3" />;
      default:
        return <Minus className="h-3 w-3" />;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <Card className={`border-l-4 ${colorClasses[color]} monitoring-card hover:shadow-lg transition-all duration-300 hover:scale-[1.02]`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className={`p-2 rounded-lg monitoring-icon-glow ${colorClasses[color]}`}>
            {icon}
          </div>
          {trend && trendValue !== undefined && (
            <Badge variant="outline" className={`gap-1 ${getTrendColor()}`}>
              {getTrendIcon()}
              {Math.abs(trendValue)}%
            </Badge>
          )}
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-gray-900 monitoring-number-counter">{value}</span>
            {unit && <span className="text-sm text-gray-500">{unit}</span>}
          </div>
          {description && (
            <p className="text-xs text-gray-500">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export const MetricsOverview: React.FC<MetricsOverviewProps> = ({ metrics }) => {


  const getHealthStatus = () => {
    const cpuUsage = metrics.system?.cpu_percent || 0;
    const memoryUsage = metrics.system?.memory_percent || 0;

    if (cpuUsage > 80 || memoryUsage > 85) {
      return { status: 'critical', color: 'red' as const };
    } else if (cpuUsage > 60 || memoryUsage > 70) {
      return { status: 'warning', color: 'orange' as const };
    }
    return { status: 'healthy', color: 'green' as const };
  };

  const healthStatus = getHealthStatus();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Vue d'ensemble</h3>
        <Badge className={`${healthStatus.color === 'green' ? 'bg-green-100 text-green-800' : 
                          healthStatus.color === 'orange' ? 'bg-orange-100 text-orange-800' : 
                          'bg-red-100 text-red-800'}`}>
          {healthStatus.status === 'healthy' ? 'Système Sain' :
           healthStatus.status === 'warning' ? 'Attention' : 'Critique'}
        </Badge>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-4 monitoring-fade-in">
        {/* CPU Usage */}
        <MetricCard
          title="CPU Usage"
          value={metrics.system?.cpu_percent?.toFixed(1) || '0'}
          unit="%"
          icon={<Cpu className="h-4 w-4" />}
          color={metrics.system?.cpu_percent > 80 ? 'red' : metrics.system?.cpu_percent > 60 ? 'orange' : 'green'}
          description="Utilisation processeur"
        />

        {/* Memory Usage */}
        <MetricCard
          title="Memory"
          value={metrics.system?.memory_percent?.toFixed(1) || '0'}
          unit="%"
          icon={<HardDrive className="h-4 w-4" />}
          color={metrics.system?.memory_percent > 85 ? 'red' : metrics.system?.memory_percent > 70 ? 'orange' : 'green'}
          description="Utilisation mémoire"
        />

        {/* Disk Usage */}
        <MetricCard
          title="Disk"
          value={metrics.system?.disk_percent?.toFixed(1) || '0'}
          unit="%"
          icon={<Database className="h-4 w-4" />}
          color={metrics.system?.disk_percent > 90 ? 'red' : metrics.system?.disk_percent > 75 ? 'orange' : 'green'}
          description="Utilisation disque"
        />
      </div>
    </div>
  );
};

export default MetricsOverview;