const express = require('express');
const router = express.Router();
const translationService = require('../services/translation');

/**
 * @route   GET /api/translation/languages
 * @desc    Get all supported languages
 * @access  Public
 */
router.get('/languages', (req, res) => {
  try {
    const languages = translationService.getSupportedLanguages();
    res.json({
      success: true,
      count: languages.length,
      languages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch languages',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/translation/translate
 * @desc    Translate text
 * @access  Public (temporarily, will make private later)
 */
router.post('/translate', async (req, res) => {
  try {
    const { text, targetLang, sourceLang = 'auto' } = req.body;

    if (!text || !targetLang) {
      return res.status(400).json({
        success: false,
        message: 'Text and target language are required'
      });
    }

    const translation = await translationService.translateText(text, targetLang, sourceLang);
    
    console.log(`Translation request: ${text.substring(0, 50)}...`);

    res.json({
      success: true,
      translation
    });
  } catch (error) {
    console.error('Translation route error:', error);
    res.status(500).json({
      success: false,
      message: 'Translation failed',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/translation/detect
 * @desc    Detect language of text
 * @access  Public (temporarily)
 */
router.post('/detect', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Text is required for language detection'
      });
    }

    const detection = await translationService.detectLanguage(text);

    res.json({
      success: true,
      detection
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Language detection failed',
      error: error.message
    });
  }
});

module.exports = router;
