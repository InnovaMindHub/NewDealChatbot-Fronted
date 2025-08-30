import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { 
  Activity, 
  RefreshCw, 
  BarChart3, 
  TrendingUp,
  Shield,
  Zap
} from 'lucide-react';

export interface EmptyStateProps {
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ 
  onRefresh, 
  isRefreshing = false 
}) => {
  const features = [
    {
      icon: <BarChart3 className="h-5 w-5 text-css-blue" />,
      title: 'Métriques Système',
      description: 'CPU, mémoire, disque et performances'
    },
    {
      icon: <TrendingUp className="h-5 w-5 text-css-orange" />,
      title: 'Métriques API',
      description: 'Requêtes, temps de réponse et taux d\'erreur'
    },
    {
      icon: <Shield className="h-5 w-5 text-css-red" />,
      title: 'État de Santé',
      description: 'Statut des composants et recommandations'
    },
    {
      icon: <Zap className="h-5 w-5 text-purple-600" />,
      title: 'Alertes Temps Réel',
      description: 'Notifications et alertes système'
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="border-gray-200">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <Activity className="h-16 w-16 text-gray-300" />
              <div className="absolute -top-1 -right-1 h-6 w-6 bg-css-blue rounded-full flex items-center justify-center">
                <BarChart3 className="h-3 w-3 text-white" />
              </div>
            </div>
          </div>
          <CardTitle className="text-2xl text-gray-900 mb-2">
            Monitoring Dashboard
          </CardTitle>
          <CardDescription className="text-base text-gray-600">
            Surveillez les performances et la santé de votre système en temps réel
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  {feature.icon}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-1">
                    {feature.title}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Status */}
          <div className="text-center py-6 border-t border-gray-200">
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2 text-gray-500">
                <div className="h-2 w-2 bg-gray-300 rounded-full animate-pulse" />
                <span className="text-sm">En attente des données de monitoring</span>
              </div>
              
              <p className="text-sm text-gray-600 max-w-md mx-auto">
                Aucune donnée de monitoring n'est actuellement disponible. 
                Cliquez sur "Charger les données" pour commencer la surveillance.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="gap-2 px-6"
              size="lg"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Chargement...' : 'Charger les données'}
            </Button>
          </div>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="p-1 bg-blue-100 rounded">
                <Activity className="h-4 w-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-blue-900 mb-1">
                  Première utilisation ?
                </h4>
                <p className="text-sm text-blue-800">
                  Le monitoring vous permet de surveiller les performances de votre système RAG, 
                  d'identifier les problèmes potentiels et d'optimiser les performances.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmptyState;