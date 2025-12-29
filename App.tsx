
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from './components/Navbar';
import CameraModal from './components/CameraModal';
import { AppState, ImageFile } from './types';
import { performOCR } from './services/geminiService';

const App: React.FC = () => {
  const [image, setImage] = useState<ImageFile | null>(null);
  const [result, setResult] = useState<string>('');
  const [status, setStatus] = useState<AppState>(AppState.IDLE);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      setImage({
        file,
        previewUrl: URL.createObjectURL(file),
        base64: base64
      });
      setResult('');
      setStatus(AppState.IDLE);
      setErrorMsg('');
    };
    reader.readAsDataURL(file);
  };

  const handleCapture = (base64: string, file: File) => {
    setImage({
      file,
      previewUrl: URL.createObjectURL(file),
      base64
    });
    setResult('');
    setStatus(AppState.IDLE);
    setErrorMsg('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            processFile(file);
            break; 
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const handleProcess = async () => {
    if (!image) return;

    setStatus(AppState.LOADING);
    setErrorMsg('');

    try {
      const text = await performOCR(image.base64, image.file.type);
      setResult(text);
      setStatus(AppState.SUCCESS);
    } catch (err) {
      console.error(err);
      setErrorMsg('處理圖片時發生錯誤，請稍後再試。');
      setStatus(AppState.ERROR);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result).then(() => {
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    });
  };

  const reset = () => {
    setImage(null);
    setResult('');
    setStatus(AppState.IDLE);
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-[#7E8A97]/30">
      <Navbar />

      {isCameraOpen && (
        <CameraModal 
          onCapture={handleCapture} 
          onClose={() => setIsCameraOpen(false)} 
        />
      )}

      <main className="flex-grow max-w-6xl mx-auto w-full px-4 py-12">
        <header className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-light text-[#4A4E54] mb-4 tracking-wide">
            讓圖片文字 <span className="text-[#7E8A97] font-medium italic">優雅轉換</span>
          </h2>
          <p className="text-[#8B8B80] max-w-2xl mx-auto font-light leading-relaxed">
            支援檔案、即時拍照或 <span className="text-[#A38E8E] font-medium">貼上 (Ctrl+V)</span>，以莫蘭迪色調賦予您寧靜的 OCR 體驗。
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left Side: Upload & Preview */}
          <div className="space-y-6">
            <div className="bg-white/60 rounded-3xl border border-[#D1D1CB] p-8 h-full flex flex-col shadow-sm">
              <h3 className="text-sm font-bold text-[#7E8A97] mb-6 flex items-center uppercase tracking-widest">
                <span className="w-6 h-6 rounded-full bg-[#E5E5E0] text-[#7E8A97] flex items-center justify-center mr-3 text-[10px]">01</span>
                Image Source
              </h3>

              <div className="flex-grow flex flex-col">
                {!image ? (
                  <div className="space-y-6 flex-grow flex flex-col">
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-grow border border-dashed border-[#BCBCB4] rounded-2xl p-12 text-center hover:border-[#7E8A97] hover:bg-[#F2F1ED] transition-all cursor-pointer group flex flex-col items-center justify-center min-h-[300px]"
                    >
                      <div className="w-16 h-16 bg-[#F2F1ED] rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#E5E5E0] transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#9A9A90]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <p className="text-[#4A4E54] font-medium tracking-wide">點擊或貼上圖片內容</p>
                      <p className="text-xs text-[#BCBCB4] mt-2 italic tracking-wider">Supports JPG, PNG, WEBP</p>
                    </div>
                    
                    <button 
                      onClick={() => setIsCameraOpen(true)}
                      className="w-full py-4 bg-[#4A4E54] text-[#F2F1ED] rounded-2xl font-medium hover:bg-[#33373B] transition-colors flex items-center justify-center space-x-3 shadow-sm active:scale-[0.98]"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="tracking-widest uppercase text-xs">Open Camera</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="relative rounded-2xl overflow-hidden border border-[#D1D1CB] bg-[#F2F1ED] shadow-inner group">
                      <img src={image.previewUrl} alt="Preview" className="w-full h-auto max-h-[400px] object-contain mx-auto" />
                      <button 
                        onClick={reset}
                        className="absolute top-4 right-4 bg-white/60 backdrop-blur-sm text-[#4A4E54] p-2 rounded-xl shadow-sm opacity-0 group-hover:opacity-100 transition-all hover:bg-[#C5A3A3] hover:text-white"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                    
                    <div className="flex gap-4">
                      <button 
                        onClick={handleProcess}
                        disabled={status === AppState.LOADING}
                        className={`flex-grow py-4 rounded-2xl font-medium text-white shadow-sm transition-all flex items-center justify-center space-x-3 ${
                          status === AppState.LOADING ? 'bg-[#BCBCB4] cursor-not-allowed' : 'bg-[#7E8A97] hover:bg-[#6D7A87] active:scale-95'
                        }`}
                      >
                        {status === AppState.LOADING ? (
                          <>
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span className="tracking-widest uppercase text-xs">Analyzing...</span>
                          </>
                        ) : (
                          <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            <span className="tracking-widest uppercase text-xs">Start Extraction</span>
                          </>
                        )}
                      </button>
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="px-8 py-4 rounded-2xl font-medium text-[#4A4E54] bg-[#E5E5E0] hover:bg-[#D1D1CB] transition-all"
                      >
                        <span className="tracking-widest uppercase text-xs">Retry</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*" 
              />
            </div>
          </div>

          {/* Right Side: Result Output */}
          <div className="space-y-6">
            <div className="bg-white/60 rounded-3xl border border-[#D1D1CB] p-8 flex flex-col h-full shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold text-[#9BB0A5] flex items-center uppercase tracking-widest">
                  <span className="w-6 h-6 rounded-full bg-[#EBF1EF] text-[#9BB0A5] flex items-center justify-center mr-3 text-[10px]">02</span>
                  Recognized Content
                </h3>
                {result && (
                  <button 
                    onClick={handleCopy}
                    className={`text-[10px] font-bold tracking-widest uppercase transition-all flex items-center space-x-2 px-4 py-2 rounded-xl ${
                      copyFeedback ? 'bg-[#EBF1EF] text-[#9BB0A5]' : 'text-[#7E8A97] hover:bg-[#F2F1ED]'
                    }`}
                  >
                    {copyFeedback ? (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                        </svg>
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className={`flex-grow relative min-h-[300px] rounded-2xl border border-[#D1D1CB] overflow-hidden ${!result ? 'bg-[#F9F9F7]' : 'bg-white'}`}>
                {!result && status === AppState.IDLE && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-[#BCBCB4] px-8 text-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-5 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-sm font-light tracking-wide italic">等待輸入內容...</p>
                  </div>
                )}

                {status === AppState.LOADING && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10">
                    <div className="w-10 h-10 border-2 border-[#7E8A97] border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-[#7E8A97] text-xs font-medium tracking-widest uppercase">Deep Scanning</p>
                  </div>
                )}

                {errorMsg && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-[#C5A3A3] px-8 text-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <p className="font-medium text-sm mb-2">發生了一點錯誤</p>
                    <button onClick={handleProcess} className="mt-4 text-[#7E8A97] text-xs underline font-medium uppercase tracking-widest">Retry</button>
                  </div>
                )}

                {result && (
                  <textarea 
                    value={result}
                    readOnly
                    className="w-full h-full p-8 focus:outline-none resize-none bg-transparent font-mono text-sm leading-relaxed text-[#4A4E54] selection:bg-[#7E8A97]/20"
                    placeholder="Results will appear here..."
                  />
                )}
              </div>
              
              {result && (
                <div className="mt-6 pt-6 border-t border-[#F2F1ED] flex items-center justify-between text-[10px] text-[#BCBCB4] font-medium tracking-widest uppercase">
                  <p>Model: Gemini 3 Flash</p>
                  <p>Time: {new Date().toLocaleTimeString()}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Feature Grid with Morandi Backgrounds */}
        <section className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-[#E5E5E0]/40 p-8 rounded-3xl border border-[#D1D1CB] transition-all hover:bg-[#E5E5E0]/60 group">
            <div className="w-12 h-12 bg-white/80 text-[#7E8A97] rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5h12M9 3v2m1.048 9.582a7.377 7.377 0 011.17-1.441m.946-2.273a6.733 6.733 0 011.57-1.513M9 11c.547 0 1.074.12 1.538.334m2.454 2.255a7.025 7.025 0 012.475 2.197m0 0L12 17.5c.713.443 1.511.667 2.308.667a4.615 4.615 0 004.615-4.615c0-1.341-.563-2.548-1.465-3.407" />
              </svg>
            </div>
            <h4 className="font-bold text-[#4A4E54] mb-3 tracking-wide">多國語言支援</h4>
            <p className="text-[#8B8B80] text-sm font-light leading-relaxed">提供精準的繁中、英文與日文辨識，讓跨語言文字無礙流通。</p>
          </div>
          <div className="bg-[#F2F1ED]/60 p-8 rounded-3xl border border-[#D1D1CB] transition-all hover:bg-[#F2F1ED]/80 group">
            <div className="w-12 h-12 bg-white/80 text-[#A38E8E] rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </div>
            <h4 className="font-bold text-[#4A4E54] mb-3 tracking-wide">極簡操作流</h4>
            <p className="text-[#8B8B80] text-sm font-light leading-relaxed">專注於貼上與拍照，省去繁瑣的上傳選單，效率始於極簡。</p>
          </div>
          <div className="bg-[#EBF1EF]/60 p-8 rounded-3xl border border-[#D1D1CB] transition-all hover:bg-[#EBF1EF]/80 group">
            <div className="w-12 h-12 bg-white/80 text-[#9BB0A5] rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h4 className="font-bold text-[#4A4E54] mb-3 tracking-wide">表格自動還原</h4>
            <p className="text-[#8B8B80] text-sm font-light leading-relaxed">自動轉化複雜圖片表格為 Markdown，維持數據的結構之美。</p>
          </div>
        </section>
      </main>

      <footer className="py-12 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-[#BCBCB4] text-[10px] uppercase tracking-[0.3em]">VisionText AI • Powered by Gemini Flash</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
