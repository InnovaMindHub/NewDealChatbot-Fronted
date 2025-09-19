import {
  QuestionRequest,
  MultimodalQuestionRequest,
  AdvancedQuestionResponse,
  DocumentResponse,
  MultimodalDocument,
  MultimodalDocumentsResponse,
  MultimodalCapabilities,
  PerformanceMetrics,
  DeleteDocumentResponse,
  StreamChunk,
  SearchByImageRequest,
  AnalyzeImageRequest,
  MultimodalWithImageRequest,
  DashboardMetrics,
  DashboardAlertsResponse,
  DashboardHealthSummary,
  SatisfactionRequest,
  SatisfactionResponse
} from '../types/api';
import { responseCacheService } from './responseCache';

const API_BASE_URL = 'http://localhost:8000';

class RAGApiService {
  private baseUrl: string;

  constructor(baseUrl: string = 'http://localhost:8000') {
    this.baseUrl = baseUrl;
    console.log('🚀 [RAG API] Service initialisé avec l\'URL:', this.baseUrl);
  }

  // Health check
  async healthCheck(): Promise<any> {
    console.log('🔍 [RAG API] Health check - Début de l\'appel');
    try {
      const response = await fetch(`${this.baseUrl}/health`);
      console.log('📡 [RAG API] Health check - Réponse reçue:', response.status, response.statusText);
      if (!response.ok) {
        console.error('❌ [RAG API] Health check - Échec:', response.statusText);
        throw new Error('Health check failed');
      }
      const data = await response.json();
      console.log('✅ [RAG API] Health check - Succès:', data);
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Health check - Erreur:', error);
      throw error;
    }
  }

