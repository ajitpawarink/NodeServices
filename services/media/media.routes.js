const express = require("express");
const router = express.Router();

// Example: upload endpoint
router.post("/upload", (req, res) => {
  // TODO: handle file uploads with multer / cloud storage
  res.json({ ok: true, message: "File uploaded successfully" });
});

module.exports = router;
