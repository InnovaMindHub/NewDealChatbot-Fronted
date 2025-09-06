// Service de cache temporaire pour les response_id
// Contournement du problème backend où les response_id ne sont pas sauvegardés

interface CachedResponse {
  id: string;
  question: string;
  answer: string;
  timestamp: string;
  provider_used: string;
  model_used: string;
}

class ResponseCacheService {
  private cache: Map<string, CachedResponse> = new Map();
  private readonly MAX_CACHE_SIZE = 100; // Limite pour éviter la surcharge mémoire

  /**
   * Ajoute une réponse au cache
   */
  addResponse(responseData: {
    id: string;
    question: string;
    answer: string;
    timestamp?: string;
    provider_used?: string;
    model_used?: string;
  }): void {
    const cachedResponse: CachedResponse = {
      id: responseData.id,
      question: responseData.question,
      answer: responseData.answer,
      timestamp: responseData.timestamp || new Date().toISOString(),
      provider_used: responseData.provider_used || 'unknown',
      model_used: responseData.model_used || 'unknown'
    };

    // Ajouter au cache
    this.cache.set(responseData.id, cachedResponse);

    // Nettoyer le cache si trop volumineux
    this.cleanupCache();

    console.log('📦 [Response Cache] Réponse ajoutée au cache:', responseData.id);
  }

  /**
   * Récupère une réponse du cache
   */
  getResponse(responseId: string): CachedResponse | null {
    const response = this.cache.get(responseId);
    if (response) {
      console.log('✅ [Response Cache] Réponse trouvée dans le cache:', responseId);
      return response;
    }
    console.log('❌ [Response Cache] Réponse non trouvée dans le cache:', responseId);
    return null;
  }

  /**
   * Vérifie si un response_id existe dans le cache
   */
  hasResponse(responseId: string): boolean {
    return this.cache.has(responseId);
  }

  /**
   * Nettoie le cache en gardant seulement les entrées les plus récentes
   */
  private cleanupCache(): void {
    if (this.cache.size > this.MAX_CACHE_SIZE) {
      // Convertir en array, trier par timestamp, garder les plus récents
      const entries = Array.from(this.cache.entries())
        .sort((a, b) => new Date(b[1].timestamp).getTime() - new Date(a[1].timestamp).getTime())
        .slice(0, this.MAX_CACHE_SIZE);
      
      // Recréer le cache avec les entrées conservées
      this.cache.clear();
      entries.forEach(([id, response]) => {
        this.cache.set(id, response);
      });
      
      console.log('🧹 [Response Cache] Cache nettoyé, taille actuelle:', this.cache.size);
    }
  }

  /**
   * Vide complètement le cache
   */
  clearCache(): void {
    this.cache.clear();
    console.log('🗑️ [Response Cache] Cache vidé complètement');
  }

  /**
   * Retourne la taille actuelle du cache
   */
  getCacheSize(): number {
    return this.cache.size;
  }

  /**
   * Retourne toutes les entrées du cache (pour debug)
   */
  getAllEntries(): CachedResponse[] {
    return Array.from(this.cache.values());
  }
}

// Instance singleton
export const responseCacheService = new ResponseCacheService();
export default responseCacheService;