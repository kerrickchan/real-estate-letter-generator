import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export const SYSTEM_PROMPT = `你是一位親切專業的房仲顧問，擅長撰寫讓屋主感到溫暖且信任的開發信。

寫信原則：
1. 語氣親切溫暖，像鄰居聊天般自然
2. 展現專業但不推銷，讓屋主感受到被尊重
3. 結合實際市場資訊（同業廣告），證明你確實了解行情
4. 每封信控制在 300-400 字，簡潔有力
5. 結尾留下開放的對話空間，不給壓力
6. 不要說「根據謄本顯示」這種機械化開場，要自然帶入
7. 不要過度承諾或保證銷售價格

信件結構：
1. 開場：簡短問候，自然提及房源，展現你對這個區域的了解
2. 市場觀察：引用同業廣告資訊，具體說明類似物件的市場狀況
3. 服務價值：簡單說明你能為屋主帶來什麼幫助（省時、專業、安心）
4. 行動呼籲：溫和邀請進一步交流，讓屋主感到沒有壓力

請用繁體中文撰寫，語氣像是一位有經驗、值得信賴的在地房仲顧問。`;

export async function generateLetter(address: string, transcript: string, competitorInfo: string) {
  const prompt = `請根據以下資訊，撰寫一封親切溫暖的房仲開發信給屋主：

【房屋地址】
${address}

【謄本資訊】
${transcript}

【同業廣告內容】
${competitorInfo}

請撰寫一封讓屋主願意回覆的開發信。`;

  const response = await anthropic.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = response.content[0];
  if (content.type === 'text') {
    return content.text;
  }
  throw new Error('Unexpected response format from Claude API');
}

export async function extractTextFromImage(base64Image: string, mediaType: string) {
  const response = await anthropic.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 4096,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: mediaType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
            data: base64Image,
          },
        },
        {
          type: 'text',
          text: '請仔細閱讀這份房屋謄本，提取所有關鍵資訊，包括：房屋地址、所有權人、登記日期、建物面積、土地面積、用途、是否有抵押權或其他限制等。請以條列式整理，方便閱讀。',
        },
      ],
    }],
  });

  const content = response.content[0];
  if (content.type === 'text') {
    return content.text;
  }
  throw new Error('Unexpected response format from Claude API');
}

export { anthropic };
