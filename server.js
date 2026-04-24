require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname)));

// const vision = require('@google-cloud/vision');
// const client = new vision.ImageAnnotatorClient({
//   apiKey: process.env.GOOGLE_VISION_API_KEY,
// });

// app.post('/detect-face', async (req, res) => {
//   try {
//     const { image } = req.body;
//     if (!image) return res.status(400).json({ error: 'No image provided' });
//     const base64Image = image.replace(/^data:image\/\w+;base64,/, '');
//     const [result] = await client.faceDetection({ image: { content: base64Image } });
//     const faces = result.faceAnnotations;
//     if (!faces || faces.length === 0) return res.json({ success: false, message: 'No face detected.', faces: [] });
//     const faceData = faces.map((face) => ({
//       confidence: (face.detectionConfidence * 100).toFixed(1),
//       joyLikelihood: face.joyLikelihood,
//       eyesOpen: face.leftEyeOpenProbability,
//     }));
//     return res.json({ success: true, faces: faceData, totalFaces: faces.length });
//   } catch (error) {
//     console.error('Vision API error:', error);
//     return res.status(500).json({ error: 'Failed to process image', details: error.message });
//   }
// });

app.post('/verify-photo', async (req, res) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({ error: 'No image provided' });
    }

    const base64Image = image.replace(/^data:image\/\w+;base64,/, '');

    const prompt = `You are a photo verification system for an identity verification process.
Analyse this photo and check for the following:
1. Is the person wearing sunglasses or tinted glasses that obscure the eyes?
2. Attire: Normal clothing, no uniforms, no headgear unless for religious reasons.
3. Is the person wearing a mask or face covering that obscures the face?
4. Is the face clearly visible and unobstructed?
5. Is there exactly one face in the photo?
6. It should not be AI generated human image.
7. Image quality: Reject only if severely blurred, completely dark, or completely overexposed. Minor quality issues from standard webcams are acceptable.


Respond ONLY in this exact JSON format with no extra text:
{
  "pass": true or false,
  "reason": "brief reason if failed, empty string if passed"
}

Pass only if: no sunglasses, no mask, no uniform, no non-religious headgear, face clearly visible, exactly one real human face, image is not severely blurred or completely dark/overexposed.
Fail if any of these conditions are not met.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: 'image/jpeg',
                  data: base64Image
                }
              }
            ]
          }]
        })
      }
    );

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const clean = rawText.replace(/```json|```/g, '').trim();
    const result = JSON.parse(clean);

    return res.json({
      success: result.pass,
      message: result.pass
        ? 'Photo verified and submitted successfully'
        : 'Photo not accepted. Please retake your photo without sunglasses or headwear or mask etc...',
    });

  } catch (error) {
    console.error('Gemini API error:', error);
    return res.status(500).json({
      error: 'Failed to verify photo',
      details: error.message,
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});