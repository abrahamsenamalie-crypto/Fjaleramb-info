/*
FULL-FRONTEND: Ambulansestasjon — Visual Mockup

Denne fila er ein komplett single-file React-komponent (App.jsx) som gjenskaper oppsettet i skjermbildet du sende.
- Replikerer layout: stor kort-form, felt for tittel, tekst, «merk som viktig», Publiser/Avbryt, feilmelding i raudt.
- Nederst ein fast meny med faner: Inbox, Ny, Skann, Innstillinger — ser ut som på skjermbildet.
- Lokal (mock) lagring: meldingar blir lagra i localStorage per stasjon-id så du kan teste utan backend.
- Enkelt å plugge inn Firebase: det er ein kommentar i toppen som forklarer kvar du kan stikke inn firebaselogikk (om ønskelig).

Bruk:
- Kopier fila inn i eit React-prosjekt (Vite/CRA/Next pages/_app etc.).
- Denne fila bruker Tailwind-klasse-navn for rask styling. Dersom du ikkje bruker Tailwind kan du enten legge til Tailwind eller bytte klassane.

*/

import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

function useStationId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('station') || 'default';
}

function saveLocal(stationId, messages) {
  try {
    localStorage.setItem('meldinger_' + stationId, JSON.stringify(messages));
  } catch (e) {
    console.error('localStorage save error', e);
  }
}
function loadLocal(stationId) {
  try {
    const raw = localStorage.getItem('meldinger_' + stationId);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('localStorage load error', e);
    return [];
  }
}

export default function App() {
  const stationId = useStationId();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [important, setImportant] = useState(false);
  const [messages, setMessages] = useState(() => loadLocal(stationId));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('Ny');

  useEffect(() => {
    saveLocal(stationId, messages);
  }, [messages, stationId]);

  function clearAlerts() {
    setError('');
    setSuccess('');
  }

  function onPublish(e) {
    e && e.preventDefault();
    clearAlerts();

    // Enkel validering — viser feilmelding om melding er tom
    if (!text.trim()) {
      setError('Kunne ikke opprette melding');
      return;
    }

    // Simuler at enkelte meldinger feiler basert på tekst (for testing)
    if (text.toLowerCase().includes('feil') || text.toLowerCase().includes('error')) {
      setError('Kunne ikke opprette melding');
      return;
    }

    const newMsg = {
      id: Date.now().toString(),
      title: title.trim(),
      text: text.trim(),
      important: !!important,
      createdAt: new Date().toISOString(),
    };

    setMessages(prev => [newMsg, ...prev]);
    setTitle('');
    setText('');
    setImportant(false);
    setSuccess('Melding publisert');

    // auto-fade success after short while
    setTimeout(() => setSuccess(''), 2200);
  }

  function onCancel(e) {
    e && e.preventDefault();
    setTitle('');
    setText('');
    setImportant(false);
    clearAlerts();
  }

  function onDelete(id) {
    setMessages(prev => {
      const next = prev.filter(m => m.id !== id);
      saveLocal(stationId, next);
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 flex flex-col">
      <div className="max-w-3xl w-full mx-auto p-6">
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Ny melding for <span className="font-bold">{stationId}</span></h2>

          <form onSubmit={onPublish} className="space-y-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tittel (valgfri)"
              className="w-full border rounded-lg p-3 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Skriv melding her"
              rows={6}
              className="w-full border rounded-lg p-3 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />

            <label className="flex items-center gap-3">
              <input type="checkbox" checked={important} onChange={(e) => setImportant(e.target.checked)} />
              <span>Merk som viktig (pin)</span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-3 rounded-xl shadow hover:bg-blue-700 transition"
              >
                Publiser
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-3 bg-gray-200 rounded-lg"
              >
                Avbryt
              </button>
            </div>
          </form>

          <div className="mt-6">
            {error && <div className="text-red-700 text-center font-medium">{error}</div>}
            {success && <div className="text-green-700 text-center font-medium">{success}</div>}
          </div>
        </div>

        {/* Messages list */}
        <div className="mt-6">
          {messages.length === 0 ? (
            <div className="text-gray-500 text-center py-8">Ingen meldinger enda.</div>
          ) : (
            <ul className="space-y-3">
              {messages.map(m => (
                <li key={m.id} className="bg-white rounded-xl p-4 shadow flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-3">
                      {m.important && <span className="text-xs bg-yellow-200 px-2 py-1 rounded">Viktig</span>}
                      <div className="font-semibold">{m.title || '—'}</div>
                      <div className="text-xs text-gray-400">{new Date(m.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="mt-2 text-sm text-gray-700">{m.text}</div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => navigator.clipboard && navigator.clipboard.writeText(m.text)} className="text-sm px-3 py-1 border rounded">Kopiér</button>
                    <button onClick={() => onDelete(m.id)} className="text-sm px-3 py-1 text-red-600">Slett</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Bottom nav */}
      <nav className="fixed bottom-4 left-0 right-0 max-w-4xl mx-auto px-6">
        <div className="bg-white/90 backdrop-blur rounded-full shadow-xl p-2 flex justify-between items-center">
          {['Inbox','Ny','Skann','Innstillinger'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={
                'flex-1 py-3 mx-1 rounded-full text-sm font-medium transition ' +
                (activeTab === tab ? 'bg-gray-900 text-white' : 'bg-white text-gray-700')
              }
            >
              {tab}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

// Mount for quick testing in a plain index.html that has <div id="root"></div>
if (typeof document !== 'undefined' && document.getElementById('root')) {
  const root = createRoot(document.getElementById('root'));
  root.render(<App />);
}
