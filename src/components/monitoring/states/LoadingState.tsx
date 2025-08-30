import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Loader2, Activity } from 'lucide-react';

export interface LoadingStateProps {
  message?: string;
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ message, className }) => {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-8 w-64 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-48 bg-gray-100 rounded animate-pulse" />
        </div>
        <div className="h-9 w-24 bg-gray-200 rounded animate-pulse" />
      </div>

      {/* Overview skeleton */}
      <div className="space-y-4">
        <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="border-l-4 border-l-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
                  <div className="h-5 w-12 bg-gray-100 rounded animate-pulse" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                  <div className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
                  <div className="h-3 w-24 bg-gray-100 rounded animate-pulse" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Main loading indicator */}
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-gray-400" />
            Chargement du Monitoring
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12">
            <div className="relative">
              <Loader2 className="h-12 w-12 animate-spin text-css-blue" />
              <div className="absolute inset-0 h-12 w-12 rounded-full border-2 border-css-blue/20 animate-pulse-ring" />
            </div>
            <div className="mt-6 text-center space-y-2">
              <p className="text-lg font-medium text-gray-700">
                Chargement des données de monitoring...
              </p>
              <p className="text-sm text-gray-500">
                Récupération des métriques système, alertes et état de santé
              </p>
            </div>
            
            {/* Loading progress indicators */}
            <div className="mt-8 w-full max-w-md space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 bg-css-blue rounded-full animate-pulse" />
                <span className="text-sm text-gray-600">Métriques système</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 bg-css-orange rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                <span className="text-sm text-gray-600">État de santé</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 bg-css-red rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                <span className="text-sm text-gray-600">Alertes système</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cards skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 bg-gray-200 rounded animate-pulse" />
                <div className="h-5 w-32 bg-gray-200 rounded animate-pulse" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, j) => (
                  <div key={j} className="flex justify-between items-center">
                    <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                    <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default LoadingState;