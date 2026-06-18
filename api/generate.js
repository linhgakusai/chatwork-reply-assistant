const LEVEL_LABELS = {
  normal: '普通（カジュアルなです・ます調）',
  polite: '丁寧（標準的な敬語）',
  'very-polite': 'とても丁寧（尊敬語・謙譲語を含む格式ある敬語）',
};

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { message, level } = req.body ?? {};

  if (!message || !level) {
    return res.status(400).json({ error: 'メッセージと丁寧レベルを入力してください。' });
  }

  if (!LEVEL_LABELS[level]) {
    return res.status(400).json({ error: '不正な丁寧レベルです。' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'APIキーが設定されていません。管理者に連絡してください。' });
  }

  const prompt = `あなたは日本のビジネスチャット（Chatwork）の返信文を作成するアシスタントです。
非日本語話者が自然で適切な日本語で返信できるよう支援します。

以下のChatworkメッセージへの返信文を作成してください。

【受信メッセージ】
${message}

【丁寧レベル】
${LEVEL_LABELS[level]}

返信文のみ出力してください。説明や補足は不要です。`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      console.error('Gemini API error:', response.status, errorBody);
      return res.status(502).json({ error: 'AIサービスとの通信に失敗しました。しばらく経ってから再試行してください。' });
    }

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!reply) {
      console.error('Empty reply from Gemini:', JSON.stringify(data));
      return res.status(502).json({ error: '返信文の生成に失敗しました。もう一度お試しください。' });
    }

    return res.status(200).json({ reply });
  } catch (err) {
    console.error('Unexpected error:', err);
    return res.status(500).json({ error: '予期しないエラーが発生しました。もう一度お試しください。' });
  }
};
