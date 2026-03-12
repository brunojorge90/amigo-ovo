'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function VerContent() {
  const searchParams = useSearchParams();
  const t = searchParams.get('t');

  let drew = '';
  let giverName = '';

  try {
    const data = JSON.parse(atob(t || ''));
    drew = data.drew;
    giverName = data.giver;
  } catch {
    // token inválido
  }

  if (!drew) {
    return (
      <div className="text-center space-y-4">
        <div className="text-6xl">🥚</div>
        <h1 className="text-2xl font-extrabold text-purple-700">Link inválido</h1>
        <p className="text-purple-400 font-semibold">Este link não é válido ou já expirou.</p>
      </div>
    );
  }

  return (
    <div className="text-center space-y-6">
      <div className="flex justify-center gap-3 text-5xl">
        <span className="wiggle inline-block">🐰</span>
        <span className="float inline-block" style={{ animationDelay: '0.3s' }}>🥚</span>
        <span className="wiggle inline-block" style={{ animationDelay: '0.6s' }}>🐰</span>
      </div>

      <div>
        <p className="text-purple-500 font-bold text-lg">
          Olá, <span className="text-purple-700">{giverName}</span>! No Amigo Ovo você tirou:
        </p>
      </div>

      <div className="bg-gradient-to-br from-yellow-100 to-pink-100 border-2 border-pink-200 rounded-3xl px-8 py-6 shadow-xl">
        <p className="text-4xl font-black text-pink-600 tracking-tight">{drew}</p>
        <p className="text-2xl mt-2">🎁</p>
      </div>

      <p className="text-purple-400 font-semibold text-sm">
        Psiu! Não conta pra ninguém! 🤫
      </p>
    </div>
  );
}

export default function VerPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-yellow-100 flex items-center justify-center px-4 py-12">
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-purple-100 w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-black text-purple-700">Amigo Ovo 🐣</h1>
          <p className="text-pink-400 font-semibold text-sm mt-1">Amigo Secreto de Páscoa</p>
        </div>
        <Suspense fallback={
          <div className="text-center text-purple-400 font-semibold py-8">
            <span className="inline-block animate-spin text-3xl">🥚</span>
            <p className="mt-3">Carregando...</p>
          </div>
        }>
          <VerContent />
        </Suspense>
      </div>
    </main>
  );
}
