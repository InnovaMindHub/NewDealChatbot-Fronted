import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Activity,
  AlertCircle,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Minus,
  Loader2,
  BarChart3,
  Zap,
  Settings
} from 'lucide-react';
import { DashboardMetrics, DashboardAlertsResponse, DashboardHealthSummary } from '../../types/api';
import {
  SystemMetricsCard,
  HealthSummaryCard,
  AlertsCard
} from './cards';
import { MetricsOverview } from './overview';
import {
  LoadingState,
  ErrorState,
  EmptyState
} from './states';
import AdvancedMetricsOverview from './overview/AdvancedMetricsOverview';
import RealTimeMetricsWidget from './widgets/RealTimeMetricsWidget';
import { SimpleTabTransition, AnimatedBadge } from './animations';

export interface MonitoringDashboardProps {
  dashboardMetrics?: DashboardMetrics | null;
  dashboardAlerts?: DashboardAlertsResponse | null;
  dashboardHealth?: DashboardHealthSummary | null;
  dashboardError?: string | null;
  isLoading: boolean;
  onRefresh: () => void;
}

export const MonitoringDashboard: React.FC<MonitoringDashboardProps> = ({
  dashboardMetrics,
  dashboardAlerts,
  dashboardHealth,
  dashboardError,
  isLoading,
  onRefresh
}) => {
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    if (dashboardMetrics || dashboardAlerts || dashboardHealth) {
      setLastUpdated(new Date());
    }
  }, [dashboardMetrics, dashboardAlerts, dashboardHealth]);

  // Auto-refresh logic
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      handleRefresh();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await onRefresh();
    setTimeout(() => setRefreshing(false), 500);
  };

  // État de chargement
  if (isLoading) {
    return <LoadingState />;
  }

  // État d'erreur
  if (dashboardError) {
    return (
      <ErrorState 
        error={dashboardError} 
        onRetry={handleRefresh}
        isRetrying={refreshing}
      />
    );
  }

  // État vide (aucune donnée)
  if (!dashboardMetrics && !dashboardAlerts && !dashboardHealth) {
    return (
      <EmptyState 
        onRefresh={handleRefresh}
        isRefreshing={refreshing}
      />
    );
  }

  return (
    <div className="monitoring-dashboard monitoring-spacing-responsive">
      {/* Header avec actions */}
      <div className="monitoring-header flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 monitoring-text-high-contrast">Monitoring Dashboard</h2>
          <p className="text-sm text-gray-600 mt-1 monitoring-text-secondary monitoring-readable-text">
            {lastUpdated && (
              <>Dernière mise à jour: {lastUpdated.toLocaleTimeString()}</>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
            <div 
              className="cursor-pointer transition-all duration-200 hover:scale-105"
              onClick={() => setAutoRefresh(!autoRefresh)}
            >
              <AnimatedBadge 
                variant={autoRefresh ? 'success' : 'info'}
                pulse={autoRefresh}
              >
                <Activity className={`h-3 w-3 mr-1 ${autoRefresh ? 'animate-pulse' : ''}`} />
                {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
              </AnimatedBadge>
            </div>
            <Button
              onClick={handleRefresh}
              disabled={refreshing}
              variant="outline"
              size="sm"
              className="gap-2 hover:bg-gray-50 transition-all duration-200 hover:scale-105 hover:shadow-md monitoring-button"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Actualiser
            </Button>
          </div>
      </div>

      {/* Système d'onglets pour les différentes vues */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full" role="tablist" aria-label="Vues du tableau de bord">
          <TabsList className="monitoring-tabs grid w-full grid-cols-4">
            <TabsTrigger 
              value="overview" 
              className="monitoring-tab-trigger gap-2 transition-all duration-200 hover:scale-105"
              role="tab"
              aria-selected={activeTab === 'overview'}
              aria-controls="overview-panel"
            >
              <Activity className="h-4 w-4" aria-hidden="true" />
              <span className="monitoring-hide-mobile">Vue d'ensemble</span>
              <span className="monitoring-show-mobile">Vue</span>
            </TabsTrigger>
            <TabsTrigger 
              value="realtime" 
              className="monitoring-tab-trigger gap-2 transition-all duration-200 hover:scale-105"
              role="tab"
              aria-selected={activeTab === 'realtime'}
              aria-controls="realtime-panel"
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              <span className="monitoring-hide-mobile">Temps Réel</span>
              <span className="monitoring-show-mobile">Live</span>
            </TabsTrigger>
            <TabsTrigger 
              value="charts" 
              className="monitoring-tab-trigger gap-2 transition-all duration-200 hover:scale-105"
              role="tab"
              aria-selected={activeTab === 'charts'}
              aria-controls="charts-panel"
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span className="monitoring-hide-mobile">Graphiques</span>
              <span className="monitoring-show-mobile">Charts</span>
            </TabsTrigger>
            <TabsTrigger 
              value="classic" 
              className="monitoring-tab-trigger gap-2 transition-all duration-200 hover:scale-105"
              role="tab"
              aria-selected={activeTab === 'classic'}
              aria-controls="classic-panel"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span className="monitoring-hide-mobile">Classique</span>
              <span className="monitoring-show-mobile">Classic</span>
            </TabsTrigger>
          </TabsList>

        {/* Vue d'ensemble */}
        <TabsContent 
          value="overview" 
          className="space-y-6"
          role="tabpanel"
          id="overview-panel"
          aria-labelledby="overview-tab"
        >
          <SimpleTabTransition activeTab={activeTab}>
            <div className="space-y-6 monitoring-fade-in">
              {/* Métriques générales */}
              {dashboardMetrics && (
                <section aria-label="Métriques générales">
                  <MetricsOverview metrics={dashboardMetrics} />
                </section>
              )}
              
              {/* Résumé de santé et Alertes - Grille responsive */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Résumé de santé */}
                {dashboardHealth && (
                  <section aria-label="Résumé de santé du système">
                    <HealthSummaryCard health={dashboardHealth} />
                  </section>
                )}
                
                {/* Alertes */}
                {dashboardAlerts && dashboardAlerts.alerts && dashboardAlerts.alerts.length > 0 && (
                  <section aria-label="Alertes système">
                    <AlertsCard alerts={dashboardAlerts} />
                  </section>
                )}
              </div>
            </div>
          </SimpleTabTransition>
        </TabsContent>

        {/* Métriques en temps réel */}
        <TabsContent 
          value="realtime"
          role="tabpanel"
          id="realtime-panel"
          aria-labelledby="realtime-tab"
        >
          <SimpleTabTransition activeTab={activeTab}>
            <RealTimeMetricsWidget
              metrics={dashboardMetrics}
              isLoading={isLoading}
              error={dashboardError}
              autoRefresh={autoRefresh}
              onRefresh={handleRefresh}
            />
          </SimpleTabTransition>
        </TabsContent>

        {/* Graphiques avancés */}
        <TabsContent 
          value="charts"
          role="tabpanel"
          id="charts-panel"
          aria-labelledby="charts-tab"
        >
          <SimpleTabTransition activeTab={activeTab}>
            <AdvancedMetricsOverview
              metrics={dashboardMetrics}
              alerts={dashboardAlerts}
              health={dashboardHealth}
              isLoading={isLoading}
              error={dashboardError}
              onRefresh={handleRefresh}
            />
          </SimpleTabTransition>
        </TabsContent>

        {/* Vue classique */}
        <TabsContent 
          value="classic" 
          className="space-y-6"
          role="tabpanel"
          id="classic-panel"
          aria-labelledby="classic-tab"
        >
          <SimpleTabTransition activeTab={activeTab}>
            <div className="space-y-6 monitoring-fade-in">
              {/* Grille des cartes de métriques */}
              <section aria-label="Cartes de métriques système">
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {dashboardMetrics && (
                    <>
                      <SystemMetricsCard metrics={dashboardMetrics.system} />
                    </>
                  )}
                </div>
              </section>

              {/* Alertes */}
              {dashboardAlerts && dashboardAlerts.alerts && dashboardAlerts.alerts.length > 0 && (
                <section aria-label="Alertes système">
                  <AlertsCard alerts={dashboardAlerts} />
                </section>
              )}
            </div>
          </SimpleTabTransition>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MonitoringDashboard;