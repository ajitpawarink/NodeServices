const express = require("express");
const router = express.Router();

// Example: Send email
router.post("/send-email", (req, res) => {
  const { to, subject, body } = req.body;
  if (!to || !subject || !body) return res.status(400).json({ ok: false, error: "Missing fields" });

  // TODO: integrate with nodemailer / SendGrid
  res.json({ ok: true, to, subject, body });
});

module.exports = router;
