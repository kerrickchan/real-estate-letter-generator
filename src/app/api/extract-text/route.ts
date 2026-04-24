import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromImage } from '@/lib/anthropic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageBase64, mediaType } = body;

    if (!imageBase64 || !mediaType) {
      return NextResponse.json(
        { success: false, error: '缺少必要欄位：imageBase64、mediaType' },
        { status: 400 }
      );
    }

    // Validate media type
    const validMediaTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validMediaTypes.includes(mediaType)) {
      return NextResponse.json(
        { success: false, error: '不支援的圖片格式' },
        { status: 400 }
      );
    }

    const extractedText = await extractTextFromImage(imageBase64, mediaType);

    return NextResponse.json({
      success: true,
      text: extractedText,
    });
  } catch (error) {
    console.error('Extract text error:', error);
    return NextResponse.json(
      { success: false, error: '辨識圖片時發生錯誤，請稍後再試' },
      { status: 500 }
    );
  }
}
