import React, { useState, useCallback } from 'react';
import { AppState } from './types';
import { generateScaryImage } from './services/geminiService';
import CameraView from './components/CameraView';
import { SkullIcon, CameraIcon, UploadIcon } from './components/Icons';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INITIAL);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [zombieImage, setZombieImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result;
        if (typeof result === 'string') {
          setOriginalImage(result);
          setAppState(AppState.PREVIEW);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapture = (imageDataUrl: string) => {
    setOriginalImage(imageDataUrl);
    setAppState(AppState.PREVIEW);
  };
  
  const handleReset = useCallback(() => {
    setOriginalImage(null);
    setZombieImage(null);
    setError(null);
    setAppState(AppState.INITIAL);
  }, []);

  const handleTransform = useCallback(async () => {
    if (!originalImage) return;
    setAppState(AppState.TRANSFORMING);
    setError(null);
    try {
      const result = await generateScaryImage(originalImage);
      setZombieImage(result);
      setAppState(AppState.RESULT);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(errorMessage);
      setAppState(AppState.ERROR);
    }
  }, [originalImage]);

  const renderContent = () => {
    switch (appState) {
      case AppState.INITIAL:
        return (
          <div className="text-center">
            <p className="text-2xl md:text-3xl text-gray-300 mb-8 max-w-2xl mx-auto leading-snug tracking-wider">
              Sube una foto o usa tu cámara para aplicarle un filtro artístico de Halloween.
            </p>
            <div className="flex flex-col md:flex-row justify-center items-center gap-6">
              <label className="relative cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                <span className="flex items-center justify-center gap-4 px-8 py-4 bg-red-800 text-white text-3xl tracking-wider border-2 border-red-900 hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-500 transform hover:scale-105 transition-transform duration-200 shadow-lg shadow-black">
                  <UploadIcon className="w-8 h-8"/> SUBIR FOTO
                </span>
              </label>
              <button
                onClick={() => setAppState(AppState.CAMERA)}
                className="flex items-center justify-center gap-4 px-8 py-4 bg-red-800 text-white text-3xl tracking-wider border-2 border-red-900 hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-500 transform hover:scale-105 transition-transform duration-200 shadow-lg shadow-black"
              >
                <CameraIcon className="w-8 h-8"/> USAR CÁMARA
              </button>
            </div>
          </div>
        );
      case AppState.CAMERA:
        return <CameraView onCapture={handleCapture} onCancel={handleReset} />;
      
      case AppState.PREVIEW:
        return (
          <div className="flex flex-col items-center gap-6">
            <img src={originalImage!} alt="Preview" className="max-w-md w-full border-4 border-red-800 shadow-lg shadow-red-900/50" />
            <div className="flex gap-4">
              <button onClick={handleTransform} className="px-10 py-4 bg-green-700 text-white text-3xl tracking-wider border-2 border-green-900 hover:bg-green-600 focus:outline-none focus:ring-4 focus:ring-green-500 transform hover:scale-105 transition-transform duration-200 shadow-lg shadow-black">
                TRANSFORMAR
              </button>
              <button onClick={handleReset} className="px-6 py-3 bg-gray-700 text-white text-xl tracking-wider border-2 border-gray-900 hover:bg-gray-600 focus:outline-none focus:ring-4 focus:ring-gray-500 transform hover:scale-105 transition-transform duration-200 shadow-md shadow-black">
                Volver
              </button>
            </div>
          </div>
        );

      case AppState.TRANSFORMING:
        return (
            <div className="flex flex-col items-center gap-4 text-red-500">
                <SkullIcon className="w-24 h-24 animate-pulse" />
                <p className="text-4xl tracking-widest">TRANSFORMANDO...</p>
                <p className="text-xl text-gray-300">Aplicando el filtro de misterio...</p>
            </div>
        );

      case AppState.RESULT:
        return (
          <div className="flex flex-col items-center gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="text-center">
                <h2 className="text-3xl text-gray-300 mb-2">ANTES</h2>
                <img src={originalImage!} alt="Original" className="w-full max-w-md border-4 border-gray-600" />
              </div>
              <div className="text-center">
                <h2 className="text-3xl text-red-500 mb-2">VERSIÓN HALLOWEEN</h2>
                <img src={zombieImage!} alt="Scary version" className="w-full max-w-md border-4 border-red-800 shadow-lg shadow-red-900/50" />
              </div>
            </div>
            <button onClick={handleReset} className="px-10 py-4 bg-red-800 text-white text-3xl tracking-wider border-2 border-red-900 hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-500 transform hover:scale-105 transition-transform duration-200 shadow-lg shadow-black">
              CREAR OTRA
            </button>
          </div>
        );

      case AppState.ERROR:
        return (
            <div className="flex flex-col items-center gap-4 text-center max-w-2xl mx-auto bg-black/50 p-6 border-2 border-red-700">
                <h2 className="text-5xl text-red-500">ERROR</h2>
                <p className="text-xl text-gray-200 font-sans">{error}</p>
                 <button onClick={handleReset} className="mt-4 px-10 py-4 bg-red-800 text-white text-3xl tracking-wider border-2 border-red-900 hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-500 transform hover:scale-105 transition-transform duration-200 shadow-lg shadow-black">
                    INTENTAR DE NUEVO
                </button>
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 text-white overflow-hidden relative">
      <div 
        className="absolute inset-0 bg-black bg-cover bg-center opacity-30" 
        style={{backgroundImage: `url('https://www.transparenttextures.com/patterns/crissxcross.png')`}}>
      </div>

      <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-red-900/50 to-transparent pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-full h-1/2 bg-gradient-to-t from-red-900/50 to-transparent pointer-events-none"></div>

      <main className="z-10 flex flex-col items-center w-full">
        <header className="text-center mb-10">
          <h1 className="text-5xl md:text-8xl text-red-600 drop-shadow-[0_4px_4px_rgba(0,0,0,0.75)] tracking-widest">CEPER GENERACIÓN DEL 27</h1>
          <h2 className="text-4xl md:text-6xl text-gray-200 drop-shadow-[0_2px_2px_rgba(0,0,0,0.75)]">HALLOWEEN</h2>
        </header>
        <div className="w-full max-w-4xl p-4 md:p-8 bg-black/30 border-2 border-red-900 backdrop-blur-sm shadow-2xl shadow-red-900/30">
            {renderContent()}
        </div>
      </main>

      <footer className="z-10 text-center mt-12 text-red-800 text-sm">
        <p>Una experiencia creativa creada con Gemini</p>
      </footer>
    </div>
  );
};

export default App;