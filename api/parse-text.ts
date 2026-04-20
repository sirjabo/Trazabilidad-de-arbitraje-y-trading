import type { VercelRequest, VercelResponse } from '@vercel/node';

type ParseTextRequest = {
  texto: string;
};

type ParseTextResponse = {
  exchange: string;
  moneda: string;
  operaciones: Array<{
    fecha: string;
    lado: 'compra' | 'venta';
    montoCrypto: number;
    precioUnitarioARS: number | null;
    montoARS: number | null;
    comision: number;
    contraparte: string;
    notas: string;
  }>;
  advertencias: string[];
};

const systemPrompt = `Sos un extractor de operaciones financieras cripto P2P.
Analizás texto libre que describe operaciones de compra/venta de criptomonedas
en exchanges P2P (Bybit, Binance, Lemon Cash, Uala, etc.) y extraés los detalles.

Devolvé SOLO un JSON válido con esta estructura exacta, sin markdown, sin texto extra:
{
  "exchange": "nombre del exchange detectado o 'Manual'",
  "moneda": "USDT",
  "operaciones": [
    {
      "fecha": "ISO 8601",
      "lado": "compra" o "venta",
      "montoCrypto": número,
      "precioUnitarioARS": número o null,
      "montoARS": número o null,
      "comision": número,
      "contraparte": "",
      "notas": "descripción breve"
    }
  ],
  "advertencias": []
}

Reglas:
- Si no hay fecha clara, usar hoy
- Si no hay precio ARS, dejarlo en null
- Extraer cualquier información disponible
- Si hay ambigüedad, poner advertencia`;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { texto } = req.body as ParseTextRequest;

    if (!texto) {
      return res.status(400).json({ error: 'Missing texto' });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Missing OPENROUTER_API_KEY' });
    }

    const truncatedText = texto.slice(0, 12000);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://arb-tracker.vercel.app',
        'X-Title': 'ARB Tracker',
      },
      body: JSON.stringify({
        model: 'deepseek/deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `Texto:\n${truncatedText}`,
          },
        ],
        temperature: 0.1,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenRouter error:', error);

      // Fallback to Gemini Flash
      const fallbackResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://arb-tracker.vercel.app',
          'X-Title': 'ARB Tracker',
        },
        body: JSON.stringify({
          model: 'google/gemini-flash-1.5',
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: `Texto:\n${truncatedText}`,
            },
          ],
          temperature: 0.1,
          max_tokens: 2000,
        }),
      });

      if (!fallbackResponse.ok) {
        const fallbackError = await fallbackResponse.text();
        console.error('Fallback error:', fallbackError);
        return res.status(500).json({ error: 'Failed to parse text with AI' });
      }

      const data = await fallbackResponse.json();
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        return res.status(500).json({ error: 'No response from AI' });
      }

      const parsed: ParseTextResponse = JSON.parse(content);
      return res.status(200).json(parsed);
    }

    const data = await response.json();
    const content_text = data.choices?.[0]?.message?.content;

    if (!content_text) {
      return res.status(500).json({ error: 'No response from AI' });
    }

    const parsed: ParseTextResponse = JSON.parse(content_text);
    return res.status(200).json(parsed);
  } catch (error) {
    console.error('Parse text error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}
