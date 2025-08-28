import { Provider } from '../types/api';

// Configuration pour les endpoints de chat
export type ChatEndpoint = 'ask-multimodal-question' | 'ask-question-ultra' | 'ask-question-stream-ultra';

export interface ChatConfig {
  endpoint: ChatEndpoint;
  contentTypes: string[];
  includeImages: boolean;
  provider?: Provider;
  topK?: number;
  temperature?: number;
  maxTokens?: number;
  enableStreaming?: boolean;
}

// Configuration par défaut pour la page chat
export const DEFAULT_CHAT_CONFIG: ChatConfig = {
  endpoint: 'ask-multimodal-question',
  contentTypes: ['document'],
  includeImages: false,
  provider: "deepseek",
  topK: 5,
  temperature: 0.7,
  maxTokens: 1000,
  enableStreaming: false
};

// Configurations prédéfinies pour différents modes
export const CHAT_PRESETS: Record<string, ChatConfig> = {
  // Mode par défaut - Documents uniquement
  default: {
    endpoint: 'ask-multimodal-question',
    contentTypes: ['document'],
    includeImages: false,
    topK: 5,
    temperature: 0.7,
    maxTokens: 1000
  },
  
  // Mode ultra - Performance optimisée
  ultra: {
    endpoint: 'ask-question-ultra',
    contentTypes: ['document'],
    includeImages: false,
    topK: 10,
    temperature: 0.5,
    maxTokens: 1500
  },
  
  // Mode streaming - Réponses en temps réel
  streaming: {
    endpoint: 'ask-question-stream-ultra',
    contentTypes: ['document'],
    includeImages: false,
    topK: 5,
    temperature: 0.7,
    maxTokens: 1000,
    enableStreaming: true
  },
  
  // Mode multimodal - Avec images
  multimodal: {
    endpoint: 'ask-multimodal-question',
    contentTypes: ['document', 'image'],
    includeImages: true,
    topK: 5,
    temperature: 0.7,
    maxTokens: 1200
  }
};

// Fonction utilitaire pour obtenir la configuration
export const getChatConfig = (preset?: string): ChatConfig => {
  if (preset && CHAT_PRESETS[preset]) {
    return { ...CHAT_PRESETS[preset] };
  }
  return { ...DEFAULT_CHAT_CONFIG };
};

// Fonction pour valider la configuration
export const validateChatConfig = (config: Partial<ChatConfig>): ChatConfig => {
  return {
    endpoint: config.endpoint || DEFAULT_CHAT_CONFIG.endpoint,
    contentTypes: config.contentTypes || DEFAULT_CHAT_CONFIG.contentTypes,
    includeImages: config.includeImages ?? DEFAULT_CHAT_CONFIG.includeImages,
    provider: config.provider,
    topK: config.topK || DEFAULT_CHAT_CONFIG.topK,
    temperature: config.temperature || DEFAULT_CHAT_CONFIG.temperature,
    maxTokens: config.maxTokens || DEFAULT_CHAT_CONFIG.maxTokens,
    enableStreaming: config.enableStreaming ?? DEFAULT_CHAT_CONFIG.enableStreaming
  };
};