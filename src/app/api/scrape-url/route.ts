import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json(
        { success: false, error: '缺少必要欄位：url' },
        { status: 400 }
      );
    }

    // Validate URL
    let validatedUrl: URL;
    try {
      validatedUrl = new URL(url);
    } catch {
      return NextResponse.json(
        { success: false, error: '無效的網址格式' },
        { status: 400 }
      );
    }

    // Fetch the page content
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-TW,zh;q=0.9,en;q=0.8',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: `無法存取該網頁 (狀態碼: ${response.status})` },
        { status: 400 }
      );
    }

    const html = await response.text();

    // Extract text content from HTML
    // Remove script and style elements
    const cleanHtml = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '')
      .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
      .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '');

    // Extract title
    const titleMatch = cleanHtml.match(/<title[^>]*>([^<]*)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : '';

    // Extract meta description
    const descMatch = cleanHtml.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
                      cleanHtml.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i);
    const description = descMatch ? descMatch[1].trim() : '';

    // Extract text content
    const textContent = cleanHtml
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Extract price patterns (common in real estate sites)
    const priceMatches = textContent.match(/(?:總價|價格|售價)[:\s]*([0-9,]+\s*(?:萬|元))/g) ||
                        textContent.match(/([0-9,]+\s*萬\s*元)/g) ||
                        [];
    const price = priceMatches[0] || '';

    // Extract features (bullet points or common real estate terms)
    const features: string[] = [];
    const featureMatches = textContent.match(/(?:坪數|格局|樓層|屋齡|車位)[^，。\n]{0,20}/g);
    if (featureMatches) {
      features.push(...featureMatches.slice(0, 5));
    }

    // Limit content length
    const maxLength = 3000;
    const rawText = textContent.length > maxLength
      ? textContent.substring(0, maxLength) + '...'
      : textContent;

    return NextResponse.json({
      success: true,
      data: {
        title,
        description,
        price,
        features,
        rawText,
      },
    });
  } catch (error) {
    console.error('Scrape URL error:', error);
    return NextResponse.json(
      { success: false, error: '爬取網頁時發生錯誤，請稍後再試' },
      { status: 500 }
    );
  }
}
