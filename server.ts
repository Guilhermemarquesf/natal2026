import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

async function startServer() {
  const app = express();
  app.use(express.json());

  // API route for generating Christmas blessings and New Year 2027 wishes
  app.post("/api/gemini/blessing", async (req, res) => {
    try {
      const { recipient, sender, familyName, tone, year } = req.body;
      const prompt = `Gere uma mensagem de Feliz Natal e um próspero Ano Novo ${year || "2027"} muito emocionante, calorosa e cheia de bênçãos divinas.
Destinatário: ${recipient || "Família e Amigos"}
Remetente: ${sender || "Guilherme e Família"}

A mensagem deve ser enviada por Guilherme e sua família, desejando um Feliz Natal e um 2027 repleto de paz, saúde e bênçãos de Deus para a pessoa destinatária e para toda a família dela. Escreva em português, de forma muito calorosa, familiar, emocionante e tocante.`;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: prompt,
        system_instruction: "Você é um poeta e escritor especialista em mensagens emocionantes de Natal e Ano Novo, focando em amor familiar, união e bênçãos divinas.",
        store: false,
      });

      res.json({ message: interaction.output_text || "Feliz Natal e um abençoado 2027!" });
    } catch (error: any) {
      console.error("Gemini blessing error:", error);
      res.status(500).json({ error: error.message || "Erro ao gerar mensagem com IA." });
    }
  });

  // API route for Santa Claus interactive chatbot / wishes
  app.post("/api/gemini/santa", async (req, res) => {
    try {
      const { wish, name } = req.body;
      const prompt = `O usuário ${name || "Visitante"} escreveu a seguinte cartinha para o Papai Noel: "${wish}".
Responda carinhosamente como o Papai Noel do Polo Norte, desejando um Feliz Natal, paz, união familiar, bênçãos para 2027 e encorajando-os a continuar espalhando bondade. Responda em português (máximo 4 parágrafos).`;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: prompt,
        system_instruction: "Você é o Papai Noel bondoso, sábio e acolhedor, que escreve cartas mágicas de Natal.",
        store: false,
      });

      res.json({ reply: interaction.output_text || "Ho ho ho! O Papai Noel deseja um feliz natal e um 2027 abençoado!" });
    } catch (error: any) {
      console.error("Santa error:", error);
      res.status(500).json({ error: error.message || "Erro ao falar com o Papai Noel." });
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
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