  // Health check multimodal
  async healthCheckMultimodal(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/health-multimodal`);
    if (!response.ok) throw new Error('Multimodal health check failed');
    return response.json();
  }

  // Get multimodal capabilities
  async getMultimodalCapabilities(): Promise<MultimodalCapabilities> {
    console.log('🔍 [RAG API] Capabilities - Début de l\'appel vers /multimodal-capabilities');
    try {
      const response = await fetch(`${this.baseUrl}/multimodal-capabilities`);
      console.log('📡 [RAG API] Capabilities - Réponse reçue:', response.status, response.statusText);
      if (!response.ok) {
        console.error('❌ [RAG API] Capabilities - Échec:', response.statusText);
        throw new Error('Failed to fetch capabilities');
      }
      const data = await response.json();
      console.log('✅ [RAG API] Capabilities - Succès:', data);
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Capabilities - Erreur:', error);
      throw error;
    }
  }

  // Get performance metrics
  async getPerformanceMetrics(): Promise<PerformanceMetrics> {
    console.log('🔍 [RAG API] Performance Metrics - Début de l\'appel vers /performance-metrics');
    try {
      const response = await fetch(`${this.baseUrl}/performance-metrics`);
      console.log('📡 [RAG API] Performance Metrics - Réponse reçue:', response.status, response.statusText);
      if (!response.ok) {
        console.error('❌ [RAG API] Performance Metrics - Échec:', response.statusText);
        throw new Error('Failed to fetch performance metrics');
      }
      const data = await response.json();
      console.log('✅ [RAG API] Performance Metrics - Succès:', data);
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Performance Metrics - Erreur:', error);
      throw error;
    }
  }

  // Upload document (optimized)
  async uploadDocument(file: File): Promise<DocumentResponse> {
    console.log('🔍 [RAG API] Upload Document - Début de l\'upload:', file.name, file.size, 'bytes');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${this.baseUrl}/upload-document`, {
        method: 'POST',
        body: formData
      });
      console.log('📡 [RAG API] Upload Document - Réponse reçue:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ [RAG API] Upload Document - Échec:', response.statusText);
        throw new Error('Failed to upload document');
      }

      const data = await response.json();
      console.log('✅ [RAG API] Upload Document - Succès:', data);
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Upload Document - Erreur:', error);
      throw error;
    }
  }

  // Upload multimodal document
  async uploadMultimodalDocument(
    file: File, 
    extractText: boolean = true, 
    generateCaptions: boolean = true
  ): Promise<any> {
    console.log('🔍 [RAG API] Upload Multimodal - Début:', file.name, file.type, file.size, 'bytes', { extractText, generateCaptions });
    const formData = new FormData();
    formData.append('file', file);

    const params = new URLSearchParams({
      extract_text: extractText.toString(),
      generate_captions: generateCaptions.toString()
    });

    try {
      // Vérifier d'abord si l'API est accessible
      try {
        await this.healthCheck();
      } catch (healthError) {
        console.error('🚨 [RAG API] Upload Multimodal - API inaccessible:', healthError);
        throw new Error('API inaccessible. Vérifiez que le serveur backend est démarré.');
      }

      console.log('🔄 [RAG API] Upload Multimodal - Envoi de la requête à:', `${this.baseUrl}/upload-multimodal-document?${params}`);
      const response = await fetch(`${this.baseUrl}/upload-multimodal-document?${params}`, {
        method: 'POST',
        body: formData
      });
      console.log('📡 [RAG API] Upload Multimodal - Réponse brute:', response);
      console.log('📡 [RAG API] Upload Multimodal - Statut:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ [RAG API] Upload Multimodal - Échec:', response.statusText);
        throw new Error(`Échec d'upload du document: ${response.status} ${response.statusText}`);
      }

      const responseText = await response.text();
      console.log('📡 [RAG API] Upload Multimodal - Texte de réponse:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('🚨 [RAG API] Upload Multimodal - Erreur de parsing JSON:', parseError);
        console.error('🚨 [RAG API] Upload Multimodal - Texte reçu:', responseText);
        throw new Error('Format de réponse invalide');
      }
      
      console.log('✅ [RAG API] Upload Multimodal - Données complètes:', data);
      
      // Vérifier si le document a bien été créé
      if (!data.document_id) {
        console.warn('⚠️ [RAG API] Upload Multimodal - Pas d\'ID de document dans la réponse:', data);
        throw new Error('Le document n\'a pas été correctement créé');
      }
      
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Upload Multimodal - Erreur complète:', error);
      throw error;
    }
  }

  // Ask question (ultra optimized)
  async askQuestionUltra(request: QuestionRequest): Promise<AdvancedQuestionResponse> {
    console.log('🔍 [RAG API] Ask Question Ultra - Début:', request);
    try {
      const response = await fetch(`${this.baseUrl}/ask-question-ultra`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      });
      console.log('📡 [RAG API] Ask Question Ultra - Réponse reçue:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ [RAG API] Ask Question Ultra - Échec:', response.statusText);
        throw new Error('Failed to ask question');
      }

      const data = await response.json();
      console.log('✅ [RAG API] Ask Question Ultra - Succès:', data);
      
      // Ajouter la réponse au cache local
      if (data.id) {
        responseCacheService.addResponse({
          id: data.id,
          question: request.question,
          answer: data.answer || '',
          timestamp: data.timestamp,
          provider_used: data.provider_used,
          model_used: data.model_used
        });
      }
      
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Ask Question Ultra - Erreur:', error);
      throw error;
    }
  }

  // Ask question with streaming (ultra optimized)
  async askQuestionStreamUltra(
    request: QuestionRequest,
    onChunk: (chunk: StreamChunk) => void
  ): Promise<void> {
    console.log('🔍 [RAG API] Ask Question Stream - Début:', request);
    
    // Variables pour reconstruire la réponse complète
    let responseId: string | null = null;
    let fullAnswer = '';
    let responseMetadata: any = {};
    
    try {
      const response = await fetch(`${this.baseUrl}/ask-question-stream-ultra`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      });
      console.log('📡 [RAG API] Ask Question Stream - Réponse reçue:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ [RAG API] Ask Question Stream - Échec:', response.statusText);
        throw new Error('Failed to start streaming');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader available');

      const decoder = new TextDecoder();
      let buffer = '';
      let chunkCount = 0;

      try {
        console.log('🔄 [RAG API] Ask Question Stream - Début du streaming...');
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            console.log('✅ [RAG API] Ask Question Stream - Streaming terminé, chunks reçus:', chunkCount);
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const jsonStr = line.slice(6);
                if (jsonStr.trim() === '[DONE]') {
                  console.log('🏁 [RAG API] Ask Question Stream - Signal de fin reçu');
                  
                  // Sauvegarder la réponse complète dans le cache si on a un ID
                  if (responseId) {
                    console.log('💾 [RAG API] Sauvegarde de la réponse complète dans le cache:', responseId);
                    responseCacheService.addResponse({
                      id: responseId,
                      question: request.question,
                      answer: fullAnswer,
                      timestamp: responseMetadata.timestamp || new Date().toISOString(),
                      provider_used: responseMetadata.provider || 'unknown',
                      model_used: responseMetadata.model || 'unknown'
                    });
                  } else {
                    console.warn('⚠️ [RAG API] Pas d\'ID de réponse trouvé pour la sauvegarde dans le cache');
                  }
                  
                  return;
                }
                const data = JSON.parse(jsonStr);
                chunkCount++;
                console.log(`📦 [RAG API] Ask Question Stream - Chunk ${chunkCount}:`, data);
                
                // Extraire l'ID et les métadonnées selon le type de chunk
                if (data.type === 'init' && data.metadata?.id) {
                  responseId = data.metadata.id;
                  responseMetadata = { ...responseMetadata, ...data.metadata };
                  console.log('🆔 [RAG API] ID de réponse trouvé:', responseId);
                }
                
                // Accumuler le contenu
                if (data.type === 'chunk' && data.content) {
                  fullAnswer += data.content;
                }
                
                // Métadonnées finales et sauvegarde
                if (data.type === 'final' && data.metadata) {
                  responseMetadata = { ...responseMetadata, ...data.metadata };
                  
                  // Sauvegarder immédiatement après le chunk final
                  if (responseId) {
                    console.log('💾 [RAG API] Sauvegarde de la réponse complète dans le cache (chunk final):', responseId);
                    responseCacheService.addResponse({
                      id: responseId,
                      question: request.question,
                      answer: fullAnswer,
                      timestamp: responseMetadata.timestamp || new Date().toISOString(),
                      provider_used: responseMetadata.provider || 'unknown',
                      model_used: responseMetadata.model || 'unknown'
                    });
                  } else {
                    console.warn('⚠️ [RAG API] Pas d\'ID de réponse trouvé pour la sauvegarde dans le cache (chunk final)');
                  }
                }
                
                onChunk(data);
              } catch (e) {
                console.warn('⚠️ [RAG API] Ask Question Stream - Échec parsing chunk:', line, e);
              }
            }
          }
        }
      } finally {
        reader.releaseLock();
      }
    } catch (error) {
      console.error('💥 [RAG API] Ask Question Stream - Erreur:', error);
      throw error;
    }
  }



  // Ask multimodal question with image
  async askMultimodalWithImage(request: MultimodalWithImageRequest): Promise<any> {
    console.log('🔍 [RAG API] Ask Multimodal with Image - Début:', request.question, { provider: request.provider, top_k: request.top_k });
    const formData = new FormData();
    formData.append('question', request.question);
    
    if (request.provider) formData.append('provider', request.provider);
    if (request.top_k) formData.append('top_k', request.top_k.toString());
    if (request.temperature) formData.append('temperature', request.temperature.toString());
    if (request.max_tokens) formData.append('max_tokens', request.max_tokens.toString());
    if (request.query_image) {
      console.log('📷 [RAG API] Ask Multimodal with Image - Image ajoutée:', request.query_image.name, request.query_image.size, 'bytes');
      formData.append('query_image', request.query_image);
    }

    try {
      const response = await fetch(`${this.baseUrl}/ask-multimodal-with-image`, {
        method: 'POST',
        body: formData
      });
      console.log('📡 [RAG API] Ask Multimodal with Image - Réponse reçue:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ [RAG API] Ask Multimodal with Image - Échec:', response.statusText);
        throw new Error('Failed to ask multimodal question with image');
      }

      const data = await response.json();
      console.log('✅ [RAG API] Ask Multimodal with Image - Succès:', data);
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Ask Multimodal with Image - Erreur:', error);
      throw error;
    }
  }

  // Get documents (advanced)
  async getDocumentsAdvanced(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/documents-advanced`);
    if (!response.ok) throw new Error('Failed to fetch documents');
    return response.json();
  }

  // Get multimodal documents
  async getMultimodalDocuments(): Promise<MultimodalDocumentsResponse> {
    console.log('🔍 [RAG API] Get Documents - Début de l\'appel vers /multimodal-documents');
    try {
      // Vérifier d'abord si l'API est accessible
      try {
        await this.healthCheck();
      } catch (healthError) {
        console.error('🚨 [RAG API] Get Documents - API inaccessible:', healthError);
        throw new Error('API inaccessible. Vérifiez que le serveur backend est démarré.');
      }
      
      const response = await fetch(`${this.baseUrl}/multimodal-documents`);
      console.log('📡 [RAG API] Get Documents - Réponse brute:', response);
      console.log('📡 [RAG API] Get Documents - Statut:', response.status, response.statusText);
      
      if (!response.ok) {
        console.error('❌ [RAG API] Get Documents - Échec:', response.statusText);
        throw new Error(`Échec de récupération des documents: ${response.status} ${response.statusText}`);
      }
      
      const responseText = await response.text();
      console.log('📡 [RAG API] Get Documents - Texte de réponse:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('🚨 [RAG API] Get Documents - Erreur de parsing JSON:', parseError);
        console.error('🚨 [RAG API] Get Documents - Texte reçu:', responseText);
        throw new Error('Format de réponse invalide');
      }
      
      console.log('✅ [RAG API] Get Documents - Données complètes:', data);
      console.log('✅ [RAG API] Get Documents - Succès:', data.documents?.length || 0, 'documents trouvés');
      
      // Vérifier la structure de la réponse
      if (!data.documents) {
        console.warn('⚠️ [RAG API] Get Documents - Structure inattendue:', data);
        // Créer une structure par défaut si nécessaire
        return { documents: [], summary: { total_documents: 0, total_chunks: 0, image_documents: 0, text_documents: 0, average_chunks_per_doc: 0, multimodal_capabilities: { supports_images: false, supports_ocr: false, supports_captions: false, supports_hybrid_search: false } } };
      }
      
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Get Documents - Erreur complète:', error);
      throw error;
    }
  }

  // Delete document (advanced)
  async deleteDocument(documentId: string): Promise<DeleteDocumentResponse> {
    console.log('🔍 [RAG API] Delete Document - Début suppression:', documentId);
    try {
      const response = await fetch(`${this.baseUrl}/documents/${documentId}`, {
        method: 'DELETE'
      });
      console.log('📡 [RAG API] Delete Document - Réponse reçue:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ [RAG API] Delete Document - Échec:', response.statusText);
        throw new Error('Failed to delete document');
      }

      const data = await response.json();
      console.log('✅ [RAG API] Delete Document - Succès:', data);
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Delete Document - Erreur:', error);
      throw error;
    }
  }

  // Analyze image
  async analyzeImage(file: File): Promise<any> {
    console.log('🔍 [RAG API] Analyze Image - Début:', file.name, file.size, 'bytes');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${this.baseUrl}/analyze-image`, {
        method: 'POST',
        body: formData
      });
      console.log('📡 [RAG API] Analyze Image - Réponse reçue:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ [RAG API] Analyze Image - Échec:', response.statusText);
        throw new Error('Failed to analyze image');
      }

      const data = await response.json();
      console.log('✅ [RAG API] Analyze Image - Succès:', data);
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Analyze Image - Erreur:', error);
      throw error;
    }
  }

  // Search by image
  async searchByImage(file: File, topK: number = 5): Promise<any> {
    console.log('🔍 [RAG API] Search by Image - Début:', file.name, { topK });
    const formData = new FormData();
    formData.append('file', file);
    formData.append('top_k', topK.toString());

    try {
      const response = await fetch(`${this.baseUrl}/search-by-image`, {
        method: 'POST',
        body: formData
      });
      console.log('📡 [RAG API] Search by Image - Réponse reçue:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ [RAG API] Search by Image - Échec:', response.statusText);
        throw new Error('Failed to search by image');
      }

      const data = await response.json();
      console.log('✅ [RAG API] Search by Image - Succès:', data.results?.length || 0, 'résultats trouvés');
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Search by Image - Erreur:', error);
      throw error;
    }
  }

  // Clear cache
  async clearCache(): Promise<any> {
    console.log('🔍 [RAG API] Clear Cache - Début de l\'appel vers /clear-cache');
    try {
      const response = await fetch(`${this.baseUrl}/clear-cache`, {
        method: 'POST'
      });
      console.log('📡 [RAG API] Clear Cache - Réponse reçue:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ [RAG API] Clear Cache - Échec:', response.statusText);
        throw new Error('Failed to clear cache');
      }

      const data = await response.json();
      console.log('✅ [RAG API] Clear Cache - Succès:', data);
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Clear Cache - Erreur:', error);
      throw error;
    }
  }

  // Get metrics (Prometheus)
  async getMetrics(): Promise<string> {
    console.log('🔍 [RAG API] Prometheus Metrics - Début de l\'appel vers /metrics');
    try {
      const response = await fetch(`${this.baseUrl}/metrics`);
      console.log('📡 [RAG API] Prometheus Metrics - Réponse reçue:', response.status, response.statusText);
      if (!response.ok) {
        console.error('❌ [RAG API] Prometheus Metrics - Échec:', response.statusText);
        throw new Error('Failed to fetch metrics');
      }
      const data = await response.text();
      console.log('✅ [RAG API] Prometheus Metrics - Succès:', data.length, 'caractères reçus');
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Prometheus Metrics - Erreur:', error);
      throw error;
    }
  }

  // Ask multimodal question (for chat page)
  async askMultimodalQuestion(
    question: string,
    contentTypes: string[] = ['document'],
    includeImages: boolean = false,
    provider?: string,
    topK?: number,
    temperature?: number,
    maxTokens?: number
  ): Promise<AdvancedQuestionResponse> {
    console.log('🔍 [RAG API] Ask Multimodal Question - Début:', { question, contentTypes, includeImages, provider });
    
    const requestBody = {
      question,
      content_types: contentTypes,
      include_images: includeImages,
      ...(provider && { provider }),
      ...(topK && { top_k: topK }),
      ...(temperature && { temperature }),
      ...(maxTokens && { max_tokens: maxTokens })
    };

    try {
      const response = await fetch(`${this.baseUrl}/ask-multimodal-question`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      console.log('📡 [RAG API] Ask Multimodal Question - Réponse reçue:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ [RAG API] Ask Multimodal Question - Échec:', response.statusText);
        throw new Error(`Multimodal question failed: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ [RAG API] Ask Multimodal Question - Succès:', data);
      
      // Ajouter la réponse au cache local
      if (data.id) {
        responseCacheService.addResponse({
          id: data.id,
          question: question,
          answer: data.answer || '',
          timestamp: data.timestamp,
          provider_used: data.provider_used,
          model_used: data.model_used
        });
      }
      
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Ask Multimodal Question - Erreur:', error);
      throw error;
    }
  }

  // Get multimodal info
  async getMultimodalInfo(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/multimodal`);
    if (!response.ok) throw new Error('Failed to fetch multimodal info');
    return response.json();
  }

  // Dashboard monitoring endpoints
  
  // Get dashboard metrics
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    console.log('🔍 [RAG API] Dashboard Metrics - Début de l\'appel vers /dashboard/api/metrics');
    try {
      const response = await fetch(`${this.baseUrl}/dashboard/api/metrics`);
      console.log('📡 [RAG API] Dashboard Metrics - Réponse reçue:', response.status, response.statusText);
      if (!response.ok) {
        console.error('❌ [RAG API] Dashboard Metrics - Échec:', response.statusText);
        throw new Error('Failed to fetch dashboard metrics');
      }
      const data = await response.json();
      console.log('✅ [RAG API] Dashboard Metrics - Succès:', data);
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Dashboard Metrics - Erreur:', error);
      throw error;
    }
  }

  // Get dashboard alerts
  async getDashboardAlerts(): Promise<DashboardAlertsResponse> {
    console.log('🔍 [RAG API] Dashboard Alerts - Début de l\'appel vers /dashboard/api/alerts');
    try {
      const response = await fetch(`${this.baseUrl}/dashboard/api/alerts`);
      console.log('📡 [RAG API] Dashboard Alerts - Réponse reçue:', response.status, response.statusText);
      if (!response.ok) {
        console.error('❌ [RAG API] Dashboard Alerts - Échec:', response.statusText);
        throw new Error('Failed to fetch dashboard alerts');
      }
      const data = await response.json();
      console.log('✅ [RAG API] Dashboard Alerts - Succès:', data);
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Dashboard Alerts - Erreur:', error);
      throw error;
    }
  }

  // Get dashboard health summary
  async getDashboardHealthSummary(): Promise<DashboardHealthSummary> {
    console.log('🔍 [RAG API] Dashboard Health Summary - Début de l\'appel vers /dashboard/api/health-summary');
    try {
      const response = await fetch(`${this.baseUrl}/dashboard/api/health-summary`);
      console.log('📡 [RAG API] Dashboard Health Summary - Réponse reçue:', response.status, response.statusText);
      if (!response.ok) {
        console.error('❌ [RAG API] Dashboard Health Summary - Échec:', response.statusText);
        throw new Error('Failed to fetch dashboard health summary');
      }
      const data = await response.json();
      console.log('✅ [RAG API] Dashboard Health Summary - Succès:', data);
      return data;
    } catch (error) {
      console.error('💥 [RAG API] Dashboard Health Summary - Erreur:', error);
      throw error;
    }
  }

  // Record user satisfaction
  async recordSatisfaction(request: SatisfactionRequest): Promise<SatisfactionResponse> {
    console.log('📝 [RAG API] Record Satisfaction - Début de l\'appel:', request);
    
    try {
      // Vérifier d'abord dans le cache local
      const cachedResponse = responseCacheService.getResponse(request.response_id);
      
      if (!cachedResponse) {
        console.error('❌ [RAG API] Record Satisfaction - Response ID non trouvé dans le cache local:', request.response_id);
        throw new Error(`Response ID ${request.response_id} non trouvé dans le cache local`);
      }
      
      // Simuler une réponse de satisfaction basée sur les données du cache
      const satisfactionResponse: SatisfactionResponse = {
        satisfaction_id: `satisfaction_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        response_id: request.response_id,
        question: cachedResponse.question,
        response: cachedResponse.answer,
        is_satisfied: request.is_satisfied,
        timestamp: new Date().toISOString(),
        status: 'recorded_locally'
      };
      
      console.log('✅ [RAG API] Record Satisfaction - Succès (cache local):', satisfactionResponse);
      
      // Optionnel : Essayer d'envoyer au backend en arrière-plan (sans bloquer)
      this.tryRecordSatisfactionBackend(request).catch(error => {
        console.warn('⚠️ [RAG API] Record Satisfaction - Échec backend (non bloquant):', error.message);
      });
      
      return satisfactionResponse;
    } catch (error) {
      console.error('💥 [RAG API] Record Satisfaction - Erreur:', error);
      throw error;
    }
  }
  
  /**
   * Tentative d'enregistrement au backend (non bloquante)
   */
  private async tryRecordSatisfactionBackend(request: SatisfactionRequest): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/record-satisfaction`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });
      
      if (response.ok) {
        console.log('✅ [RAG API] Record Satisfaction Backend - Succès inattendu!');
      }
    } catch (error) {
      // Ignorer silencieusement les erreurs backend
    }
  }
}

// Export singleton instance
export { RAGApiService };
export const ragApiService = new RAGApiService();
export default ragApiService;