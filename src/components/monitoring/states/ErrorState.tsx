import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Alert, AlertDescription } from '../../ui/alert';
import { 
  AlertCircle, 
  RefreshCw, 
  Wifi, 
  Server, 
  Settings,
  ExternalLink,
  Code
} from 'lucide-react';

export interface ErrorStateProps {
  error: string;
  onRetry: () => void;
  isRetrying?: boolean;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ 
  error, 
  onRetry, 
  isRetrying = false 
}) => {
  const isConnectionError = error.includes('endpoints de monitoring ne sont pas disponibles');
  const isNetworkError = error.includes('Network Error') || error.includes('fetch');
  const isServerError = error.includes('500') || error.includes('Internal Server Error');

  const getErrorType = () => {
    if (isConnectionError) return 'connection';
    if (isNetworkError) return 'network';
    if (isServerError) return 'server';
    return 'unknown';
  };

  const getErrorIcon = () => {
    switch (getErrorType()) {
      case 'connection':
        return <Settings className="h-12 w-12 text-orange-500" />;
      case 'network':
        return <Wifi className="h-12 w-12 text-red-500" />;
      case 'server':
        return <Server className="h-12 w-12 text-red-500" />;
      default:
        return <AlertCircle className="h-12 w-12 text-red-500" />;
    }
  };

  const getErrorTitle = () => {
    switch (getErrorType()) {
      case 'connection':
        return 'Configuration Requise';
      case 'network':
        return 'Problème de Connexion';
      case 'server':
        return 'Erreur Serveur';
      default:
        return 'Erreur de Monitoring';
    }
  };

  const getErrorDescription = () => {
    switch (getErrorType()) {
      case 'connection':
        return 'Les endpoints de monitoring ne sont pas configurés sur votre serveur backend.';
      case 'network':
        return 'Impossible de se connecter au serveur de monitoring.';
      case 'server':
        return 'Le serveur a rencontré une erreur lors du traitement de la demande.';
      default:
        return 'Une erreur inattendue s\'est produite lors du chargement des données.';
    }
  };

  const getSolutions = () => {
    switch (getErrorType()) {
      case 'connection':
        return [
          'Implémentez les endpoints de monitoring requis',
          'Vérifiez la configuration de votre serveur backend',
          'Consultez la documentation d\'intégration'
        ];
      case 'network':
        return [
          'Vérifiez votre connexion internet',
          'Assurez-vous que le serveur backend est démarré',
          'Vérifiez l\'URL de l\'API dans la configuration'
        ];
      case 'server':
        return [
          'Consultez les logs du serveur backend',
          'Vérifiez l\'état des services dépendants',
          'Redémarrez le serveur si nécessaire'
        ];
      default:
        return [
          'Actualisez la page',
          'Vérifiez votre connexion',
          'Contactez l\'administrateur si le problème persiste'
        ];
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Alert className="border-red-200 bg-red-50">
        <AlertCircle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          <div className="space-y-2">
            <p className="font-medium">{error}</p>
          </div>
        </AlertDescription>
      </Alert>

      <Card className="border-red-200">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            {getErrorIcon()}
          </div>
          <CardTitle className="text-xl text-gray-900">
            {getErrorTitle()}
          </CardTitle>
          <CardDescription className="text-base">
            {getErrorDescription()}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Solutions */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Solutions recommandées
            </h4>
            <ul className="space-y-2">
              {getSolutions().map((solution, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="h-1.5 w-1.5 bg-css-blue rounded-full mt-2 flex-shrink-0" />
                  <span className="text-sm text-gray-700">{solution}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Endpoints requis pour les erreurs de configuration */}
          {isConnectionError && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                <Code className="h-4 w-4" />
                Endpoints requis
              </h4>
              <div className="space-y-2 text-sm">
                <div className="font-mono bg-white p-2 rounded border">
                  <span className="text-green-600 font-medium">GET</span> /dashboard/api/metrics
                </div>
                <div className="font-mono bg-white p-2 rounded border">
                  <span className="text-green-600 font-medium">GET</span> /dashboard/api/alerts
                </div>
                <div className="font-mono bg-white p-2 rounded border">
                  <span className="text-green-600 font-medium">GET</span> /dashboard/api/health-summary
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
            <Button
              onClick={onRetry}
              disabled={isRetrying}
              className="flex-1 gap-2"
              variant="default"
            >
              <RefreshCw className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`} />
              {isRetrying ? 'Nouvelle tentative...' : 'Réessayer'}
            </Button>
            
            {isConnectionError && (
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => window.open('https://docs.example.com/monitoring', '_blank')}
              >
                <ExternalLink className="h-4 w-4" />
                Documentation
              </Button>
            )}
          </div>

          {/* Détails techniques */}
          <details className="text-sm">
            <summary className="cursor-pointer text-gray-600 hover:text-gray-800 font-medium">
              Détails techniques
            </summary>
            <div className="mt-2 p-3 bg-gray-50 rounded border font-mono text-xs text-gray-700 whitespace-pre-wrap">
              {error}
            </div>
          </details>
        </CardContent>
      </Card>
    </div>
  );
};

export default ErrorState;