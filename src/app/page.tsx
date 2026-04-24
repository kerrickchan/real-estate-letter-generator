'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Home, FileText, Link2, Loader2, Copy, Check, Sparkles, RefreshCw } from 'lucide-react';

export default function HomePage() {
  const [address, setAddress] = useState('');
  const [transcriptText, setTranscriptText] = useState('');
  const [transcriptImage, setTranscriptImage] = useState<string | null>(null);
  const [competitorUrl, setCompetitorUrl] = useState('');
  const [competitorInfo, setCompetitorInfo] = useState('');
  const [generatedLetter, setGeneratedLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('圖片檔案過大，請選擇小於 5MB 的檔案');
      return;
    }

    setIsExtracting(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const base64Data = base64.split(',')[1];
        const mediaType = file.type;

        const response = await fetch('/api/extract-text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: base64Data, mediaType }),
        });

        const data = await response.json();

        if (data.success) {
          setTranscriptText(data.text);
          setTranscriptImage(base64);
        } else {
          setError(data.error || '圖片辨識失敗');
        }
        setIsExtracting(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError('圖片上傳失敗');
      setIsExtracting(false);
    }
  }, []);

  const handleScrapeUrl = useCallback(async () => {
    if (!competitorUrl) {
      setError('請輸入同業廣告網址');
      return;
    }

    setIsScraping(true);
    setError(null);

    try {
      const response = await fetch('/api/scrape-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: competitorUrl }),
      });

      const data = await response.json();

      if (data.success) {
        const info = `標題：${data.data.title || '無'}
價格：${data.data.price || '無'}
描述：${data.data.description || '無'}
特色：${data.data.features?.join(', ') || '無'}

詳細內容：
${data.data.rawText}`;
        setCompetitorInfo(info);
      } else {
        setError(data.error || '網頁爬取失敗');
      }
    } catch (err) {
      setError('網頁爬取失敗');
    } finally {
      setIsScraping(false);
    }
  }, [competitorUrl]);

  const handleGenerate = useCallback(async () => {
    if (!address || !transcriptText || !competitorInfo) {
      setError('請填寫所有必要欄位');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address,
          transcript: transcriptText,
          competitorInfo,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setGeneratedLetter(data.letter);
      } else {
        setError(data.error || '信件生成失敗');
      }
    } catch (err) {
      setError('信件生成失敗');
    } finally {
      setIsLoading(false);
    }
  }, [address, transcriptText, competitorInfo]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(generatedLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [generatedLetter]);

  return (
    <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 mb-4 shadow-lg">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-3">
            房仲開發信產生器
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            輸入房屋資訊，AI 幫你寫出專業又親切的開發信
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Input Section */}
          <div className="space-y-6">
            {/* Address Input */}
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Home className="w-5 h-5 text-blue-500" />
                  房屋地址
                </CardTitle>
                <CardDescription>輸入要開發的物件地址</CardDescription>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="例如：台北市大安區復興南路一段 100 號"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="h-11"
                />
              </CardContent>
            </Card>

            {/* Transcript Input */}
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="w-5 h-5 text-green-500" />
                  謄本資訊
                </CardTitle>
                <CardDescription>上傳謄本圖片或手動輸入文字</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="text" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-4">
                    <TabsTrigger value="text">文字輸入</TabsTrigger>
                    <TabsTrigger value="image">圖片上傳</TabsTrigger>
                  </TabsList>
                  <TabsContent value="text">
                    <Textarea
                      placeholder="請貼上謄本內容..."
                      value={transcriptText}
                      onChange={(e) => setTranscriptText(e.target.value)}
                      className="min-h-[150px] resize-none"
                    />
                  </TabsContent>
                  <TabsContent value="image">
                    <div className="space-y-4">
                      <Label
                        htmlFor="transcript-image"
                        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <svg className="w-8 h-8 mb-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                          <p className="text-sm text-slate-500">
                            {isExtracting ? '辨識中...' : '點擊上傳謄本圖片'}
                          </p>
                          <p className="text-xs text-slate-400 mt-1">支援 JPG、PNG 格式（最大 5MB）</p>
                        </div>
                        <input
                          id="transcript-image"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageUpload}
                          disabled={isExtracting}
                        />
                      </Label>
                      {transcriptImage && (
                        <div className="relative">
                          <img
                            src={transcriptImage}
                            alt="Uploaded transcript"
                            className="max-h-40 rounded-lg border border-slate-200"
                          />
                          <button
                            onClick={() => { setTranscriptImage(null); setTranscriptText(''); }}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      )}
                      {transcriptText && (
                        <Textarea
                          value={transcriptText}
                          onChange={(e) => setTranscriptText(e.target.value)}
                          className="min-h-[100px] text-sm"
                          placeholder="辨識結果或手動輸入..."
                        />
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Competitor URL Input */}
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Link2 className="w-5 h-5 text-purple-500" />
                  同業廣告
                </CardTitle>
                <CardDescription>輸入同業的廣告網址以取得市場資訊</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="https://..."
                    value={competitorUrl}
                    onChange={(e) => setCompetitorUrl(e.target.value)}
                    className="flex-1 h-11"
                  />
                  <Button
                    onClick={handleScrapeUrl}
                    disabled={isScraping || !competitorUrl}
                    variant="outline"
                    className="h-11 px-4"
                  >
                    {isScraping ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      '抓取'
                    )}
                  </Button>
                </div>
                <Textarea
                  placeholder="抓取的內容會顯示在這裡，您也可以手動輸入..."
                  value={competitorInfo}
                  onChange={(e) => setCompetitorInfo(e.target.value)}
                  className="min-h-[120px] resize-none"
                />
              </CardContent>
            </Card>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={isLoading || !address || !transcriptText || !competitorInfo}
              className="w-full h-12 text-lg font-medium bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  AI 生成中...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  產生開發信
                </>
              )}
            </Button>
          </div>

          {/* Output Section */}
          <div>
            <Card className="shadow-sm border-slate-200 h-full">
              <CardHeader className="pb-3 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileText className="w-5 h-5 text-slate-400" />
                    開發信預覽
                  </CardTitle>
                  {generatedLetter && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopy}
                        className="h-8"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 mr-1 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4 mr-1" />
                        )}
                        {copied ? '已複製' : '複製'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleGenerate}
                        disabled={isLoading}
                        className="h-8"
                      >
                        <RefreshCw className="w-4 h-4 mr-1" />
                        重新生成
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {generatedLetter ? (
                  <div className="prose prose-slate max-w-none">
                    <div className="whitespace-pre-wrap text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-6 border border-slate-100">
                      {generatedLetter}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                    <FileText className="w-16 h-16 mb-4 opacity-30" />
                    <p className="text-center">
                      填寫左側資訊並點擊「產生開發信」
                      <br />
                      AI 將為您生成專業的開發信
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-sm text-slate-400">
          <p>房仲開發信產生器 · 讓 AI 成為您的得力助手</p>
        </footer>
      </div>
    </main>
  );
}
