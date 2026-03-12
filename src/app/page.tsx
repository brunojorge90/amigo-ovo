'use client';

import { useState, useCallback } from 'react';

const AVATARS = ['🐰', '🐣', '🥚', '🐥', '🌸', '🌷', '🦋', '🌼', '🍫', '🐇', '🌺', '🎀'];

interface Participant {
  id: string;
  name: string;
  phone: string;
  avatar: string;
}

interface DrawResult {
  giver: Participant;
  receiver: Participant;
}

function fisherYatesShuffle(arr: Participant[]): Participant[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function generateDraw(participants: Participant[]): DrawResult[] {
  let shuffled: Participant[];
  let attempts = 0;

  do {
    shuffled = fisherYatesShuffle(participants);
    attempts++;
    if (attempts > 1000) {
      throw new Error('Não foi possível gerar o sorteio sem auto-sorteio. Tente novamente.');
    }
  } while (shuffled.some((p, i) => p.id === participants[i].id));

  return participants.map((giver, i) => ({
    giver,
    receiver: shuffled[i],
  }));
}

function buildSecretToken(giverName: string, receiverName: string): string {
  return btoa(JSON.stringify({ giver: giverName, drew: receiverName }));
}

function buildWhatsAppUrl(phone: string, giverName: string, secretToken: string): string {
  const cleaned = phone.replace(/\D/g, '');
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const link = `${origin}/ver?t=${secretToken}`;
  const message = [
    `Ola ${giverName}!`,
    `Clique no link para ver quem voce tirou no Amigo Ovo:`,
    ``,
    link,
    ``,
    `Nao conta pra ninguem! :)`
  ].join('%0A');
  return `https://wa.me/55${cleaned}?text=${message}`;
}

function formatPhoneDisplay(digits: string): string {
  const d = digits.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export default function Home() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [name, setName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [results, setResults] = useState<DrawResult[]>([]);
  const [drawn, setDrawn] = useState(false);
  const [drawError, setDrawError] = useState('');
  const [drawAnimating, setDrawAnimating] = useState(false);
  const [sendStep, setSendStep] = useState(0);
  const [allSent, setAllSent] = useState(false);

  const getNextAvatar = () => AVATARS[participants.length % AVATARS.length];

  const handleAddParticipant = useCallback(() => {
    let valid = true;
    setNameError('');
    setPhoneError('');

    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError('Por favor, insira um nome.');
      valid = false;
    } else if (participants.some(p => p.name.toLowerCase() === trimmedName.toLowerCase())) {
      setNameError('Esse nome já foi adicionado.');
      valid = false;
    }

    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length < 10) {
      setPhoneError('Número inválido. Insira DDD + número (10 ou 11 dígitos).');
      valid = false;
    }

    if (!valid) return;

    const newParticipant: Participant = {
      id: crypto.randomUUID(),
      name: trimmedName,
      phone: digits,
      avatar: getNextAvatar(),
    };

    setParticipants(prev => [...prev, newParticipant]);
    setName('');
    setPhoneInput('');
  }, [name, phoneInput, participants]);

  const handleRemoveParticipant = (id: string) => {
    setParticipants(prev => prev.filter(p => p.id !== id));
    if (drawn) {
      setDrawn(false);
      setResults([]);
    }
  };

  const handleDraw = () => {
    setDrawError('');
    setDrawAnimating(true);
    setTimeout(() => {
      try {
        const drawResults = generateDraw(participants);
        setResults(drawResults);
        setDrawn(true);
      } catch {
        setDrawError('Erro ao gerar o sorteio. Tente novamente!');
      }
      setDrawAnimating(false);
    }, 1200);
  };

  const handleSend = (url: string) => {
    window.open(url, '_blank');
    const next = sendStep + 1;
    if (next >= results.length) {
      setAllSent(true);
    } else {
      setSendStep(next);
    }
  };

  const handleReset = () => {
    setDrawn(false);
    setResults([]);
    setDrawError('');
    setSendStep(0);
    setAllSent(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-yellow-100 py-8 px-4">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="flex items-center justify-center gap-3 mb-2">
          <span className="text-4xl wiggle" style={{ animationDelay: '0s' }}>🐰</span>
          <h1 className="text-5xl font-black text-purple-700 drop-shadow-sm tracking-tight">
            Amigo Ovo
          </h1>
          <span className="text-4xl wiggle" style={{ animationDelay: '0.3s' }}>🐰</span>
        </div>
        <p className="text-pink-500 font-semibold text-lg mt-1">
          🥚 Sorteio de Amigo Secreto de Páscoa 🥚
        </p>
        <div className="flex justify-center gap-2 mt-3">
          {['🌸', '🐣', '🌷', '🐥', '🌼'].map((emoji, i) => (
            <span
              key={i}
              className="text-2xl float"
              style={{ animationDelay: `${i * 0.4}s` }}
            >
              {emoji}
            </span>
          ))}
        </div>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Add Participant Card */}
        {!drawn && (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-6 border border-purple-100">
            <h2 className="text-2xl font-extrabold text-purple-700 mb-5 flex items-center gap-2">
              <span>🐣</span> Adicionar Participante
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-purple-600 mb-1">
                  Nome
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => { setName(e.target.value); setNameError(''); }}
                  onKeyDown={e => e.key === 'Enter' && handleAddParticipant()}
                  placeholder="Ex: Maria Antônia"
                  className="w-full px-4 py-3 rounded-2xl border-2 border-purple-200 focus:border-purple-400 focus:outline-none text-gray-700 font-semibold placeholder-gray-300 bg-purple-50/50 transition"
                />
                {nameError && (
                  <p className="text-pink-500 text-sm mt-1 font-semibold">{nameError}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-bold text-purple-600 mb-1">
                  WhatsApp (com DDD)
                </label>
                <input
                  type="tel"
                  value={formatPhoneDisplay(phoneInput)}
                  onChange={e => { setPhoneInput(e.target.value); setPhoneError(''); }}
                  onKeyDown={e => e.key === 'Enter' && handleAddParticipant()}
                  placeholder="(11) 99999-9999"
                  className="w-full px-4 py-3 rounded-2xl border-2 border-purple-200 focus:border-purple-400 focus:outline-none text-gray-700 font-semibold placeholder-gray-300 bg-purple-50/50 transition"
                />
                {phoneError && (
                  <p className="text-pink-500 text-sm mt-1 font-semibold">{phoneError}</p>
                )}
              </div>
              <button
                onClick={handleAddParticipant}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-400 text-white font-extrabold text-lg shadow-md hover:shadow-lg hover:from-purple-600 hover:to-pink-500 transition-all active:scale-95"
              >
                + Adicionar 🌷
              </button>
            </div>
          </div>
        )}

        {/* Participants List */}
        {participants.length > 0 && (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-6 border border-purple-100">
            <h2 className="text-2xl font-extrabold text-purple-700 mb-4 flex items-center gap-2">
              <span>🌸</span> Participantes
              <span className="ml-auto text-base bg-purple-100 text-purple-600 rounded-full px-3 py-1">
                {participants.length} {participants.length === 1 ? 'pessoa' : 'pessoas'}
              </span>
            </h2>
            <ul className="space-y-2">
              {participants.map((p, index) => (
                <li
                  key={p.id}
                  className="flex items-center gap-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl px-4 py-3 border border-purple-100 bounce-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <span className="text-2xl">{p.avatar}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-purple-800 truncate">{p.name}</p>
                    <p className="text-xs text-purple-400 font-semibold">{formatPhoneDisplay(p.phone)}</p>
                  </div>
                  {!drawn && (
                    <button
                      onClick={() => handleRemoveParticipant(p.id)}
                      className="text-pink-300 hover:text-pink-500 transition text-xl leading-none font-bold px-1"
                      title="Remover"
                    >
                      ×
                    </button>
                  )}
                </li>
              ))}
            </ul>

            {/* Draw / Reset buttons */}
            <div className="mt-5 space-y-3">
              {!drawn ? (
                <>
                  {participants.length < 3 && (
                    <p className="text-center text-amber-500 font-semibold text-sm">
                      🐥 Adicione pelo menos 3 participantes para sortear!
                    </p>
                  )}
                  {drawError && (
                    <p className="text-center text-pink-500 font-semibold text-sm">{drawError}</p>
                  )}
                  <button
                    onClick={handleDraw}
                    disabled={participants.length < 3 || drawAnimating}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-yellow-400 to-pink-400 text-white font-extrabold text-xl shadow-lg hover:shadow-xl hover:from-yellow-500 hover:to-pink-500 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {drawAnimating ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="inline-block animate-spin">🥚</span>
                        Sorteando...
                      </span>
                    ) : (
                      '🎉 Realizar Sorteio! 🎉'
                    )}
                  </button>
                </>
              ) : (
                <button
                  onClick={handleReset}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-200 to-pink-200 text-purple-700 font-extrabold text-base shadow hover:shadow-md hover:from-purple-300 hover:to-pink-300 transition-all active:scale-95"
                >
                  🔄 Novo Sorteio
                </button>
              )}
            </div>
          </div>
        )}

        {/* Results — guided send flow */}
        {drawn && results.length > 0 && (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-6 border border-yellow-200 bounce-in">

            {/* Progress bar */}
            <div className="mb-5">
              <div className="flex justify-between text-xs font-bold text-purple-400 mb-1">
                <span>Enviando mensagens</span>
                <span>{allSent ? results.length : sendStep}/{results.length}</span>
              </div>
              <div className="w-full bg-purple-100 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-400 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${((allSent ? results.length : sendStep) / results.length) * 100}%` }}
                />
              </div>
            </div>

            {allSent ? (
              <div className="text-center py-4 space-y-3">
                <div className="text-6xl">🎉</div>
                <h2 className="text-2xl font-extrabold text-purple-700">Tudo enviado!</h2>
                <p className="text-purple-400 font-semibold text-sm">
                  Todos os {results.length} participantes receberam seus links secretos.
                </p>
                <button
                  onClick={handleReset}
                  className="mt-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-200 to-pink-200 text-purple-700 font-extrabold shadow hover:shadow-md transition-all active:scale-95"
                >
                  🔄 Novo Sorteio
                </button>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <p className="text-sm text-purple-400 font-semibold">
                  Clique em <b>Enviar</b> — o WhatsApp abre e avança automaticamente para o próximo.
                </p>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 rounded-3xl px-6 py-8 space-y-2">
                  <div className="text-6xl">{results[sendStep].giver.avatar}</div>
                  <p className="text-2xl font-black text-purple-800">{results[sendStep].giver.name}</p>
                  <p className="text-sm text-purple-400 font-semibold">
                    {formatPhoneDisplay(results[sendStep].giver.phone)}
                  </p>
                </div>
                <button
                  onClick={() =>
                    handleSend(
                      buildWhatsAppUrl(
                        results[sendStep].giver.phone,
                        results[sendStep].giver.name,
                        buildSecretToken(results[sendStep].giver.name, results[sendStep].receiver.name)
                      )
                    )
                  }
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-extrabold text-lg shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5 fill-current flex-shrink-0" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Enviar para {results[sendStep].giver.name}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="text-center pb-6">
          <p className="text-purple-300 font-semibold text-sm">
            Feito com 🐰 amor e 🥚 ovos de Páscoa
          </p>
        </div>
      </div>
    </main>
  );
}
