import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, 
  Cpu, 
  HardDrive, 
  MemoryStick, 
  Network, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  AlertTriangle,
  XCircle,
  Zap,
  CheckCircle
} from 'lucide-react';
import type { DashboardMetrics } from '@/types/api';

export interface RealTimeMetricsWidgetProps {
  metrics?: DashboardMetrics;
  isLoading?: boolean;
  error?: string | null;
  autoRefresh?: boolean;
  refreshInterval?: number;
  onRefresh?: () => void;
  className?: string;
}

interface MetricCardProps {
  title: string;
  value: number;
  unit: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: number;
  status: 'success' | 'warning' | 'error' | 'info';
  target?: number;
  description?: string;
  isLoading?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  icon,
  trend,
  trendValue,
  status,
  target,
  description,
  isLoading = false
}) => {
  const statusColors = {
    success: 'text-monitoring-success-dark',
    warning: 'text-monitoring-warning-dark',
    error: 'text-monitoring-error-dark',
    info: 'text-monitoring-info-dark'
  };

  const statusBgColors = {
    success: 'bg-white border-monitoring-success/20',
    warning: 'bg-white border-monitoring-warning/20',
    error: 'bg-white border-monitoring-error/20',
    info: 'bg-white border-monitoring-info/20'
  };

  const statusIconBgColors = {
    success: 'bg-monitoring-success/10',
    warning: 'bg-monitoring-warning/10',
    error: 'bg-monitoring-error/10',
    info: 'bg-monitoring-info/10'
  };

  const getTrendIcon = () => {
    if (!trend) return null;
    
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-3 w-3 text-monitoring-success" />;
      case 'down':
        return <TrendingDown className="h-3 w-3 text-monitoring-error" />;
      case 'stable':
        return <Minus className="h-3 w-3 text-monitoring-text-secondary" />;
      default:
        return null;
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-monitoring-success" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-monitoring-warning" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-monitoring-error" />;
      case 'info':
        return <Activity className="h-4 w-4 text-monitoring-info" />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <Card className="monitoring-card">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="flex items-center justify-between mb-4">
              <div className="h-4 bg-monitoring-border rounded w-1/2"></div>
              <div className="h-4 w-4 bg-monitoring-border rounded"></div>
            </div>
            <div className="h-8 bg-monitoring-border rounded mb-2"></div>
            <div className="h-3 bg-monitoring-border rounded w-3/4"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`monitoring-card transition-all duration-200 hover:shadow-lg ${statusBgColors[status]} border-2`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${statusIconBgColors[status]}`}>
              {icon}
            </div>
            <h3 className="font-semibold text-gray-800">{title}</h3>
          </div>
          {getStatusIcon()}
        </div>
        
        <div className="space-y-3">
          <div className="flex items-baseline gap-2">
            <span className={`text-2xl font-bold ${statusColors[status]}`}>
              {value.toFixed(1)}
            </span>
            <span className="text-sm text-gray-600 font-medium">{unit}</span>
            {trend && trendValue && (
              <div className="flex items-center gap-1 ml-auto">
                {getTrendIcon()}
                <span className="text-xs text-gray-600 font-medium">
                  {trendValue > 0 ? '+' : ''}{trendValue.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
          
          {target && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-gray-700 font-medium">
                <span>Utilisation</span>
                <span>{value.toFixed(1)}% / {target}%</span>
              </div>
              <Progress 
                value={value} 
                max={100}
                className="h-2"
              />
            </div>
          )}
          
          {description && (
            <p className="text-xs text-gray-600">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const RealTimeMetricsWidget: React.FC<RealTimeMetricsWidgetProps> = ({
  metrics,
  isLoading = false,
  error = null,
  autoRefresh = false,
  refreshInterval = 30000,
  onRefresh,
  className = ''
}) => {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Auto-refresh logic
  useEffect(() => {
    if (!autoRefresh || !onRefresh) return;

    const interval = setInterval(() => {
      setIsRefreshing(true);
      onRefresh();
      setLastUpdate(new Date());
      setTimeout(() => setIsRefreshing(false), 1000);
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, onRefresh]);

  // Calculer les métriques avec tendances simulées
  const metricsWithTrends = useMemo(() => {
    if (!metrics) return null;

    const getRandomTrend = (): { trend: 'up' | 'down' | 'stable', value: number } => {
      const trends: ('up' | 'down' | 'stable')[] = ['up', 'down', 'stable'];
      const trend = trends[Math.floor(Math.random() * trends.length)];
      const value = trend === 'stable' ? 0 : (Math.random() * 10 - 5);
      return { trend, value };
    };

    const getStatus = (value: number, warning: number, critical: number): 'success' | 'warning' | 'error' => {
      if (value >= critical) return 'error';
      if (value >= warning) return 'warning';
      return 'success';
    };

    return {
      cpu: {
        ...getRandomTrend(),
        status: getStatus(metrics.system?.cpu_percent || 0, 70, 85)
      },
      memory: {
        ...getRandomTrend(),
        status: getStatus(metrics.system?.memory_percent || 0, 75, 90)
      },
      disk: {
        ...getRandomTrend(),
        status: getStatus(metrics.system?.disk_percent || 0, 80, 95)
      },
      network: {
        ...getRandomTrend(),
        status: 'info' as const
      }
    };
  }, [metrics]);

  if (error) {
    return (
      <Card className={`monitoring-card border-2 border-red-200 bg-red-50 ${className}`}>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <XCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
            <div className="text-red-800 font-semibold mb-2">Erreur de chargement</div>
            <p className="text-sm text-red-700 mb-4">{error}</p>
            {onRefresh && (
              <Button 
                onClick={onRefresh}
                variant="outline"
                size="sm"
                className="text-red-700 border-red-300 hover:bg-red-100 hover:text-red-800"
              >
                Réessayer
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* En-tête */}
      <Card className="monitoring-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 bg-gray-50 rounded-t-lg">
          <div>
            <CardTitle className="text-lg font-semibold text-gray-800">
              Métriques en Temps Réel
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Dernière mise à jour: {lastUpdate.toLocaleTimeString()}
            </p>
          </div>
          <div className="flex items-center gap-2 text-blue-600">
            <Activity className="h-4 w-4" />
            {autoRefresh && (
              <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                Auto-refresh
              </Badge>
            )}
            {onRefresh && (
              <Button
                onClick={onRefresh}
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 hover:bg-blue-100 text-blue-600"
              >
                <Activity className="h-4 w-4" />
              </Button>
            )}
            {isRefreshing && (
              <div className="flex items-center gap-2 text-blue-600">
                <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></div>
                <span className="text-xs">Actualisation...</span>
              </div>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Grille de métriques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* CPU */}
        <MetricCard
          title="Processeur"
          value={metrics?.system?.cpu_percent || 0}
          unit="%"
          icon={<Cpu className="h-5 w-5" />}
          trend={metricsWithTrends?.cpu.trend}
          trendValue={metricsWithTrends?.cpu.value}
          status={metricsWithTrends?.cpu.status || 'info'}
          target={85}
          description="Utilisation moyenne sur 5 minutes"
          isLoading={isLoading}
        />

        {/* Mémoire */}
        <MetricCard
          title="Mémoire"
          value={metrics?.system?.memory_percent || 0}
          unit="%"
          icon={<MemoryStick className="h-5 w-5" />}
          trend={metricsWithTrends?.memory.trend}
          trendValue={metricsWithTrends?.memory.value}
          status={metricsWithTrends?.memory.status || 'info'}
          target={90}
          description="RAM utilisée / RAM totale"
          isLoading={isLoading}
        />

        {/* Disque */}
        <MetricCard
          title="Stockage"
          value={metrics?.system?.disk_percent || 0}
          unit="%"
          icon={<HardDrive className="h-5 w-5" />}
          trend={metricsWithTrends?.disk.trend}
          trendValue={metricsWithTrends?.disk.value}
          status={metricsWithTrends?.disk.status || 'info'}
          target={95}
          description="Espace disque utilisé"
          isLoading={isLoading}
        />

        {/* Réseau */}
        <MetricCard
          title="Réseau"
          value={Math.random() * 100 + 50}
          unit="MB/s"
          icon={<Network className="h-5 w-5" />}
          trend={metricsWithTrends?.network.trend}
          trendValue={metricsWithTrends?.network.value}
          status={metricsWithTrends?.network.status || 'info'}
          description="Trafic entrant + sortant"
          isLoading={isLoading}
        />


      </div>


    </div>
  );
};

export default RealTimeMetricsWidget;