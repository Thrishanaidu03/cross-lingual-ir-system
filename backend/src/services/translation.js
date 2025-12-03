const { translate } = require('@vitalets/google-translate-api');
const axios = require('axios');

class TranslationService {
  constructor() {
    this.supportedLanguages = {
      'en': 'English',
      'hi': 'Hindi',
      'es': 'Spanish',
      'fr': 'French',
      'de': 'German',
      'zh-CN': 'Chinese (Simplified)',
      'ja': 'Japanese',
      'ar': 'Arabic',
      'bn': 'Bengali',
      'te': 'Telugu',
      'ta': 'Tamil',
      'mr': 'Marathi',
      'gu': 'Gujarati',
      'kn': 'Kannada',
      'ml': 'Malayalam',
      'pa': 'Punjabi',
      'or': 'Odia',
      'ur': 'Urdu',
      'ru': 'Russian',
      'pt': 'Portuguese',
      'it': 'Italian',
      'ko': 'Korean',
    };

    this.languageFlags = {
      'en': '????',
      'hi': '????',
      'es': '????',
      'fr': '????',
      'de': '????',
      'zh-CN': '????',
      'ja': '????',
      'ar': '????',
      'bn': '????',
      'te': '????',
      'ta': '????',
      'mr': '????',
      'gu': '????',
      'kn': '????',
      'ml': '????',
      'pa': '????',
      'or': '????',
      'ur': '????',
      'ru': '????',
      'pt': '????',
      'it': '????',
      'ko': '????',
    };
  }

  /**
   * Get all supported languages
   */
  getSupportedLanguages() {
    return Object.entries(this.supportedLanguages).map(([code, name]) => ({
      code,
      name,
      flag: this.languageFlags[code] || '??'
    }));
  }

  /**
   * Translate text using Google Translate API
   */
  async translateText(text, targetLang, sourceLang = 'auto') {
    try {
      if (!text || !targetLang) {
        throw new Error('Text and target language are required');
      }

      // Check if language is supported
      if (!this.supportedLanguages[targetLang]) {
        throw new Error(`Language '${targetLang}' is not supported`);
      }

      console.log(`Translating from ${sourceLang} to ${targetLang}: ${text.substring(0, 50)}...`);

      try {
        // Use the installed translate package
        const result = await translate(text, { to: targetLang, from: sourceLang });
        return {
          originalText: text,
          translatedText: result.text,
          sourceLanguage: sourceLang === 'auto' ? result.from.language.iso : sourceLang,
          targetLanguage: targetLang,
          confidence: result.from.language.confidence || 1.0
        };
      } catch (apiError) {
        console.warn('Google Translate API failed, using fallback:', apiError.message);
        
        // Method 2: Fallback to simple character mapping for demo
        return this.fallbackTranslation(text, targetLang, sourceLang);
      }
    } catch (error) {
      console.error('Translation error:', error);
      throw error;
    }
  }

  /**
   * Simple fallback translation for demo purposes
   */
  fallbackTranslation(text, targetLang, sourceLang) {
    // This is a simple demo fallback
    const translations = {
      'hi': `[????? ??????]: ${text}`,
      'es': `[Traducción al español]: ${text}`,
      'fr': `[Traduction française]: ${text}`,
      'de': `[Deutsche Übersetzung]: ${text}`,
      'zh-CN': `[????]: ${text}`,
      'ja': `[?????]: ${text}`,
      'bn': `[????? ??????]: ${text}`,
      'ta': `[????? ?????????????]: ${text}`,
      'te': `[?????? ???????]: ${text}`,
      'mr': `[????? ???????]: ${text}`,
      'gu': `[??????? ??????]: ${text}`,
    };

    const translatedText = translations[targetLang] || `[${this.supportedLanguages[targetLang] || targetLang} Translation]: ${text}`;
    
    return {
      originalText: text,
      translatedText,
      sourceLanguage: sourceLang,
      targetLanguage: targetLang,
      confidence: 0.5,
      note: 'Demo translation - for production use Google Translate API key'
    };
  }

  /**
   * Detect language of text
   */
  async detectLanguage(text) {
    try {
      if (!text || text.trim().length < 2) {
        throw new Error('Text too short for language detection');
      }

      // Simple language detection based on character ranges
      const detectionPatterns = [
        { lang: 'hi', pattern: /[\u0900-\u097F]/ }, // Devanagari
        { lang: 'bn', pattern: /[\u0980-\u09FF]/ }, // Bengali
        { lang: 'ta', pattern: /[\u0B80-\u0BFF]/ }, // Tamil
        { lang: 'te', pattern: /[\u0C00-\u0C7F]/ }, // Telugu
        { lang: 'mr', pattern: /[\u0900-\u097F]/ }, // Marathi (uses Devanagari)
        { lang: 'gu', pattern: /[\u0A80-\u0AFF]/ }, // Gujarati
        { lang: 'kn', pattern: /[\u0C80-\u0CFF]/ }, // Kannada
        { lang: 'ml', pattern: /[\u0D00-\u0D7F]/ }, // Malayalam
        { lang: 'pa', pattern: /[\u0A00-\u0A7F]/ }, // Gurmukhi
        { lang: 'ar', pattern: /[\u0600-\u06FF]/ }, // Arabic
        { lang: 'zh-CN', pattern: /[\u4E00-\u9FFF]/ }, // Chinese
        { lang: 'ja', pattern: /[\u3040-\u309F\u30A0-\u30FF]/ }, // Japanese
        { lang: 'ko', pattern: /[\uAC00-\uD7AF]/ }, // Korean
        { lang: 'ru', pattern: /[\u0400-\u04FF]/ }, // Russian
      ];

      for (const { lang, pattern } of detectionPatterns) {
        if (pattern.test(text)) {
          return {
            language: lang,
            confidence: 0.9,
            name: this.supportedLanguages[lang] || lang
          };
        }
      }

      // Default to English for Latin script
      return {
        language: 'en',
        confidence: 0.7,
        name: 'English'
      };
    } catch (error) {
      console.error('Language detection error:', error);
      return {
        language: 'en',
        confidence: 0.5,
        name: 'English'
      };
    }
  }

  /**
   * Batch translate multiple texts
   */
  async batchTranslate(texts, targetLang, sourceLang = 'auto') {
    const translations = [];
    for (const text of texts) {
      try {
        const translation = await this.translateText(text, targetLang, sourceLang);
        translations.push(translation);
      } catch (error) {
        translations.push({
          originalText: text,
          translatedText: `[Translation failed]: ${text}`,
          sourceLanguage: sourceLang,
          targetLanguage: targetLang,
          error: error.message
        });
      }
    }
    return translations;
  }
}

module.exports = new TranslationService();
