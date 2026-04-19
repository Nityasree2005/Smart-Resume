import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/analyze", async (req, res) => {
    try {
        const { resumeText, jd } = req.body;

        const prompt = `Analyze resume vs job description and return JSON only.

Resume:
${resumeText.substring(0, 2000)}

Job:
${jd.substring(0, 1500)}

Return JSON:
{
  "matchScore": 75,
  "scoreLabel": "Good Match",
  "verdict": "Short summary",
  "metrics": [
    {"label":"Skills Match","value":70},
    {"label":"Experience Alignment","value":80},
    {"label":"Education Fit","value":60},
    {"label":"Keyword Coverage","value":75}
  ],
  "matchedSkills":["Python"],
  "missingSkills":["Docker"],
  "strengths":["Good projects"],
  "quickWins":["Add keywords"],
  "suggestions":["Improve resume"],
  "summary":"Summary"
}`;

        // 🔥 OLLAMA CALL
        const response = await fetch("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "mistral",
                prompt: prompt,
                stream: false
            })
        });

        const data = await response.json();

        let text = data.response || "{}";

        text = text.replace(/```json|```/g, "").trim();

        let parsed;
        try {
            parsed = JSON.parse(text);
        } catch {
            parsed = { summary: text };
        }

        res.json(parsed);

    } catch (err) {
        console.error("SERVER ERROR:", err);
        res.status(500).json({ error: "Server crashed" });
    }
});

app.listen(3000, () => console.log("✅ Server running on http://localhost:3000"));