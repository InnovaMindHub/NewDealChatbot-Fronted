// Types basés sur l'API RAG Multimodal OpenAPI

export type Provider = 'mistral' | 'openai' | 'anthropic' | 'deepseek' | 'groq';

export type ContentType = 'document' | 'image' | 'ocr_text' | 'image_caption' | 'mixed';

export interface QuestionRequest {
  question: string;
  provider?: Provider;
  model?: string;
  temperature?: number;
  max_tokens?: number;
  top_k?: number;
}

export interface MultimodalQuestionRequest extends QuestionRequest {
  content_types?: ContentType[];
  include_images?: boolean;
  multimodal_boost?: number;
}

export interface AdvancedQuestionResponse {
  id: string;
  answer: string;
  context_found: boolean;
  provider_used: string;
  model_used: string;
  response_time_ms: number;
  timestamp: string;
  search_results: number;
  ranked_results: number;
  enhanced_queries: string[];
  sources: {
    source_id: number;
    score: number;
    original_rank: number;
    metadata: {
      document_id: string;
    };
  }[];
  performance_metrics: {
    search_time_ms: number;
    generation_time_ms: number;
    cache_hits: string;
  };
}

export interface DocumentResponse {
  document_id: string;
  chunks_created: number;
  processing_time_ms: number;
  status: string;
}

export interface MultimodalDocument {
  document_id: string;
  content_type: string;
  total_chunks: number;
  chunk_types: {
    structured: number;
    fragment: number;
    paragraph: number;
  };
  total_length: number;
  has_images: boolean;
  has_captions: boolean;
  has_ocr_text: boolean;
  modalities: string[];
}

export interface MultimodalDocumentsResponse {
  documents: MultimodalDocument[];
  summary: {
    total_documents: number;
    total_chunks: number;
    image_documents: number;
    text_documents: number;
    average_chunks_per_doc: number;
    multimodal_capabilities: {
      supports_images: boolean;
      supports_ocr: boolean;
      supports_captions: boolean;
      supports_hybrid_search: boolean;
    };
  };
}

export interface MultimodalCapabilities {
  multimodal_enabled: boolean;
  supported_modalities: string[];
  supported_content_types: ContentType[];
  supported_image_formats: string[];
  models_status: {
    clip: string;
    blip: string;
    ocr: string;
  };
  features: {
    image_search: boolean;
    text_extraction_ocr: boolean;
    image_captioning: boolean;
    hybrid_text_image_search: boolean;
    cross_modal_retrieval: boolean;
    query_with_image: boolean;
  };
  device: string;
  models_info: {
    clip_model: string;
    blip_model: string;
    embedding_model: string;
  };
}

export interface PerformanceMetrics {
  [key: string]: any;
}

export interface DeleteDocumentResponse {
  message: string;
  actions: string[];
}

export interface StreamChunk {
  content?: string;
  type: 'init' | 'chunk' | 'final';
  metadata?: {
    id?: string;
    provider?: string;
    enhanced_queries?: string[];
    timestamp?: string;
    response_time_ms?: number;
    search_results?: number;
    ranked_results?: number;
  };
}

export interface SearchByImageRequest {
  file: File;
  top_k?: number;
}

export interface AnalyzeImageRequest {
  file: File;
}

export interface MultimodalWithImageRequest {
  question: string;
  provider?: Provider;
  top_k?: number;
  temperature?: number;
  max_tokens?: number;
  query_image?: File;
}