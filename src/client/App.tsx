import React, { useState } from 'react';
import ChaosGame from './components/ChaosGame';

const App: React.FC = () => {
  const [started, setStarted] = useState(false);

  const startGame = () => {
    // Initialize Audio Context on user gesture
    // Just creating an Audio context or playing a dummy sound is enough usually.
    // We'll rely on the Audio() object creation inside ChaosGame on subsequent events,
    // but this click ensures the document is "interacted with".
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContext) {
      const ctx = new AudioContext();
      ctx.resume();
    }
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="chaos-container" style={{
        backgroundImage: "url('/assets/background3.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        width: '100vw',
        height: '100vh'
      }}>
        <h1 style={{ fontSize: '3rem', textShadow: '0 0 10px red', textAlign: 'center', color: '#fff' }}>
          Welcome to<br/>PokeGuess
        </h1>
        <p style={{ maxWidth: '300px', textAlign: 'center', margin: '20px', backgroundColor: 'rgba(0,0,0,0.6)', padding: '15px', borderRadius: '10px' }}>
          Identify the Pokémon from its silhouette.<br/>
          Wrong guess = Score Reset.<br/>
          Survive the elements.
        </p>
        <button className="thick-button" onClick={startGame}>
          Guess Now
        </button>
      </div>
    );
  }

  return <ChaosGame />;
};

export default App;
