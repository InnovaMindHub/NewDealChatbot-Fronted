import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { 
  MetricsChart, 
  BarChart, 
  PieChart, 
  StackedAreaChart,
  type MetricsDataPoint,
  type BarChartDataPoint,
  type PieChartDataPoint,
  type StackedAreaDataPoint,
  type StackedAreaSeries
} from '../charts';
import { 
  Activity, 
  BarChart3, 
  PieChart as PieChartIcon, 
  TrendingUp, 
  RefreshCw,
  Download,
  Settings,
  Maximize2
} from 'lucide-react';
import type { DashboardMetrics, DashboardAlertsResponse, DashboardHealthSummary } from '../../../types/api';

export interface AdvancedMetricsOverviewProps {
  metrics?: DashboardMetrics;
  alerts?: DashboardAlertsResponse;
  health?: DashboardHealthSummary;
  isLoading?: boolean;
  error?: string | null;
  onRefresh?: () => void;
  className?: string;
}

const AdvancedMetricsOverview: React.FC<AdvancedMetricsOverviewProps> = ({
  metrics,
  alerts,
  health,
  isLoading = false,
  error = null,
  onRefresh,
  className = ''
}) => {
  const [selectedTimeRange, setSelectedTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('6h');
  const [autoRefresh, setAutoRefresh] = useState(false);

  // Générer des données de séries temporelles simulées
  const generateTimeSeriesData = (hours: number): MetricsDataPoint[] => {
    const data: MetricsDataPoint[] = [];
    const now = new Date();
    const interval = (hours * 60) / 50; // 50 points de données
    
    for (let i = 0; i < 50; i++) {
      const timestamp = new Date(now.getTime() - (49 - i) * interval * 60 * 1000);
      data.push({
        timestamp: timestamp.toISOString(),
        value: Math.random() * 100 + Math.sin(i * 0.1) * 20 + 50
      });
    }
    return data;
  };

  // Données pour les graphiques en barres
  const systemMetricsBarData: BarChartDataPoint[] = useMemo(() => {
    if (!metrics?.system) return [];
    
    return [
      {
        name: 'CPU',
        value: metrics.system.cpu_percent || 0,
        status: (metrics.system.cpu_percent || 0) > 80 ? 'error' : 
               (metrics.system.cpu_percent || 0) > 60 ? 'warning' : 'success',
        target: 70
      },
      {
        name: 'Mémoire',
        value: metrics.system.memory_percent || 0,
        status: (metrics.system.memory_percent || 0) > 85 ? 'error' : 
               (metrics.system.memory_percent || 0) > 70 ? 'warning' : 'success',
        target: 75
      },
      {
        name: 'Disque',
        value: metrics.system.disk_percent || 0,
        status: (metrics.system.disk_percent || 0) > 90 ? 'error' : 
               (metrics.system.disk_percent || 0) > 75 ? 'warning' : 'success',
        target: 80
      }
    ];
  }, [metrics]);

  // Données pour le graphique en secteurs des alertes
  const alertsPieData: PieChartDataPoint[] = useMemo(() => {
    if (!alerts?.alerts) return [];
    
    const levelCounts = alerts.alerts.reduce((acc, alert) => {
      acc[alert.level] = (acc[alert.level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return [
      {
        name: 'Erreurs',
        value: levelCounts.error || 0,
        status: 'error' as const
      },
      {
        name: 'Avertissements',
        value: levelCounts.warning || 0,
        status: 'warning' as const
      },
      {
        name: 'Informations',
        value: levelCounts.info || 0,
        status: 'info' as const
      }
    ].filter(item => item.value > 0) as PieChartDataPoint[];
  }, [alerts]);

  // Données pour le graphique en aires empilées
  const stackedAreaData: StackedAreaDataPoint[] = useMemo(() => {
    const data: StackedAreaDataPoint[] = [];
    const now = new Date();
    const hours = selectedTimeRange === '1h' ? 1 : 
                 selectedTimeRange === '6h' ? 6 : 
                 selectedTimeRange === '24h' ? 24 : 168;
    const interval = (hours * 60) / 30; // 30 points de données
    
    for (let i = 0; i < 30; i++) {
      const timestamp = new Date(now.getTime() - (29 - i) * interval * 60 * 1000);
      data.push({
        timestamp: timestamp.toISOString(),
        requests: Math.floor(Math.random() * 100 + 50),
        errors: Math.floor(Math.random() * 10 + 2),
        cache_hits: Math.floor(Math.random() * 80 + 40),
        database: Math.floor(Math.random() * 60 + 30)
      });
    }
    return data;
  }, [selectedTimeRange]);

  const stackedAreaSeries: StackedAreaSeries[] = [
    { key: 'requests', name: 'Requêtes', color: '#3b82f6', unit: '/min' },
    { key: 'errors', name: 'Erreurs', color: '#ef4444', unit: '/min' },
    { key: 'cache_hits', name: 'Cache Hits', color: '#10b981', unit: '/min' },
    { key: 'database', name: 'Base de données', color: '#f59e0b', unit: '/min' }
  ];

  const timeRangeHours = {
    '1h': 1,
    '6h': 6,
    '24h': 24,
    '7d': 168
  };

  if (error) {
    return (
      <Card className={`monitoring-card border-monitoring-error ${className}`}>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="text-monitoring-error mb-2">Erreur de chargement</div>
            <p className="text-monitoring-text-secondary mb-4">{error}</p>
            {onRefresh && (
              <Button onClick={onRefresh} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Réessayer
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* En-tête avec contrôles et sélecteur de période combinés */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card className="monitoring-card">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Tableau de Bord Avancé
                </CardTitle>
                <p className="text-sm text-monitoring-text-secondary mt-1">
                  Visualisations interactives des métriques système
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card className="monitoring-card">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <h3 className="font-medium">Période:</h3>
                <div className="flex gap-2">
                  {(['1h', '6h', '24h', '7d'] as const).map((range) => (
                    <Button
                      key={range}
                      variant={selectedTimeRange === range ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedTimeRange(range)}
                    >
                      {range}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={autoRefresh ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setAutoRefresh(!autoRefresh)}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
                  Auto-refresh
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Exporter
                </Button>
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Graphiques principaux */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
          <TabsTrigger value="system">Système</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="alerts">Alertes</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Grille principale optimisée */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            {/* Graphique en aires empilées - prend 2 colonnes sur xl */}
            <div className="xl:col-span-2">
              <StackedAreaChart
                title="Évolution des Métriques dans le Temps"
                data={stackedAreaData}
                series={stackedAreaSeries}
                height={350}
                showLegend={true}
              />
            </div>

            {/* Métriques système en barres - 1 colonne */}
            <div className="xl:col-span-1">
              <BarChart
                title="Ressources Système"
                data={systemMetricsBarData}
                unit="%"
                colorScheme="status"
                showTarget={true}
                height={350}
              />
            </div>
          </div>

          {/* Deuxième rangée pour les alertes si présentes */}
          {alertsPieData.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              <div className="lg:col-span-1">
                <PieChart
                  title="Alertes par Sévérité"
                  data={alertsPieData}
                  colorScheme="status"
                  showPercentages={true}
                  height={280}
                />
              </div>
              
              {/* Espace pour d'autres métriques rapides */}
              <div className="lg:col-span-1 xl:col-span-2">
                <Card className="monitoring-card h-full">
                  <CardHeader>
                    <CardTitle className="text-lg">Résumé Système</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                         <div className="text-2xl font-bold text-monitoring-success">
                           {health?.status === 'healthy' ? '✓' : '⚠'}
                         </div>
                         <div className="text-sm text-monitoring-text-secondary">Santé</div>
                       </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-monitoring-primary">
                          {alerts?.alerts?.length || 0}
                        </div>
                        <div className="text-sm text-monitoring-text-secondary">Alertes</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-monitoring-info">
                          {Math.round(metrics?.system?.cpu_percent || 0)}%
                        </div>
                        <div className="text-sm text-monitoring-text-secondary">CPU</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-monitoring-warning">
                          {Math.round(metrics?.system?.memory_percent || 0)}%
                        </div>
                        <div className="text-sm text-monitoring-text-secondary">RAM</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          {/* Grille optimisée pour les métriques système */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* CPU Usage */}
            <MetricsChart
              title="CPU"
              data={generateTimeSeriesData(timeRangeHours[selectedTimeRange])}
              color="var(--monitoring-primary)"
              unit="%"
              type="area"
              height={280}
            />

            {/* Memory Usage */}
            <MetricsChart
              title="Mémoire"
              data={generateTimeSeriesData(timeRangeHours[selectedTimeRange])}
              color="var(--monitoring-secondary)"
              unit="%"
              type="line"
              height={280}
            />

            {/* Disk Usage */}
            <MetricsChart
              title="Disque"
              data={generateTimeSeriesData(timeRangeHours[selectedTimeRange])}
              color="var(--monitoring-warning)"
              unit="%"
              type="area"
              height={280}
            />

            {/* Network I/O */}
            <MetricsChart
              title="Réseau"
              data={generateTimeSeriesData(timeRangeHours[selectedTimeRange])}
              color="var(--monitoring-info)"
              unit=" MB/s"
              type="line"
              height={280}
            />
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          {/* Grille optimisée pour les métriques de performance */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            {/* Performance globale - prend 2 colonnes */}
            <div className="xl:col-span-2">
              <StackedAreaChart
                title="Performance Globale par Composant"
                data={stackedAreaData}
                series={stackedAreaSeries}
                height={350}
                stackOffset="expand"
              />
            </div>

            {/* Métriques de performance rapides */}
            <div className="xl:col-span-1 space-y-4">
              <MetricsChart
                title="Temps de Réponse"
                data={generateTimeSeriesData(timeRangeHours[selectedTimeRange]).map(d => ({
                  ...d,
                  value: d.value * 10 + 100 // Simuler des temps de réponse en ms
                }))}
                color="var(--monitoring-accent)"
                unit="ms"
                type="line"
                height={165}
              />

              <MetricsChart
                title="Débit Requêtes"
                data={generateTimeSeriesData(timeRangeHours[selectedTimeRange]).map(d => ({
                  ...d,
                  value: Math.floor(d.value * 2 + 50) // Simuler des requêtes/min
                }))}
                color="var(--monitoring-success)"
                unit=" req/min"
                type="area"
                height={165}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          {alertsPieData.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PieChart
                title="Distribution des Alertes"
                data={alertsPieData}
                colorScheme="status"
                showPercentages={true}
                height={350}
              />

              <BarChart
                title="Alertes par Composant"
                data={[
                  { name: 'API', value: 12, status: 'warning' },
                  { name: 'Base de données', value: 8, status: 'error' },
                  { name: 'Cache', value: 3, status: 'info' },
                  { name: 'Réseau', value: 5, status: 'warning' },
                  { name: 'Stockage', value: 2, status: 'success' }
                ]}
                colorScheme="status"
                height={350}
              />
            </div>
          ) : (
            <Card className="monitoring-card">
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="text-monitoring-success mb-2">✓ Aucune alerte active</div>
                  <p className="text-monitoring-text-secondary">
                    Tous les systèmes fonctionnent normalement
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedMetricsOverview;