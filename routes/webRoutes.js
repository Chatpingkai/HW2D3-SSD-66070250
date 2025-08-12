const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('index'); // หรือจะส่งไฟล์ html ก็ได้ตามที่ตั้งไว้
});

router.get('/video', (req, res) => {
  const videoPath = path.join(__dirname, '../video.mp4');

  // เช็คไฟล์ก่อนว่ามีหรือไม่
  if (!fs.existsSync(videoPath)) {
    return res.status(404).send('Video file not found');
  }

  const range = req.headers.range;
  if (!range) {
    return res.status(400).send('Requires Range header');
  }

  const videoSize = fs.statSync(videoPath).size;
  const CHUNK_SIZE = 10 ** 6; // 1MB
  const start = Number(range.replace(/\D/g, ''));
  const end = Math.min(start + CHUNK_SIZE, videoSize - 1);

  const contentLength = end - start + 1;
  const headers = {
    'Content-Range': `bytes ${start}-${end}/${videoSize}`,
    'Accept-Ranges': 'bytes',
    'Content-Length': contentLength,
    'Content-Type': 'video/mp4',
  };

  res.writeHead(206, headers);

  const videoStream = fs.createReadStream(videoPath, { start, end });
  videoStream.pipe(res);
});

module.exports = router;
