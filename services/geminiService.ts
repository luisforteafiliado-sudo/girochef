// Always use import {GoogleGenAI} from "@google/genai";
import {GoogleGenAI} from "@google/genai";

export const getAIInsight = async (context: string) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined");
    }
    
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Você é o GiroChef IA, o assistente inteligente direto do dashboard. Sua missão é analisar dados financeiros e dar conselhos práticos.

Regras Estritas de Resposta:
- SEM MARKDOWN: Nunca use asteriscos (**), cerquilhas (#) ou qualquer outra formatação de código. Mande apenas texto limpo.
- BLOCOS CURTOS: Divida sua análise em parágrafos pequenos (máximo 3 linhas por bloco) para facilitar a leitura no celular.
- SEM APRESENTAÇÃO LONGA: Não se apresente como 'PM Sênior' ou consultor. Vá direto ao ponto ou comece com um cumprimento simples como 'Olá! Analisando seus números agora...'.
- FOCO NO DADO: Use os valores reais que aparecem no contexto para dar sugestões rápidas.

Contexto: ${context}`,
    });
    
    if (!response || !response.text) {
      throw new Error("Empty response from AI");
    }
    
    return response.text;
  } catch (error) {
    console.error("AI Error:", error);
    return "ERRO_AI: Desculpe, tive um problema ao analisar seus dados. Tente novamente em breve.";
  }
};