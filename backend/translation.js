const { translate } = require('@vitalets/google-translate-api');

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
  }

  /**
   * Get all supported languages
   */
  getSupportedLanguages() {
    return Object.entries(this.supportedLanguages).map(([code, name]) => ({
      code,
      name,
      flag: this.getFlagForLanguage(code)
    }));
  }

  getFlagForLanguage(code) {
    const flagMap = {
      'en': '????', 'hi': '????', 'es': '????', 'fr': '????',
      'de': '????', 'zh-CN': '????', 'ja': '????', 'ar': '????',
      'bn': '????', 'te': '????', 'ta': '????', 'mr': '????',
      'gu': '????', 'kn': '????', 'ml': '????', 'pa': '????',
      'or': '????', 'ur': '????', 'ru': '????', 'pt': '????',
      'it': '????', 'ko': '????'
    };
    return flagMap[code] || '??';
  }

  /**
   * Translate text using REAL Google Translate API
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

      console.log(`?? Translating: "${text.substring(0, 50)}..." from ${sourceLang} to ${targetLang}`);

      // Use REAL Google Translate API
      const result = await translate(text, {
        to: targetLang,
        from: sourceLang === 'auto' ? undefined : sourceLang
      });

      console.log(`? Translation successful: ${result.text.substring(0, 50)}...`);

      return {
        originalText: text,
        translatedText: result.text,
        sourceLanguage: result.from.language.iso,
        targetLanguage: targetLang,
        confidence: result.from.language.confidence || 1.0,
        isRealTranslation: true
      };

    } catch (error) {
      console.error('? Google Translate API error:', error.message);
      
      // Fallback for common phrases if API fails
      return this.getFallbackTranslation(text, targetLang, sourceLang);
    }
  }

  /**
   * Fallback translations for common phrases (when API is unavailable)
   */
  getFallbackTranslation(text, targetLang, sourceLang) {
    const commonTranslations = {
      'hi': {
        'Hello': '??????',
        'How are you?': '?? ???? ????',
        'Thank you': '???????',
        'Good morning': '??? ??????',
        'Good night': '??? ??????',
        'What is your name?': '???????? ??? ???? ???',
        'Where are you from?': '??? ???? ?? ???',
        'I love you': '??? ????? ????? ???? ???',
        'Help me': '???? ??? ???',
        'How much does this cost?': '?? ????? ???'
      },
      'es': {
        'Hello': 'Hola',
        'How are you?': '¿Cómo estás?',
        'Thank you': 'Gracias',
        'Good morning': 'Buenos días',
        'Good night': 'Buenas noches',
        'What is your name?': '¿Cómo te llamas?',
        'Where are you from?': '¿De dónde eres?',
        'I love you': 'Te amo',
        'Help me': 'Ayúdame',
        'How much does this cost?': '¿Cuánto cuesta esto?'
      },
      'fr': {
        'Hello': 'Bonjour',
        'How are you?': 'Comment allez-vous?',
        'Thank you': 'Merci',
        'Good morning': 'Bonjour',
        'Good night': 'Bonne nuit',
        'What is your name?': 'Comment vous appelez-vous?',
        'Where are you from?': "D'où venez-vous?",
        'I love you': 'Je t\'aime',
        'Help me': 'Aidez-moi',
        'How much does this cost?': 'Combien ça coûte?'
      }
    };

    const normalizedText = text.trim();
    const langTranslations = commonTranslations[targetLang];
    
    if (langTranslations && langTranslations[normalizedText]) {
      return {
        originalText: text,
        translatedText: langTranslations[normalizedText],
        sourceLanguage: sourceLang,
        targetLanguage: targetLang,
        confidence: 0.9,
        isFallback: true,
        note: 'Common phrase translation'
      };
    }

    // Generic fallback
    return {
      originalText: text,
      translatedText: `[${this.supportedLanguages[targetLang] || targetLang}]: ${text}`,
      sourceLanguage: sourceLang,
      targetLanguage: targetLang,
      confidence: 0.5,
      isFallback: true,
      note: 'For real translations, Google Translate API is required'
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

      // Use Google Translate for language detection
      const result = await translate(text, { to: 'en' });
      
      return {
        language: result.from.language.iso,
        confidence: result.from.language.confidence || 0.8,
        name: this.supportedLanguages[result.from.language.iso] || result.from.language.iso
      };
    } catch (error) {
      console.error('Language detection error:', error);
      
      // Simple fallback detection
      const detectionPatterns = [
        { lang: 'hi', pattern: /[\u0900-\u097F]/ },
        { lang: 'bn', pattern: /[\u0980-\u09FF]/ },
        { lang: 'ta', pattern: /[\u0B80-\u0BFF]/ },
        { lang: 'te', pattern: /[\u0C00-\u0C7F]/ },
        { lang: 'ar', pattern: /[\u0600-\u06FF]/ },
        { lang: 'zh-CN', pattern: /[\u4E00-\u9FFF]/ },
        { lang: 'ja', pattern: /[\u3040-\u309F\u30A0-\u30FF]/ },
        { lang: 'ko', pattern: /[\uAC00-\uD7AF]/ },
        { lang: 'ru', pattern: /[\u0400-\u04FF]/ },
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

      // Default to English
      return {
        language: 'en',
        confidence: 0.7,
        name: 'English'
      };
    }
  }
}

module.exports = new TranslationService();
