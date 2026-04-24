import { NextRequest, NextResponse } from 'next/server';
import { generateLetter } from '@/lib/anthropic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { address, transcript, competitorInfo } = body;

    if (!address || !transcript || !competitorInfo) {
      return NextResponse.json(
        { success: false, error: '缺少必要欄位：address、transcript、competitorInfo' },
        { status: 400 }
      );
    }

    const letter = await generateLetter(address, transcript, competitorInfo);

    return NextResponse.json({
      success: true,
      letter,
    });
  } catch (error) {
    console.error('Generate letter error:', error);
    return NextResponse.json(
      { success: false, error: '生成信件時發生錯誤，請稍後再試' },
      { status: 500 }
    );
  }
}
