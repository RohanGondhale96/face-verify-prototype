require('dotenv').config();
const express = require('express');
// const vision = require('@google-cloud/vision');
const path = require('path');

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname)));

 // const client = new vision.ImageAnnotatorClient({
  //  apiKey: process.env.GOOGLE_VISION_API_KEY,
 // });

// app.post('/detect-face', async (req, res) => {
//   try {
//     const { image } = req.body;
//     if (!image) {
//       return res.status(400).json({ error: 'No image provided' });
//     }
//     const base64Image = image.replace(/^data:image\/\w+;base64,/, '');
//     const [result] = await client.faceDetection({
//       image: { content: base64Image },
//     });
//     const faces = result.faceAnnotations;
//     if (!faces || faces.length === 0) {
//       return res.json({ success: false, message: 'No face detected.', faces: [] });
//     }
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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});