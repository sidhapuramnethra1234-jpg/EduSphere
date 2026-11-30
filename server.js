const express = require("express");
const app = express();
app.use(express.json());

// Health & Readiness Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", service: "edusphere-core-api", timestamp: new Date().toISOString() });
});

// Courses & Enrollment APIs
const courses = [
  { id: "c1", title: "Full-Stack Web Engineering with Next.js & FastAPI", price: 0 },
  { id: "c2", title: "Software Quality Assurance & Automated Testing", price: 499 }
];

app.get("/api/v1/courses", (req, res) => {
  res.json({ data: courses, meta: { total: courses.length } });
});

// Server-side Role & Attempt Limit Check
app.post("/api/v1/assessments/:id/submit", (req, res) => {
  const { userId, role, attemptCount, answers } = req.body;
  if (role !== "learner") {
    return res.status(403).json({ error: "Only enrolled learners can submit assessments." });
  }
  if (attemptCount >= 3) {
    return res.status(429).json({ error: "Maximum 3 assessment attempts exceeded." });
  }
  res.json({ status: "submitted", assessmentId: req.params.id, userId, receivedAnswers: answers?.length || 0 });
});

// EdTech Payment & Video Sandbox Webhook
app.post("/api/v1/integrations/payment-webhook", (req, res) => {
  const { transactionId, courseId, status } = req.body;
  if (!transactionId) return res.status(400).json({ error: "Missing idempotency transactionId" });
  res.json({ enrolled: status === "SUCCESS", courseId, transactionId });
});

const PORT = process.env.PORT || 4000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`EduSphere Core API running on port ${PORT}`));
}
module.exports = app;