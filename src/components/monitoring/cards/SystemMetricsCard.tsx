import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Progress } from '../../ui/progress';
import { Badge } from '../../ui/badge';
import { 
  Cpu, 
  HardDrive, 
  TrendingUp,
  TrendingDown,
  AlertTriangle
} from 'lucide-react';

interface SystemMetrics {
  cpu_percent?: number;
  memory_percent?: number;
  memory_used_gb?: number;
  memory_total_gb?: number;
  disk_percent?: number;
  disk_used_gb?: number;
  disk_total_gb?: number;
}

export interface SystemMetricsCardProps {
  metrics?: SystemMetrics;
}

export const SystemMetricsCard: React.FC<SystemMetricsCardProps> = ({ metrics }) => {
  if (!metrics) return null;

  const getUsageColor = (usage: number) => {
    if (usage >= 90) return 'bg-red-500';
    if (usage >= 75) return 'bg-orange-500';
    if (usage >= 50) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getUsageStatus = (usage: number, type: string) => {
    if (usage >= 90) return { status: 'critical', color: 'red', icon: <AlertTriangle className="h-3 w-3" /> };
    if (usage >= 75) return { status: 'warning', color: 'orange', icon: <TrendingUp className="h-3 w-3" /> };
    return { status: 'normal', color: 'green', icon: <TrendingDown className="h-3 w-3" /> };
  };

  const cpuStatus = getUsageStatus(metrics.cpu_percent || 0, 'CPU');
  const memoryStatus = getUsageStatus(metrics.memory_percent || 0, 'Memory');
  const diskStatus = getUsageStatus(metrics.disk_percent || 0, 'Disk');

  return (
    <Card className="h-full monitoring-card hover:shadow-lg transition-all duration-300 hover:scale-[1.02]" role="region" aria-label="Métriques système">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 monitoring-text-high-contrast">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Cpu className="h-5 w-5 text-blue-600 monitoring-icon-pulse" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <span>Métriques Système</span>
            <div className="flex gap-1 mt-1">
              <Badge 
                variant="outline" 
                className={`text-xs ${
                  cpuStatus.color === 'red' ? 'border-red-200 text-red-700' :
                  cpuStatus.color === 'orange' ? 'border-orange-200 text-orange-700' :
                  'border-green-200 text-green-700'
                }`}
              >
                {cpuStatus.icon}
                CPU
              </Badge>
              <Badge 
                variant="outline" 
                className={`text-xs ${
                  memoryStatus.color === 'red' ? 'border-red-200 text-red-700' :
                  memoryStatus.color === 'orange' ? 'border-orange-200 text-orange-700' :
                  'border-green-200 text-green-700'
                }`}
              >
                {memoryStatus.icon}
                RAM
              </Badge>
            </div>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* CPU Usage */}
        <div className="space-y-2" role="group" aria-labelledby="cpu-usage-label">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-gray-600" aria-hidden="true" />
              <span id="cpu-usage-label" className="text-sm font-medium monitoring-readable-text">CPU Usage</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">
                {metrics.cpu_percent?.toFixed(1) || '0.0'}%
              </span>
              <Badge 
                variant="outline" 
                className={`text-xs ${
                  cpuStatus.color === 'red' ? 'bg-red-50 border-red-200 text-red-700' :
                  cpuStatus.color === 'orange' ? 'bg-orange-50 border-orange-200 text-orange-700' :
                  'bg-green-50 border-green-200 text-green-700'
                }`}
              >
                {cpuStatus.status}
              </Badge>
            </div>
          </div>
          <Progress 
            value={metrics.cpu_percent || 0} 
            className="h-3 monitoring-progress-animated"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Memory Usage */}
        <div className="space-y-2" role="group" aria-labelledby="memory-usage-label">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-gray-600" aria-hidden="true" />
              <span id="memory-usage-label" className="text-sm font-medium monitoring-readable-text">Memory Usage</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">
                {metrics.memory_percent?.toFixed(1) || '0.0'}%
                {metrics.memory_used_gb && metrics.memory_total_gb && (
                  <span className="text-xs text-gray-500 ml-1">
                    ({metrics.memory_used_gb.toFixed(1)}/{metrics.memory_total_gb.toFixed(1)} GB)
                  </span>
                )}
              </span>
              <Badge 
                variant="outline" 
                className={`text-xs ${
                  memoryStatus.color === 'red' ? 'bg-red-50 border-red-200 text-red-700' :
                  memoryStatus.color === 'orange' ? 'bg-orange-50 border-orange-200 text-orange-700' :
                  'bg-green-50 border-green-200 text-green-700'
                }`}
              >
                {memoryStatus.status}
              </Badge>
            </div>
          </div>
          <Progress 
            value={metrics.memory_percent || 0} 
            className="h-3 monitoring-progress-animated"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Disk Usage */}
        <div className="space-y-2" role="group" aria-labelledby="disk-usage-label">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-gray-600" aria-hidden="true" />
              <span id="disk-usage-label" className="text-sm font-medium monitoring-readable-text">Disk Usage</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">
                {metrics.disk_percent?.toFixed(1) || '0.0'}%
                {metrics.disk_used_gb && metrics.disk_total_gb && (
                  <span className="text-xs text-gray-500 ml-1">
                    ({metrics.disk_used_gb.toFixed(1)}/{metrics.disk_total_gb.toFixed(1)} GB)
                  </span>
                )}
              </span>
              <Badge 
                variant="outline" 
                className={`text-xs ${
                  diskStatus.color === 'red' ? 'bg-red-50 border-red-200 text-red-700' :
                  diskStatus.color === 'orange' ? 'bg-orange-50 border-orange-200 text-orange-700' :
                  'bg-green-50 border-green-200 text-green-700'
                }`}
              >
                {diskStatus.status}
              </Badge>
            </div>
          </div>
          <Progress 
            value={metrics.disk_percent || 0} 
            className="h-3 monitoring-progress-animated"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>


      </CardContent>
    </Card>
  );
};

export default SystemMetricsCard;