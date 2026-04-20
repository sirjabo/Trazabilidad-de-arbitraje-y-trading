import type { VercelRequest, VercelResponse } from '@vercel/node';

type ParseCsvRequest = {
  content: string;
  filename: string;
};

type ParseCsvResponse = {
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
Analizás el contenido de un archivo CSV/TXT exportado de cualquier exchange o banco
(Bybit, Binance, Lemon Cash, Uala, Brubank, OKX, Fiwind, Naranja X, Ripio, etc.)
y extraés las operaciones de compra/venta de criptomonedas.

Devolvé SOLO un JSON válido con esta estructura exacta, sin markdown, sin texto extra:
{
  "exchange": "nombre del exchange detectado",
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
- QTY negativo en Bybit/Binance P2P = venta (recibe ARS), positivo = compra
- Si no hay precio ARS, dejarlo en null
- Ignorar depósitos, retiros y fees que no sean operaciones P2P
- Detectar el exchange del nombre del archivo o del contenido`;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { content, filename } = req.body as ParseCsvRequest;

    if (!content || !filename) {
      return res.status(400).json({ error: 'Missing content or filename' });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Missing OPENROUTER_API_KEY' });
    }

    // Truncate content to 12000 chars
    const truncatedContent = content.slice(0, 12000);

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
            content: `Nombre del archivo: ${filename}\n\nContenido:\n${truncatedContent}`,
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
              content: `Nombre del archivo: ${filename}\n\nContenido:\n${truncatedContent}`,
            },
          ],
          temperature: 0.1,
          max_tokens: 2000,
        }),
      });

      if (!fallbackResponse.ok) {
        const fallbackError = await fallbackResponse.text();
        console.error('Fallback error:', fallbackError);
        return res.status(500).json({ error: 'Failed to parse CSV with AI' });
      }

      const data = await fallbackResponse.json();
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        return res.status(500).json({ error: 'No response from AI' });
      }

      const parsed: ParseCsvResponse = JSON.parse(content);
      return res.status(200).json(parsed);
    }

    const data = await response.json();
    const content_text = data.choices?.[0]?.message?.content;

    if (!content_text) {
      return res.status(500).json({ error: 'No response from AI' });
    }

    const parsed: ParseCsvResponse = JSON.parse(content_text);
    return res.status(200).json(parsed);
  } catch (error) {
    console.error('Parse CSV error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}
