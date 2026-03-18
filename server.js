const express    = require('express');
const { google } = require('googleapis');
const { exec }   = require('child_process');
const cors       = require('cors');

const app     = express();
const PORT    = 3000;
const API_KEY = 'BURAYA_API_ANAHTARINI_YAZ';

const BACKEND_URL = 'https://astigmatically-unreverberative-jacob.ngrok-free.dev';


app.use(cors());

app.get('/api/search', async (req, res) => {
  const { q, max = 20 } = req.query;
  try {
    const response = await youtube.search.list({
      part: ['snippet'],
      q: `radyo tiyatrosu ${q}`,
      type: ['video'],
      maxResults: parseInt(max),
      relevanceLanguage: 'tr',
      regionCode: 'TR',
    });
    const items = response.data.items.map(item => ({
      id:          item.id.videoId,
      ytId:        item.id.videoId,
      title:       item.snippet.title,
      channel:     item.snippet.channelTitle,
      date:        item.snippet.publishedAt?.slice(0, 10) || '',
      duration:    '—',
      durationSec: 1800,
      views:       '—',
      genre:       'belirsiz',
    }));
    res.json({ items });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/audio/:videoId', (req, res) => {
  const url = `https://www.youtube.com/watch?v=${req.params.videoId}`;
  exec(`yt-dlp -f bestaudio -g "${url}"`, { timeout: 30000 }, (err, stdout, stderr) => {
    if (err) {
      console.error('yt-dlp hatası:', stderr);
      return res.status(500).json({ error: err.message });
    }
    const audioUrl = stdout.trim();
    console.log('Ses URL bulundu:', audioUrl.substring(0, 60) + '...');
    res.json({ url: audioUrl });
  });
});

app.listen(PORT, () => {
  console.log(`✅ Backend çalışıyor: http://localhost:${PORT}`);
});
