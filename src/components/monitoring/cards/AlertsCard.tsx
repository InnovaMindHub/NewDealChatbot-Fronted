import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Alert, AlertDescription } from '../../ui/alert';
import { 
  AlertTriangle, 
  XCircle, 
  Info, 
  Clock,
  Filter,
  ChevronDown,
  ChevronUp,
  Bell,
  BellOff,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react';
import { DashboardAlertsResponse } from '../../../types/api';

export interface AlertsCardProps {
  alerts: DashboardAlertsResponse;
  onRefresh?: () => void;
}

type AlertLevel = 'error' | 'warning' | 'info';
type AlertFilter = 'all' | AlertLevel;

export const AlertsCard: React.FC<AlertsCardProps> = ({ alerts, onRefresh }) => {
  const [filter, setFilter] = useState<AlertFilter>('all');
  const [expandedAlerts, setExpandedAlerts] = useState<Set<number>>(new Set());
  const [hiddenAlerts, setHiddenAlerts] = useState<Set<number>>(new Set());

  const getLevelIcon = (level: string) => {
    switch (level.toLowerCase()) {
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'info':
        return <Info className="h-4 w-4 text-blue-600" />;
      default:
        return <Info className="h-4 w-4 text-gray-600" />;
    }
  };

  const getLevelBadge = (level: string) => {
    switch (level.toLowerCase()) {
      case 'error':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Erreur
          </Badge>
        );
      case 'warning':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Avertissement
          </Badge>
        );
      case 'info':
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
            <Info className="h-3 w-3 mr-1" />
            Information
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-100 text-gray-800 border-gray-200">
            {level}
          </Badge>
        );
    }
  };

  const getLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'error':
        return 'border-l-red-500 bg-red-50';
      case 'warning':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'info':
        return 'border-l-blue-500 bg-blue-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };



  const toggleExpanded = (index: number) => {
    const newExpanded = new Set(expandedAlerts);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedAlerts(newExpanded);
  };

  const toggleHidden = (index: number) => {
    const newHidden = new Set(hiddenAlerts);
    if (newHidden.has(index)) {
      newHidden.delete(index);
    } else {
      newHidden.add(index);
    }
    setHiddenAlerts(newHidden);
  };

  const filteredAlerts = alerts.alerts?.filter(alert => {
    if (hiddenAlerts.has(alerts.alerts.indexOf(alert))) return false;
    if (filter === 'all') return true;
    return alert.level.toLowerCase() === filter;
  }) || [];

  const alertCounts = {
    total: alerts.alerts?.length || 0,
    error: alerts.alerts?.filter(a => a.level.toLowerCase() === 'error').length || 0,
    warning: alerts.alerts?.filter(a => a.level.toLowerCase() === 'warning').length || 0,
    info: alerts.alerts?.filter(a => a.level.toLowerCase() === 'info').length || 0
  };

  return (
    <Card className="h-full monitoring-card hover:shadow-lg transition-all duration-300 hover:scale-[1.02]" role="region" aria-label="Alertes système">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 monitoring-text-high-contrast">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Bell className="h-5 w-5 text-gray-700 monitoring-icon-pulse" aria-hidden="true" />
            </div>
            Alertes Système
            {alertCounts.total > 0 && (
              <Badge variant="outline" className="ml-2 monitoring-badge-pulse">
                {alertCounts.total}
              </Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              className="h-8"
            >
              <Bell className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <CardDescription className="flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Dernière mise à jour: {alerts.timestamp ? new Date(alerts.timestamp).toLocaleString() : 'N/A'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Alert Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 bg-gray-50 rounded-lg text-center">
            <div className="text-lg font-bold text-gray-900">{alertCounts.total}</div>
            <div className="text-xs text-gray-600">Total</div>
          </div>
          <div className="p-3 bg-red-50 rounded-lg text-center">
            <div className="text-lg font-bold text-red-600">{alertCounts.error}</div>
            <div className="text-xs text-gray-600">Erreurs</div>
          </div>
          <div className="p-3 bg-yellow-50 rounded-lg text-center">
            <div className="text-lg font-bold text-yellow-600">{alertCounts.warning}</div>
            <div className="text-xs text-gray-600">Avertissements</div>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg text-center">
            <div className="text-lg font-bold text-blue-600">{alertCounts.info}</div>
            <div className="text-xs text-gray-600">Informations</div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-gray-600" />
          <span className="text-sm text-gray-600">Filtrer:</span>
          {(['all', 'error', 'warning', 'info'] as AlertFilter[]).map((filterType) => (
            <Button
              key={filterType}
              variant={filter === filterType ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(filterType)}
              className="h-7 text-xs"
              aria-pressed={filter === filterType}
              aria-label={`Filtrer par ${filterType === 'all' ? 'toutes les alertes' : 
                         filterType === 'error' ? 'alertes d\'erreur' :
                         filterType === 'warning' ? 'avertissements' : 'informations'} (${filterType === 'all' ? alertCounts.total :
                         filterType === 'error' ? alertCounts.error :
                         filterType === 'warning' ? alertCounts.warning : alertCounts.info})`}
            >
              {filterType === 'all' ? 'Toutes' : 
               filterType === 'error' ? 'Erreurs' :
               filterType === 'warning' ? 'Avertissements' : 'Informations'}
              {filterType !== 'all' && (
                <Badge variant="secondary" className="ml-1 h-4 text-xs">
                  {filterType === 'error' ? alertCounts.error :
                   filterType === 'warning' ? alertCounts.warning : alertCounts.info}
                </Badge>
              )}
            </Button>
          ))}
        </div>

        {/* Alerts List */}
        <div className="space-y-3">
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-8">
              <BellOff className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">
                {alerts.alerts?.length === 0 ? 
                  'Aucune alerte système détectée' : 
                  'Aucune alerte correspondant au filtre sélectionné'
                }
              </p>
            </div>
          ) : (
            filteredAlerts.map((alert, index) => {
              const originalIndex = alerts.alerts?.indexOf(alert) || index;
              const isExpanded = expandedAlerts.has(originalIndex);
              const isHidden = hiddenAlerts.has(originalIndex);
              
              return (
                <div 
                  key={originalIndex}
                  className={`border-l-4 rounded-lg p-4 transition-all duration-300 hover:shadow-md monitoring-slide-in monitoring-card ${
                    getLevelColor(alert.level)
                  }`}
                  style={{ animationDelay: `${index * 100}ms` }}
                  role="alert"
                  aria-label={`Alerte ${alert.level}: ${alert.component}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getLevelIcon(alert.level)}
                        <h4 className="font-medium text-gray-900">{alert.component}</h4>
                        {getLevelBadge(alert.level)}
                      </div>
                      
                      <p className="text-sm text-gray-700 mb-3">
                        {isExpanded ? alert.message : 
                         `${alert.message.substring(0, 100)}${alert.message.length > 100 ? '...' : ''}`
                        }
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <span>Niveau: {alert.level}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>Composant: {alert.component}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1 ml-4">
                      {alert.message.length > 100 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleExpanded(originalIndex)}
                          className="h-8 w-8 p-0"
                          aria-label={isExpanded ? 'Réduire les détails' : 'Afficher plus de détails'}
                          aria-expanded={isExpanded}
                        >
                          {isExpanded ? 
                            <ChevronUp className="h-4 w-4" aria-hidden="true" /> : 
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          }
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleHidden(originalIndex)}
                        className="h-8 w-8 p-0"
                        aria-label={isHidden ? 'Afficher cette alerte' : 'Masquer cette alerte'}
                        aria-pressed={isHidden}
                      >
                        {isHidden ? 
                          <EyeOff className="h-4 w-4" aria-hidden="true" /> : 
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        }
                      </Button>
                    </div>
                  </div>
                  

                </div>
              );
            })
          )}
        </div>

        {/* Hidden Alerts Notice */}
        {hiddenAlerts.size > 0 && (
          <Alert className="border-gray-200 bg-gray-50">
            <EyeOff className="h-4 w-4" />
            <AlertDescription>
              {hiddenAlerts.size} alerte(s) masquée(s). 
              <Button 
                variant="link" 
                className="p-0 h-auto text-blue-600"
                onClick={() => setHiddenAlerts(new Set())}
              >
                Tout afficher
              </Button>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

export default AlertsCard;