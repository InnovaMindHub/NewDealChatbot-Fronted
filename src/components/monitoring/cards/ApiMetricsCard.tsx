import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { 
  BarChart3, 
  Zap, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  Activity
} from 'lucide-react';

interface ApiMetrics {
  total_requests?: number;
  requests_per_minute?: number;
  average_response_time?: number;
  error_rate?: number;
}

export interface ApiMetricsCardProps {
  metrics?: ApiMetrics;
}

export const ApiMetricsCard: React.FC<ApiMetricsCardProps> = ({ metrics }) => {
  if (!metrics) return null;

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toLocaleString();
  };

  const getResponseTimeStatus = (time: number) => {
    if (time >= 2000) return { status: 'slow', color: 'red', label: 'Lent' };
    if (time >= 1000) return { status: 'moderate', color: 'orange', label: 'Modéré' };
    if (time >= 500) return { status: 'good', color: 'yellow', label: 'Bon' };
    return { status: 'excellent', color: 'green', label: 'Excellent' };
  };

  const getErrorRateStatus = (rate: number) => {
    const percentage = rate * 100;
    if (percentage >= 5) return { status: 'critical', color: 'red', label: 'Critique' };
    if (percentage >= 2) return { status: 'warning', color: 'orange', label: 'Attention' };
    if (percentage >= 1) return { status: 'moderate', color: 'yellow', label: 'Modéré' };
    return { status: 'excellent', color: 'green', label: 'Excellent' };
  };

  const getRequestsStatus = (rpm: number) => {
    if (rpm >= 100) return { status: 'high', color: 'blue', label: 'Élevé' };
    if (rpm >= 50) return { status: 'moderate', color: 'green', label: 'Modéré' };
    if (rpm >= 10) return { status: 'low', color: 'yellow', label: 'Faible' };
    return { status: 'very-low', color: 'gray', label: 'Très faible' };
  };

  const responseTimeStatus = getResponseTimeStatus(metrics.average_response_time || 0);
  const errorRateStatus = getErrorRateStatus(metrics.error_rate || 0);
  const requestsStatus = getRequestsStatus(metrics.requests_per_minute || 0);

  return (
    <Card className="h-full monitoring-card hover:shadow-lg transition-all duration-300 hover:scale-[1.02]" role="region" aria-label="Métriques API">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 monitoring-text-high-contrast">
          <div className="p-2 bg-orange-50 rounded-lg">
            <BarChart3 className="h-5 w-5 text-orange-600 monitoring-icon-pulse" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <span>Métriques API</span>
            <div className="flex gap-1 mt-1">
              <Badge 
                variant="outline" 
                className={`text-xs ${
                  errorRateStatus.color === 'red' ? 'border-red-200 text-red-700' :
                  errorRateStatus.color === 'orange' ? 'border-orange-200 text-orange-700' :
                  errorRateStatus.color === 'yellow' ? 'border-yellow-200 text-yellow-700' :
                  'border-green-200 text-green-700'
                }`}
              >
                <AlertTriangle className="h-3 w-3 mr-1" />
                {errorRateStatus.label}
              </Badge>
              <Badge 
                variant="outline" 
                className={`text-xs ${
                  responseTimeStatus.color === 'red' ? 'border-red-200 text-red-700' :
                  responseTimeStatus.color === 'orange' ? 'border-orange-200 text-orange-700' :
                  responseTimeStatus.color === 'yellow' ? 'border-yellow-200 text-yellow-700' :
                  'border-green-200 text-green-700'
                }`}
              >
                <Clock className="h-3 w-3 mr-1" />
                {responseTimeStatus.label}
              </Badge>
            </div>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Total Requests */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4" role="group" aria-labelledby="total-requests-label">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <span id="total-requests-label" className="text-sm font-medium text-blue-900 monitoring-readable-text">Total Requests</span>
            </div>
            <Badge className="bg-blue-100 text-blue-800 border-blue-200">
              <TrendingUp className="h-3 w-3 mr-1" aria-hidden="true" />
              Actif
            </Badge>
          </div>
          <div className="text-2xl font-bold text-blue-900 monitoring-number-counter" aria-describedby="total-requests-label">
            {formatNumber(metrics.total_requests || 0)}
          </div>
          <div className="text-xs text-blue-700 mt-1">
            Requêtes traitées au total
          </div>
        </div>

        {/* Requests per Minute */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" role="group" aria-labelledby="requests-per-minute-label">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded shadow-sm">
              <Activity className="h-4 w-4 text-gray-600" aria-hidden="true" />
            </div>
            <div>
              <div id="requests-per-minute-label" className="text-sm font-medium text-gray-900 monitoring-readable-text">Req/min</div>
              <div className="text-xs text-gray-600">Taux actuel</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-gray-900 monitoring-number-counter" aria-describedby="requests-per-minute-label">
            {metrics.requests_per_minute || 0}
          </div>
            <Badge 
              variant="outline" 
              className={`text-xs ${
                requestsStatus.color === 'blue' ? 'border-blue-200 text-blue-700' :
                requestsStatus.color === 'green' ? 'border-green-200 text-green-700' :
                requestsStatus.color === 'yellow' ? 'border-yellow-200 text-yellow-700' :
                'border-gray-200 text-gray-700'
              }`}
            >
              {requestsStatus.label}
            </Badge>
          </div>
        </div>

        {/* Average Response Time */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" role="group" aria-labelledby="response-time-label">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded shadow-sm">
              <Clock className="h-4 w-4 text-gray-600" aria-hidden="true" />
            </div>
            <div>
              <div id="response-time-label" className="text-sm font-medium text-gray-900 monitoring-readable-text">Temps de réponse</div>
              <div className="text-xs text-gray-600">Moyenne</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-gray-900 monitoring-number-counter" aria-describedby="response-time-label">
            {metrics.average_response_time || 0}ms
          </div>
            <Badge 
              variant="outline" 
              className={`text-xs ${
                responseTimeStatus.color === 'red' ? 'bg-red-50 border-red-200 text-red-700' :
                responseTimeStatus.color === 'orange' ? 'bg-orange-50 border-orange-200 text-orange-700' :
                responseTimeStatus.color === 'yellow' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
                'bg-green-50 border-green-200 text-green-700'
              }`}
            >
              {responseTimeStatus.label}
            </Badge>
          </div>
        </div>

        {/* Error Rate */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" role="group" aria-labelledby="error-rate-label">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded shadow-sm">
              <AlertTriangle className="h-4 w-4 text-gray-600" aria-hidden="true" />
            </div>
            <div>
              <div id="error-rate-label" className="text-sm font-medium text-gray-900 monitoring-readable-text">Taux d'erreur</div>
              <div className="text-xs text-gray-600">Pourcentage</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-gray-900 monitoring-number-counter" aria-describedby="error-rate-label">
            {((metrics.error_rate || 0) * 100).toFixed(2)}%
          </div>
            <Badge 
              variant="outline" 
              className={`text-xs ${
                errorRateStatus.color === 'red' ? 'bg-red-50 border-red-200 text-red-700' :
                errorRateStatus.color === 'orange' ? 'bg-orange-50 border-orange-200 text-orange-700' :
                errorRateStatus.color === 'yellow' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
                'bg-green-50 border-green-200 text-green-700'
              }`}
            >
              {errorRateStatus.label}
            </Badge>
          </div>
        </div>

        {/* Performance Indicator */}
        <div className="pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Performance globale</span>
            <div className="flex items-center gap-2">
              {(metrics.error_rate || 0) < 0.01 && (metrics.average_response_time || 0) < 500 ? (
                <Badge className="bg-green-100 text-green-800 border-green-200">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Excellente
                </Badge>
              ) : (metrics.error_rate || 0) < 0.05 && (metrics.average_response_time || 0) < 1000 ? (
                <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                  Bonne
                </Badge>
              ) : (
                <Badge className="bg-red-100 text-red-800 border-red-200">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  À améliorer
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ApiMetricsCard;