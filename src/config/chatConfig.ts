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
  endpoint: 'ask-question-stream-ultra',
  contentTypes: ['document'],
  includeImages: false,
  // provider: 'deepseek',
  provider: 'openai',
  topK: 5,
  temperature: 0.7,
  maxTokens: 1000,
  enableStreaming: true
};

// Configurations prédéfinies pour différents modes
export const CHAT_PRESETS: Record<string, ChatConfig> = {
  // Mode par défaut - Documents uniquement
  default: {
    endpoint: 'ask-question-stream-ultra',
    contentTypes: ['document'],
    includeImages: false,
    // provider: 'deepseek',
    provider: 'openai',
    topK: 5,
    temperature: 0.7,
    maxTokens: 1000,
    enableStreaming: true
  },
  
  // Mode ultra - Performance optimisée
  ultra: {
    endpoint: 'ask-question-ultra',
    contentTypes: ['document'],
    includeImages: false,
    // provider: 'deepseek',
    provider: 'openai',
    topK: 10,
    temperature: 0.5,
    maxTokens: 1500
  },
  
  // Mode streaming - Réponses en temps réel
  streaming: {
    endpoint: 'ask-question-stream-ultra',
    contentTypes: ['document'],
    includeImages: false,
    // provider: 'deepseek',
    provider: 'openai',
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
    provider: 'deepseek',
    topK: 5,
    temperature: 0.7,
    maxTokens: 1200
  }
};

// Configurations optimisées par provider
export const PROVIDER_CONFIGS: Record<Provider, Partial<ChatConfig>> = {
  deepseek: {
    temperature: 0.7,
    maxTokens: 1000,
    topK: 5
  },
  mistral: {
    temperature: 0.6,
    maxTokens: 1200,
    topK: 7
  },
  openai: {
    temperature: 0.8,
    maxTokens: 1500,
    topK: 10
  },
  anthropic: {
    temperature: 0.7,
    maxTokens: 1200,
    topK: 8
  },
  groq: {
    temperature: 0.5,
    maxTokens: 800,
    topK: 5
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

// Fonction pour appliquer la configuration optimisée d'un provider
export const applyProviderConfig = (currentConfig: ChatConfig, provider: Provider): ChatConfig => {
  const providerConfig = PROVIDER_CONFIGS[provider];
  return {
    ...currentConfig,
    provider,
    ...providerConfig
  };
};

// Fonction pour obtenir les informations d'un provider
export const getProviderInfo = (provider: Provider) => {
  const providerInfos = {
    deepseek: { name: 'DeepSeek', description: 'Modèle performant et économique', color: 'blue' },
    mistral: { name: 'Mistral', description: 'Modèle français spécialisé', color: 'orange' },
    openai: { name: 'OpenAI', description: 'GPT-4 et modèles avancés', color: 'green' },
    anthropic: { name: 'Anthropic', description: 'Claude - Modèle conversationnel', color: 'purple' },
    groq: { name: 'Groq', description: 'Inférence ultra-rapide', color: 'red' }
  };
  return providerInfos[provider];
};