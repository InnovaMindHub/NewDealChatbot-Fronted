import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Alert, AlertDescription } from '../components/ui/alert';
import ModernSidebar from '../components/ui/modern-sidebar';
import { 
  Upload, 
  FileText, 
  Image, 
  MessageSquare, 
  Database, 
  BarChart3, 
  Trash2, 
  Download,
  Search,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Send,
  Eye,
  Settings,
  RefreshCw,
  Zap,
  Brain,
  Check,
  Layers,
  Cpu,
  HardDrive,
  Activity,
  Menu,
  X,
  Home,
  HelpCircle
} from 'lucide-react';
import ragApiService from '../services/ragApi';
import {
  MultimodalCapabilities,
  MultimodalDocument,
  MultimodalDocumentsResponse,
  AdvancedQuestionResponse,
  StreamChunk,
  Provider,
  DashboardMetrics,
  DashboardAlertsResponse,
  DashboardHealthSummary
} from '../types/api';
import { MonitoringDashboard } from '../components/monitoring';
import '../styles/monitoring-theme.css';
import '../styles/monitoring-animations.css';

// Utilisation des types importés de l'API
type Document = MultimodalDocument;
type QuestionResponse = AdvancedQuestionResponse;
type Capabilities = MultimodalCapabilities;

const RAGManagementPage: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');  
  const [uploadType, setUploadType] = useState<'multimodal' | 'simple'>('multimodal');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [lastResponse, setLastResponse] = useState<QuestionResponse | null>(null);
  const [selectedProvider, setSelectedProvider] = useState('deepseek');
  const [selectedTab, setSelectedTab] = useState('upload');
  const [streamingAnswer, setStreamingAnswer] = useState('');
  const [imageSearchResults, setImageSearchResults] = useState<any>(null);
  const [imageAnalysisResults, setImageAnalysisResults] = useState<any>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  
  // Dashboard monitoring states
  const [dashboardMetrics, setDashboardMetrics] = useState<DashboardMetrics | null>(null);
  const [dashboardAlerts, setDashboardAlerts] = useState<DashboardAlertsResponse | null>(null);
  const [dashboardHealth, setDashboardHealth] = useState<DashboardHealthSummary | null>(null);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const API_BASE_URL = 'http://localhost:8000';

  // Charger les capacités au montage
  useEffect(() => {
    loadCapabilities();
    loadDocuments();
    loadDashboardData();
  }, []);

  // Charger les données du dashboard
  const loadDashboardData = async () => {
    setIsLoadingDashboard(true);
    setDashboardError(null);
    
    try {
      const [metricsData, alertsData, healthData] = await Promise.all([
        ragApiService.getDashboardMetrics(),
        ragApiService.getDashboardAlerts(),
        ragApiService.getDashboardHealthSummary()
      ]);
      
      setDashboardMetrics(metricsData);
      setDashboardAlerts(alertsData);
      setDashboardHealth(healthData);
      
    } catch (error) {
      console.error('Erreur lors du chargement des données du dashboard:', error);
      setDashboardError('Erreur de connexion au serveur de monitoring. Vérifiez que votre API backend est démarrée et accessible.');
      setDashboardMetrics(null);
      setDashboardAlerts(null);
      setDashboardHealth(null);
    } finally {
      setIsLoadingDashboard(false);
    }
  };

  const loadCapabilities = async () => {
    try {
      const data = await ragApiService.getMultimodalCapabilities();
      setCapabilities(data);
    } catch (error) {
      console.error('Erreur lors du chargement des capacités:', error);
      setCapabilities({
        multimodal_enabled: false,
        supported_modalities: [],
        supported_content_types: [],
        supported_image_formats: [],
        models_status: { clip: 'error', blip: 'error', ocr: 'error' },
        features: {
          image_search: false,
          text_extraction_ocr: false,
          image_captioning: false,
          hybrid_text_image_search: false,
          cross_modal_retrieval: false,
          query_with_image: false
        },
        device: 'unknown',
        models_info: {
          clip_model: 'unknown',
          blip_model: 'unknown',
          embedding_model: 'unknown'
        }
      });
    }
  };

  const loadDocuments = async () => {
    try {
      console.log('Début du chargement des documents...');
      setIsLoading(true);
      const data = await ragApiService.getMultimodalDocuments();
      console.log('Réponse du serveur pour les documents:', data);
      
      if (data && Array.isArray(data.documents)) {
        console.log(`${data.documents.length} documents trouvés`);
        setDocuments(data.documents);
        setUploadStatus(`${data.documents.length} documents chargés avec succès`);
      } else {
        console.warn('Format de réponse inattendu pour les documents:', data);
        setDocuments([]);
        setUploadStatus('Aucun document trouvé ou format de réponse inattendu');
      }
    } catch (error) {
      console.error('Erreur lors du chargement des documents:', error);
      setUploadStatus('Erreur lors du chargement des documents. Vérifiez la console pour plus de détails.');
      setDocuments([]);
    } finally {
      setIsLoading(false);
      // Effacer le message de statut après 5 secondes
      setTimeout(() => {
        setUploadStatus('');
      }, 5000);
    }
  };
  
  // Rafraîchir manuellement la liste des documents
  const handleRefreshDocuments = () => {
    setUploadStatus('Rafraîchissement de la liste des documents...');
    loadDocuments();
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStatus('Préparation de l\'upload...');

    try {
      setUploadStatus('Upload en cours...');
      setUploadProgress(30);

      let result;
      if (uploadType === 'multimodal') {
        result = await ragApiService.uploadMultimodalDocument(file, true, true);
        console.log('Document multimodal uploadé:', result);
      } else {
        result = await ragApiService.uploadDocument(file);
        console.log('Document simple uploadé:', result);
      }

      setUploadProgress(70);
      setUploadStatus('Traitement du document...');
      setUploadProgress(100);
      setUploadStatus(`Document ${uploadType === 'multimodal' ? 'multimodal' : 'simple'} uploadé avec succès! ID: ${result.document_id}`);
      
      // Attendre un peu avant de recharger les documents
      setTimeout(async () => {
        console.log('Rechargement des documents après upload...');
        await loadDocuments(); // Recharger la liste des documents
        console.log('Documents rechargés');
      }, 1000);
    } catch (error) {
      console.error(`Erreur complète lors de l\'upload ${uploadType}:`, error);
      setUploadStatus(`Erreur lors de l\'upload ${uploadType}: ` + (error as Error).message);
    } finally {
      setIsUploading(false);
      setTimeout(() => {
        setUploadProgress(0);
        setUploadStatus('');
      }, 3000);
    }
  };

  const handleQuestionSubmit = async () => {
    if (!question.trim()) return;

    setIsAsking(true);
    setAnswer('');
    setStreamingAnswer('');
    setIsStreaming(true);

    try {
      const requestBody = {
        question: question.trim(),
        provider: selectedProvider as Provider,
        temperature: 0.3,
        max_tokens: 512,
        top_k: 3
      };

      let streamingResponse = '';
      await ragApiService.askQuestionStreamUltra(requestBody, (chunk: StreamChunk) => {
        if (chunk.content) {
          streamingResponse += chunk.content;
          setStreamingAnswer(streamingResponse);
        }
        
        if (chunk.type === 'final') {
          setIsStreaming(false);
          setAnswer(streamingResponse);
        }
      });
    } catch (error) {
      setAnswer('Erreur: ' + (error as Error).message);
      setIsStreaming(false);
    } finally {
      setIsAsking(false);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce document ?')) {
      return;
    }

    try {
      await ragApiService.deleteDocument(documentId);
      await loadDocuments();
    } catch (error) {
      alert('Erreur: ' + (error as Error).message);
    }
  };

  const handleImageSearch = async (file: File) => {
    try {
      setIsLoading(true);
      const results = await ragApiService.searchByImage(file, 5);
      setImageSearchResults(results);
    } catch (error) {
      console.error('Erreur lors de la recherche par image:', error);
      alert('Erreur lors de la recherche par image: ' + (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageAnalysis = async (file: File) => {
    try {
      setIsLoading(true);
      const results = await ragApiService.analyzeImage(file);
      setImageAnalysisResults(results);
    } catch (error) {
      console.error('Erreur lors de l\'analyse d\'image:', error);
      alert('Erreur lors de l\'analyse d\'image: ' + (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImageFile(file);
    }
  };

  const handleMultimodalQuestionWithImage = async () => {
    if (!question.trim() || !selectedImageFile) return;

    try {
      setIsLoading(true);
      const results = await ragApiService.askMultimodalWithImage({
        question: question.trim(),
        provider: selectedProvider as Provider,
        temperature: 0.7,
        max_tokens: 1000,
        top_k: 5,
        query_image: selectedImageFile
      });
      setResponse(results);
    } catch (error) {
      console.error('Erreur lors de la question multimodale avec image:', error);
      alert('Erreur lors de la question multimodale avec image: ' + (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  // Removed sidebarItems - now handled by ModernSidebar component

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 flex">
      {/* Modern Sidebar */}
      <ModernSidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        selectedTab={selectedTab}
        onTabChange={setSelectedTab}
        documents={documents}
        capabilities={capabilities}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-80">
        {/* Modern Header */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl shadow-lg border-b border-gray-200/50">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Gestion RAG Multimodal
                </h1>
                <p className="text-sm text-gray-600 font-medium">Interface intelligente pour le système RAG avec support multimodal</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                onClick={loadCapabilities}
                variant="outline"
                size="sm"
                className="border-blue-200 text-blue-600 hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 hover:text-white hover:border-transparent transition-all duration-300 shadow-sm hover:shadow-lg"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Actualiser
              </Button>
              {selectedTab === 'monitoring' && (
                <Button
                  onClick={loadDashboardData}
                  variant="outline"
                  size="sm"
                  className="border-orange-200 text-orange-600 hover:bg-gradient-to-r hover:from-orange-500 hover:to-red-500 hover:text-white hover:border-transparent transition-all duration-300 shadow-sm hover:shadow-lg"
                  disabled={isLoadingDashboard}
                >
                  {isLoadingDashboard ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Activity className="h-4 w-4 mr-2" />
                  )}
                  Monitoring
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">

            {/* Modern Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-orange-50 to-red-50 hover:from-orange-100 hover:to-red-100">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-600 mb-1">Documents</p>
                      <p className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                        {documents.length}
                      </p>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <Database className="h-8 w-8 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-600 mb-1">Chunks Total</p>
                      <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                        {documents.reduce((sum, doc) => sum + doc.total_chunks, 0)}
                      </p>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <FileText className="h-8 w-8 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-600 mb-1">Multimodal</p>
                      <p className={`text-2xl font-bold ${
                        capabilities?.multimodal_enabled 
                          ? 'bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent' 
                          : 'bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent'
                      }`}>
                        {capabilities?.multimodal_enabled ? 'Activé' : 'Désactivé'}
                      </p>
                    </div>
                    <div className={`p-4 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300 ${
                      capabilities?.multimodal_enabled 
                        ? 'bg-gradient-to-br from-green-500 to-emerald-500' 
                        : 'bg-gradient-to-br from-red-500 to-pink-500'
                    }`}>
                      <Image className="h-8 w-8 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-600 mb-1">Modèles IA</p>
                      <p className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        {capabilities ? Object.keys(capabilities.models_status || {}).length : 0}
                      </p>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <Brain className="h-8 w-8 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="space-y-6">

              {/* Upload Tab */}
              {selectedTab === 'upload' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Upload de Documents
                </CardTitle>
                <CardDescription>
                  Uploadez des documents texte, images ou multimodaux pour enrichir la base de connaissances
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  {/* Type d'upload selector */}
                  <div className="flex flex-col items-center space-y-6 mb-4">
                    <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                      <div 
                        className={`relative cursor-pointer group transition-all duration-300 ${uploadType === 'simple' 
                          ? 'ring-2 ring-css-blue ring-offset-2' 
                          : 'hover:bg-gray-50'}`}
                        onClick={() => setUploadType('simple')}
                      >
                        <div className="p-6 border rounded-xl flex flex-col items-center text-center space-y-3 transition-all duration-300 group-hover:shadow-md">
                          <div className={`p-3 rounded-full ${uploadType === 'simple' ? 'bg-css-blue text-white' : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'}`}>
                            <FileText className="h-6 w-6" />
                          </div>
                          <div>
                            <h3 className="font-medium">Document Simple</h3>
                            <p className="text-xs text-gray-500 mt-1">Traitement standard sans extraction avancée</p>
                          </div>
                          {uploadType === 'simple' && (
                            <div className="absolute top-2 right-2">
                              <div className="bg-css-blue text-white rounded-full p-1">
                                <Check className="h-3 w-3" />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div 
                        className={`relative cursor-pointer group transition-all duration-300 ${uploadType === 'multimodal' 
                          ? 'ring-2 ring-css-blue ring-offset-2' 
                          : 'hover:bg-gray-50'}`}
                        onClick={() => setUploadType('multimodal')}
                      >
                        <div className="p-6 border rounded-xl flex flex-col items-center text-center space-y-3 transition-all duration-300 group-hover:shadow-md">
                          <div className={`p-3 rounded-full ${uploadType === 'multimodal' ? 'bg-css-blue text-white' : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'}`}>
                            <Image className="h-6 w-6" />
                          </div>
                          <div>
                            <h3 className="font-medium">Document Multimodal</h3>
                            <p className="text-xs text-gray-500 mt-1">Texte + images avec extraction automatique</p>
                          </div>
                          {uploadType === 'multimodal' && (
                            <div className="absolute top-2 right-2">
                              <div className="bg-css-blue text-white rounded-full p-1">
                                <Check className="h-3 w-3" />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Description détaillée du type d'upload sélectionné */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 w-full max-w-md">
                      <div className="flex items-start">
                        <div className="mr-3 mt-1">
                          {uploadType === 'multimodal' ? (
                            <Image className="h-5 w-5 text-css-blue" />
                          ) : (
                            <FileText className="h-5 w-5 text-css-blue" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">
                            {uploadType === 'multimodal' ? 'Document Multimodal' : 'Document Simple'}
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">
                              {uploadType === 'multimodal' 
                                ? "Les documents multimodaux combinent texte et images avec extraction automatique de contenu et génération de légendes."
                                : "Les documents simples sont traités sans extraction avancée d'images ou génération de légendes."}
                            </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Zone de drop */}
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-css-blue transition-colors">
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept=".pdf,.txt,.docx,.jpg,.jpeg,.png,.gif,.webp,.bmp,.tiff"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                      }}
                    />
                    {uploadType === 'multimodal' ? (
                      <Image className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    ) : (
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    )}
                    <p className="text-lg font-medium text-gray-900 mb-2">Glissez-déposez un fichier ici</p>
                    <p className="text-gray-600 mb-4">ou</p>
                    <Button 
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="bg-gradient-to-r from-css-blue to-css-orange hover:from-css-blue/90 hover:to-css-orange/90 text-white border-0"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Upload en cours...
                        </>
                      ) : (
                        'Sélectionner un fichier'
                      )}
                    </Button>
                  </div>
                </div>

                {isUploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{uploadStatus}</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="w-full" />
                  </div>
                )}

                {uploadStatus && !isUploading && (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>{uploadStatus}</AlertDescription>
                  </Alert>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    PDF, TXT, DOCX
                  </div>
                  <div className="flex items-center gap-2">
                    <Image className="h-4 w-4" />
                    JPG, PNG, GIF
                  </div>
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    OCR automatique
                  </div>
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Légendes IA
                  </div>
                </div>
              </CardContent>
            </Card>
              )}

              {/* Questions Tab */}
              {selectedTab === 'questions' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Interface de Questions
                </CardTitle>
                <CardDescription>
                  Posez des questions à votre base de connaissances avec streaming en temps réel
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex gap-4 items-end">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Votre question
                    </label>
                    <Textarea
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Posez votre question ici..."
                      className="min-h-[100px]"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleQuestionSubmit();
                        }
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Provider
                    </label>
                    <select
                      value={selectedProvider}
                      onChange={(e) => setSelectedProvider(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-css-blue"
                    >
                      <option value="deepseek">DeepSeek</option>
                      <option value="mistral">Mistral</option>
                      <option value="openai">OpenAI</option>
                      <option value="anthropic">Anthropic</option>
                      <option value="groq">Groq</option>
                    </select>
                  </div>
                  <Button
                    onClick={handleQuestionSubmit}
                    disabled={isAsking || !question.trim()}
                    className="bg-gradient-to-r from-css-blue to-css-orange hover:from-css-blue/90 hover:to-css-orange/90 text-white border-0 px-6"
                  >
                    {isAsking ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                {(streamingAnswer || answer) && (
                  <Card className="bg-gray-50">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <MessageSquare className="h-5 w-5" />
                        Réponse
                        {isStreaming && <Loader2 className="h-4 w-4 animate-spin" />}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="prose max-w-none">
                        <p className="whitespace-pre-wrap">
                          {isStreaming ? streamingAnswer : answer}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
              )}

              {/* Documents Tab */}
              {selectedTab === 'documents' && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Gestion des Documents
                  </CardTitle>
                  <CardDescription>
                    Visualisez et gérez tous les documents de votre base de connaissances
                  </CardDescription>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleRefreshDocuments}
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                  Rafraîchir
                </Button>
              </CardHeader>
              <CardContent>
                {uploadStatus && (
                  <Alert className="mb-4 bg-blue-50 border-blue-200">
                    <div className="flex items-center gap-2">
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                      ) : (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      )}
                      <AlertDescription>{uploadStatus}</AlertDescription>
                    </div>
                  </Alert>
                )}
                <div className="space-y-4">
                  {documents.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Aucun document trouvé</p>
                      <p className="text-sm">Uploadez votre premier document dans l'onglet Upload</p>
                    </div>
                  ) : (
                    documents.map((doc) => (
                      <Card key={doc.document_id} className="border-l-4 border-l-css-blue">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline">{doc.content_type}</Badge>
                                {doc.modalities?.map((modality) => (
                                  <Badge key={modality} variant="secondary">
                                    {modality}
                                  </Badge>
                                ))}
                              </div>
                              <p className="font-mono text-sm text-gray-600 mb-2">
                                ID: {doc.document_id}
                              </p>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="font-medium">Chunks:</span> {doc.total_chunks}
                                </div>
                                <div>
                                  <span className="font-medium">Taille:</span> {Math.round(doc.total_length / 1024)} KB
                                </div>
                                <div>
                                  <span className="font-medium">Structurés:</span> {doc.chunk_types.structured}
                                </div>
                                <div>
                                  <span className="font-medium">Fragments:</span> {doc.chunk_types.fragment}
                                </div>
                              </div>
                              {doc.has_images && (
                                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                                  {doc.has_images && (
                                    <span className="flex items-center gap-1">
                                      <Image className="h-4 w-4" /> Images
                                    </span>
                                  )}
                                  {doc.has_captions && (
                                    <span className="flex items-center gap-1">
                                      <Eye className="h-4 w-4" /> Légendes
                                    </span>
                                  )}
                                  {doc.has_ocr_text && (
                                    <span className="flex items-center gap-1">
                                      <FileText className="h-4 w-4" /> OCR
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteDocument(doc.document_id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
              )}

              {/* Search Tab */}
              {selectedTab === 'search' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Recherche Textuelle
                </CardTitle>
                <CardDescription>
                  Recherchez dans vos documents par mots-clés
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Fonctionnalité de recherche textuelle</p>
                  <p className="text-sm">À implémenter prochainement</p>
                </div>
              </CardContent>
            </Card>
              )}

              {/* Image Tab */}
              {selectedTab === 'image' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Search className="h-5 w-5" />
                      Recherche par Image
                    </CardTitle>
                    <CardDescription>
                      Recherchez des documents similaires en uploadant une image
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <input
                        ref={imageInputRef}
                        type="file"
                        className="hidden"
                        accept=".jpg,.jpeg,.png,.gif,.webp,.bmp,.tiff"
                        onChange={handleImageFileSelect}
                      />
                      <Image className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 mb-2">Sélectionnez une image pour la recherche</p>
                      <Button 
                        onClick={() => imageInputRef.current?.click()}
                        variant="outline"
                        size="sm"
                      >
                        Choisir une image
                      </Button>
                    </div>
                    
                    {selectedImageFile && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Image sélectionnée: {selectedImageFile.name}</p>
                        <div className="flex gap-2">
                          <Button 
                            onClick={() => selectedImageFile && handleImageSearch(selectedImageFile)}
                            className="bg-gradient-to-r from-css-blue to-css-orange hover:from-css-blue/90 hover:to-css-orange/90 text-white border-0"
                            size="sm"
                          >
                            <Search className="h-4 w-4 mr-2" />
                            Rechercher
                          </Button>
                          <Button 
                            onClick={() => selectedImageFile && handleImageAnalysis(selectedImageFile)}
                            variant="outline"
                            size="sm"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Analyser
                          </Button>
                        </div>
                      </div>
                    )}

                    {imageSearchResults && (
                      <div className="mt-4">
                        <h4 className="font-medium mb-2">Résultats de recherche:</h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {imageSearchResults.results?.map((result: any, index: number) => (
                            <div key={index} className="p-3 border rounded-lg">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <p className="text-sm font-medium">Score: {result.score?.toFixed(3)}</p>
                                  <p className="text-xs text-gray-600 mt-1">{result.content}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      Analyse d'Image
                    </CardTitle>
                    <CardDescription>
                      Analysez le contenu d'une image avec l'IA
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {imageAnalysisResults && (
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium mb-2">Légende générée:</h4>
                          <p className="text-sm bg-gray-50 p-3 rounded-lg">
                            {imageAnalysisResults.caption}
                          </p>
                        </div>
                        
                        {imageAnalysisResults.ocr_text && (
                          <div>
                            <h4 className="font-medium mb-2">Texte extrait (OCR):</h4>
                            <p className="text-sm bg-gray-50 p-3 rounded-lg whitespace-pre-wrap">
                              {imageAnalysisResults.ocr_text}
                            </p>
                          </div>
                        )}
                        
                        {imageAnalysisResults.objects && imageAnalysisResults.objects.length > 0 && (
                          <div>
                            <h4 className="font-medium mb-2">Objets détectés:</h4>
                            <div className="flex flex-wrap gap-1">
                              {imageAnalysisResults.objects.map((obj: string, index: number) => (
                                <Badge key={index} variant="outline">{obj}</Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {!imageAnalysisResults && (
                      <div className="text-center py-8 text-gray-500">
                        <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>Sélectionnez une image et cliquez sur "Analyser"</p>
                        <p className="text-sm">pour voir l'analyse IA</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Question avec Image
                  </CardTitle>
                  <CardDescription>
                    Posez une question en incluant une image comme contexte
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <Textarea
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Posez une question à propos de l'image sélectionnée..."
                        className="min-h-[100px]"
                      />
                    </div>
                    <div className="space-y-2">
                      <select
                        value={selectedProvider}
                        onChange={(e) => setSelectedProvider(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-css-blue"
                      >
                        <option value="deepseek">DeepSeek</option>
                        <option value="mistral">Mistral</option>
                        <option value="openai">OpenAI</option>
                        <option value="anthropic">Anthropic</option>
                        <option value="groq">Groq</option>
                      </select>
                      <Button
                        onClick={handleMultimodalQuestionWithImage}
                        disabled={!question.trim() || !selectedImageFile}
                        className="bg-gradient-to-r from-css-blue to-css-orange hover:from-css-blue/90 hover:to-css-orange/90 text-white border-0 w-full"
                      >
                        <Send className="h-4 w-4 mr-2" />
                        Envoyer
                      </Button>
                    </div>
                  </div>
                  
                  {selectedImageFile && (
                    <div className="text-sm text-gray-600">
                      Image sélectionnée: {selectedImageFile.name}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
              )}

              {/* Metrics Tab */}
              {selectedTab === 'metrics' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Capacités du Système
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {capabilities ? (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Modalités supportées</h4>
                        <div className="flex flex-wrap gap-2">
                          {capabilities.supported_modalities.map((modality) => (
                            <Badge key={modality} variant="outline">
                              {modality}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Status des modèles</h4>
                        <div className="space-y-2">
                          {Object.entries(capabilities.models_status).map(([model, status]) => (
                            <div key={model} className="flex items-center justify-between">
                              <span className="capitalize">{model}</span>
                              <Badge 
                                variant={status === 'loaded' ? 'default' : 'secondary'}
                                className={status === 'loaded' ? 'bg-green-600' : ''}
                              >
                                {status}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Fonctionnalités</h4>
                        <div className="grid grid-cols-1 gap-2">
                          {Object.entries(capabilities.features).map(([feature, enabled]) => (
                            <div key={feature} className="flex items-center justify-between">
                              <span className="text-sm">{feature.replace(/_/g, ' ')}</span>
                              {enabled ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-red-600" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                      <p>Chargement des capacités...</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {capabilities && (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Modèles utilisés</h4>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="font-medium">CLIP:</span>
                            <p className="text-gray-600">{capabilities.models_info.clip_model}</p>
                          </div>
                          <div>
                            <span className="font-medium">BLIP:</span>
                            <p className="text-gray-600">{capabilities.models_info.blip_model}</p>
                          </div>
                          <div>
                            <span className="font-medium">Embedding:</span>
                            <p className="text-gray-600">{capabilities.models_info.embedding_model}</p>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Formats supportés</h4>
                        <div className="flex flex-wrap gap-1">
                          {capabilities.supported_image_formats.map((format) => (
                            <Badge key={format} variant="outline" className="text-xs">
                              {format}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Device</h4>
                        <Badge variant="outline">{capabilities.device.toUpperCase()}</Badge>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Performance Système
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button 
                      onClick={async () => {
                        try {
                          const metrics = await ragApiService.getPerformanceMetrics();
                          console.log('Métriques:', metrics);
                          alert('Métriques récupérées avec succès! Voir la console.');
                        } catch (error) {
                          alert('Erreur lors de la récupération des métriques: ' + (error as Error).message);
                        }
                      }}
                      className="w-full"
                    >
                      <Activity className="h-4 w-4 mr-2" />
                      Récupérer les métriques
                    </Button>
                    
                    <Button 
                      onClick={async () => {
                        try {
                          const metrics = await ragApiService.getMetrics();
                          console.log('Métriques Prometheus:', metrics);
                          alert('Métriques Prometheus récupérées! Voir la console.');
                        } catch (error) {
                          alert('Erreur lors de la récupération des métriques Prometheus: ' + (error as Error).message);
                        }
                      }}
                      variant="outline"
                      className="w-full"
                    >
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Métriques Prometheus
                    </Button>
                    
                    <Button 
                      onClick={async () => {
                        try {
                          await ragApiService.clearCache();
                          alert('Cache vidé avec succès!');
                        } catch (error) {
                          alert('Erreur lors du vidage du cache: ' + (error as Error).message);
                        }
                      }}
                      variant="destructive"
                      className="w-full"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Vider le cache
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
              )}

              {/* Monitoring Tab */}
              {selectedTab === 'monitoring' && (
                <MonitoringDashboard
                  dashboardMetrics={dashboardMetrics}
                  dashboardAlerts={dashboardAlerts}
                  dashboardHealth={dashboardHealth}
                  isLoading={isLoadingDashboard}
                  dashboardError={dashboardError}
                  onRefresh={loadDashboardData}
                />
              )}

            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default RAGManagementPage;