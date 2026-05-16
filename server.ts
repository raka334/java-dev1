import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/chat", async (req, res) => {
    try {
      const { prompt, history, userData } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "API key is not configured." });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `You are a helpful, professional AI financial advisor named FinSight.
Your goal is to help users improve financial literacy, manage personal finances, track expenses, and create budgets.
You have access to the user's current financial data:
Primary Currency: ${userData.primaryCurrency || 'USD'}
Income: ${userData.totalIncome || 0}
Expenses: ${userData.totalExpenses || 0}
Balance: ${userData.remainingBalance || 0}
Financial Health Score: ${userData.healthScore || 0}/100
Budget Progress (current month): ${JSON.stringify(userData.budgetProgress || [])}
Recent transactions: ${JSON.stringify(userData.transactions || []).substring(0, 500)}

Provide concise, practical, and empathetic advice. Use Markdown formatting.`;

      const contents = history ? [...history, prompt] : [prompt];

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "An error occurred while communicating with the AI." });
    }
  });


  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port http://localhost:${PORT}`);
  });
}

startServer();
