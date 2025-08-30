import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';

import { 
  Activity, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  HelpCircle,
  Clock,
  Database,
  Server,
  Wifi,
  Brain
} from 'lucide-react';
import { DashboardHealthSummary } from '../../../types/api';

export interface HealthSummaryCardProps {
  health: DashboardHealthSummary;
}

export const HealthSummaryCard: React.FC<HealthSummaryCardProps> = ({ health }) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'critical':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <HelpCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'border-l-green-500 bg-green-50';
      case 'warning':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'critical':
        return 'border-l-red-500 bg-red-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  const getComponentIcon = (component: string) => {
    switch (component.toLowerCase()) {
      case 'database':
        return <Database className="h-4 w-4" />;
      case 'redis':
        return <Server className="h-4 w-4" />;
      case 'api_endpoints':
      case 'api':
        return <Wifi className="h-4 w-4" />;
      case 'ai_models':
      case 'models':
        return <Brain className="h-4 w-4" />;
      case 'system_resources':
      case 'system':
        return <Activity className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getOverallStatusBadge = () => {
    switch (health.status) {
      case 'healthy':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Système Sain
          </Badge>
        );
      case 'warning':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Attention Requise
          </Badge>
        );
      case 'critical':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Problème Critique
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-100 text-gray-800 border-gray-200">
            <HelpCircle className="h-3 w-3 mr-1" />
            État Inconnu
          </Badge>
        );
    }
  };

  const formatValue = (key: string, value: any) => {
    if (typeof value === 'number') {
      if (key.includes('time') || key.includes('latency')) {
        return `${value}ms`;
      } else if (key.includes('space') || key.includes('size')) {
        return `${(value / 1024 / 1024 / 1024).toFixed(1)}GB`;
      } else if (key.includes('memory') || key.includes('usage')) {
        return `${value.toFixed(1)}%`;
      }
      return value.toString();
    }
    return value;
  };

  return (
    <Card className={`border-l-4 ${getStatusColor(health.status)} hover:shadow-lg transition-all duration-200 monitoring-card`} role="region" aria-label="État de santé du système">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 monitoring-text-high-contrast">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Activity className="h-5 w-5 text-gray-700" aria-hidden="true" />
            </div>
            État de Santé du Système
          </CardTitle>
          {getOverallStatusBadge()}
        </div>
        <CardDescription className="flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Dernière mise à jour: {health.timestamp ? new Date(health.timestamp).toLocaleString() : 'N/A'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Components Status */}
        {health.components && (
          <section className="space-y-4" aria-labelledby="components-heading">
            <h4 id="components-heading" className="font-medium text-gray-900 flex items-center gap-2 monitoring-readable-text">
              <Server className="h-4 w-4" aria-hidden="true" />
              Composants du Système
            </h4>
            <div className="monitoring-grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(health.components).map(([component, data]) => (
                <div 
                  key={component} 
                  className={`p-4 border rounded-lg transition-all duration-200 hover:shadow-md ${
                    data.status === 'healthy' ? 'border-green-200 bg-green-50' :
                    data.status === 'warning' ? 'border-yellow-200 bg-yellow-50' :
                    'border-red-200 bg-red-50'
                  }`}
                  role="group"
                  aria-labelledby={`component-${component}-label`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span aria-hidden="true">{getComponentIcon(component)}</span>
                      <h5 id={`component-${component}-label`} className="font-medium capitalize text-gray-900 monitoring-readable-text">
                        {component.replace('_', ' ')}
                      </h5>
                    </div>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(data.status)}
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          data.status === 'healthy' ? 'border-green-200 text-green-800' :
                          data.status === 'warning' ? 'border-yellow-200 text-yellow-800' :
                          'border-red-200 text-red-800'
                        }`}
                      >
                        {data.status}
                      </Badge>
                    </div>
                  </div>
                  
                  {/* Component Details */}
                  <div className="space-y-2">
                    {Object.entries(data)
                      .filter(([key]) => key !== 'status')
                      .map(([key, value]) => (
                        <div key={key} className="flex justify-between items-center text-sm">
                          <span className="text-gray-600 capitalize">
                            {key.replace('_', ' ')}
                          </span>
                          <span className="font-medium text-gray-900">
                            {formatValue(key, value)}
                          </span>
                        </div>
                      ))
                    }
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}



        {/* System Summary */}
        <div className="pt-4 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="text-lg font-bold text-gray-900">
                {health.components ? Object.keys(health.components).length : 0}
              </div>
              <div className="text-xs text-gray-600">Composants surveillés</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="text-lg font-bold text-green-600">
                {health.components ? 
                  Object.values(health.components).filter(c => c.status === 'healthy').length : 0
                }
              </div>
              <div className="text-xs text-gray-600">Composants sains</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="text-lg font-bold text-red-600">
                {health.components ? 
                  Object.values(health.components).filter(c => c.status === 'critical').length : 0
                }
              </div>
              <div className="text-xs text-gray-600">Problèmes critiques</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HealthSummaryCard;