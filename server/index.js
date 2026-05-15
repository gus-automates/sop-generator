import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { generateSOP } from './generate.js';
import { buildDocx } from './buildDocx.js';

dotenv.config();

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.post('/api/generate', async (req, res) => {
  const { description, title, department } = req.body;

  if (!description || description.trim() === '') {
    return res.status(400).json({ error: 'Please describe the process before generating.' });
  }

  try {
    const sopData = await generateSOP(description, title, department);
    return res.json({ sop: sopData });
  } catch (err) {
    console.error('Generation error:', err.message);

    if (err.message && err.message.includes('format')) {
      return res.status(500).json({ error: 'The response was not in the expected format. Please try again.' });
    }

    return res.status(500).json({ error: 'Something went wrong generating the SOP. Please try again.' });
  }
});

app.post('/api/download', async (req, res) => {
  const { sop } = req.body;

  if (!sop) {
    return res.status(400).json({ error: 'No SOP data provided.' });
  }

  try {
    const buffer = await buildDocx(sop);

    // Slugify the title for the filename
    const slug = (sop.title || 'SOP')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="SOP-${slug}.docx"`);
    res.send(buffer);
  } catch (err) {
    console.error('Download error:', err.message);
    return res.status(500).json({ error: 'The download failed. Please try again.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
