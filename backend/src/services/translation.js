const translate = require('translate-google');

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
   * REAL-TIME translation using translate-google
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

      console.log(`?? REAL-TIME Translating: "${text.substring(0, 50)}..." to ${targetLang}`);

      // Use translate-google package (works in real-time)
      const translatedText = await translate(text, { 
        to: targetLang,
        from: sourceLang === 'auto' ? null : sourceLang
      });

      console.log(`? Translation successful: ${translatedText.substring(0, 50)}...`);

      return {
        originalText: text,
        translatedText: translatedText,
        sourceLanguage: sourceLang === 'auto' ? this.detectLanguageSimple(text) : sourceLang,
        targetLanguage: targetLang,
        confidence: 0.95,
        isRealTranslation: true,
        note: 'Real-time Google Translate'
      };

    } catch (error) {
      console.error('? Translation error:', error.message);
      
      // Fallback to simple translations if API fails
      return this.getSmartFallback(text, targetLang, sourceLang);
    }
  }

  /**
   * Simple language detection
   */
  detectLanguageSimple(text) {
    const patterns = [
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

    for (const { lang, pattern } of patterns) {
      if (pattern.test(text)) {
        return lang;
      }
    }
    return 'en';
  }

  /**
   * Smart fallback translations
   */
  getSmartFallback(text, targetLang, sourceLang) {
    // Common phrases for better fallback
    const commonPhrases = {
      'hi': {
        'hello': '??????',
        'hello world': '?????? ??????',
        'how are you': '?? ???? ???',
        'thank you': '???????',
        'good morning': '??? ??????',
        'what is your name': '???????? ??? ???? ??',
        'i love you': '??? ????? ????? ???? ???',
        'where are you': '??? ???? ??',
        'how much': '?????',
        'yes': '???',
        'no': '????',
        'please': '?????',
        'sorry': '???? ?????',
        'help': '???'
      },
      'es': {
        'hello': 'hola',
        'hello world': 'hola mundo',
        'how are you': 'cómo estás',
        'thank you': 'gracias',
        'good morning': 'buenos días',
        'what is your name': 'cuál es tu nombre',
        'i love you': 'te amo',
        'where are you': 'dónde estás',
        'how much': 'cuánto',
        'yes': 'sí',
        'no': 'no',
        'please': 'por favor',
        'sorry': 'lo siento',
        'help': 'ayuda'
      },
      'fr': {
        'hello': 'bonjour',
        'hello world': 'bonjour le monde',
        'how are you': 'comment allez-vous',
        'thank you': 'merci',
        'good morning': 'bonjour',
        'what is your name': 'quel est votre nom',
        'i love you': 'je t\'aime',
        'where are you': 'où es-tu',
        'how much': 'combien',
        'yes': 'oui',
        'no': 'non',
        'please': 's\'il vous plaît',
        'sorry': 'désolé',
        'help': 'aider'
      }
    };

    const lowerText = text.toLowerCase().trim();
    const langPhrases = commonPhrases[targetLang];
    
    // Check for exact matches
    if (langPhrases && langPhrases[lowerText]) {
      return {
        originalText: text,
        translatedText: langPhrases[lowerText],
        sourceLanguage: sourceLang,
        targetLanguage: targetLang,
        confidence: 0.9,
        isFallback: true,
        note: 'Common phrase translation'
      };
    }

    // Check for partial matches
    if (langPhrases) {
      for (const [phrase, translation] of Object.entries(langPhrases)) {
        if (lowerText.includes(phrase)) {
          return {
            originalText: text,
            translatedText: translation,
            sourceLanguage: sourceLang,
            targetLanguage: targetLang,
            confidence: 0.8,
            isFallback: true,
            note: 'Partial match translation'
          };
        }
      }
    }

    // Generic fallback
    return {
      originalText: text,
      translatedText: `[${this.supportedLanguages[targetLang] || targetLang}]: ${text}`,
      sourceLanguage: sourceLang,
      targetLanguage: targetLang,
      confidence: 0.5,
      isFallback: true,
      note: 'For real translations, internet connection is required'
    };
  }

  /**
   * Detect language
   */
  async detectLanguage(text) {
    try {
      const detectedLang = this.detectLanguageSimple(text);
      return {
        language: detectedLang,
        confidence: 0.8,
        name: this.supportedLanguages[detectedLang] || detectedLang
      };
    } catch (error) {
      return {
        language: 'en',
        confidence: 0.5,
        name: 'English'
      };
    }
  }
}

module.exports = new TranslationService();
