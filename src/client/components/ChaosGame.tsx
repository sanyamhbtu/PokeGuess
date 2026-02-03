import React, { useState, useEffect, useRef } from 'react';
import { fetchRandomPokemon, submitChaosScore, fetchChaosLeaderboard } from '../services/pokeApi';
import { PokemonResponse, ChaosLeaderboardItem } from '../../shared/types/api';

const sanitizeName = (name: string) => name.toLowerCase().replace(/-/g, '').trim();

type Props = {
  // Pass any necessary props
};

// Type Colors for Dynamic Layouts
const TYPE_COLORS: Record<string, [string, string]> = {
  normal: ['#A8A77A', '#6D6D4E'],
  fire: ['#EE8130', '#B22222'],
  water: ['#6390F0', '#1C39BB'],
  electric: ['#F7D02C', '#B8860B'],
  grass: ['#7AC74C', '#2E8B57'],
  ice: ['#96D9D6', '#4682B4'],
  fighting: ['#C22E28', '#8B0000'],
  poison: ['#A33EA1', '#4B0082'],
  ground: ['#E2BF65', '#D2691E'],
  flying: ['#A98FF3', '#483D8B'],
  psychic: ['#F95587', '#C71585'],
  bug: ['#A6B91A', '#556B2F'],
  rock: ['#B6A136', '#8B4513'],
  ghost: ['#735797', '#483D8B'],
  dragon: ['#6F35FC', '#00008B'],
  steel: ['#B7B7CE', '#708090'],
  fairy: ['#D685AD', '#C71585'],
  unknown: ['#000000', '#333333']
};

// 8-bit "Wild Encounter" / "Ball Throw" Style Sound (Square Wave Loop)
const playSynthCry = (seedId: number) => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    // Classic Game Boy "Square" wave for authentic feel
    osc.type = 'square';
    
    // Quick high-pitch slide (like a "Ding!" or "Chime")
    // Starting frequency
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    // Slide down slightly to give it character
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
    
    // Crisp envelope
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.05);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch (e) {
    console.warn("Synth failed", e);
  }
};

// 8-bit "Fainted" / "Run Away" Style Sound (Descending Arpeggio)
const playSynthFail = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'square';
    
    // Two-tone descending "Bloop-Bloop" (Classic damage/faint sound style)
    const now = ctx.currentTime;
    
    // First tone
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.setValueAtTime(300, now + 0.1);
    // Second tone (lower)
    osc.frequency.setValueAtTime(200, now + 0.1);
    osc.frequency.linearRampToValueAtTime(100, now + 0.3);
    
    // Volume envelope
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.setValueAtTime(0.2, now + 0.1);
    gain.gain.linearRampToValueAtTime(0, now + 0.3);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(now + 0.4);
  } catch (e) {
    console.warn("Synth Fail sound failed", e);
  }
};

const ChaosGame: React.FC<Props> = () => {

  const [pokemon, setPokemon] = useState<PokemonResponse | null>(null);
  const [guess, setGuess] = useState('');
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [streak, setStreak] = useState(0); 
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [leaderboard, setLeaderboard] = useState<ChaosLeaderboardItem[]>([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  const loadNewPokemon = async () => {
    try {
      setIsImageLoading(true);
      setRevealed(false);
      setGuess('');
      setStatusMessage('');
      setError(null);
      
      const data = await fetchRandomPokemon();
      
      // Sanitization Check (Server vs Client logic sync)
      setPokemon(data);
    } catch (error) {
      console.error("Failed to load pokemon", error);
      setError("Failed to summon a Pokemon from the Chaos.");
      setIsImageLoading(false);
    }
  };

  useEffect(() => {
    loadNewPokemon();
  }, []);

  const handleImageError = () => {
    console.error(`Failed to load Pokemon image: ${pokemon?.sprite}`);
    // Non-fatal error: Switch to Clue Mode
    setError("Visuals compromised."); 
    setIsImageLoading(false);
  };

  const handleGuess = async () => {
    if (!pokemon || gameOver || revealed) return;

    const userGuess = sanitizeName(guess);
    const correctName = sanitizeName(pokemon.name);

    if (userGuess === correctName) {
      // Correct!
      setRevealed(true);
      setStatusMessage(`Correct! It's ${pokemon.name}!`);
      
      // Play Victory Cry (Official Audio)
      if (pokemon.cry) {
         new Audio(pokemon.cry).play().catch(e => console.warn("Victory cry failed", e));
      }
      
      // Chaos Scoring: (currentScore * 2) + 10
      const newScore = (score * 2) + 10;
      setScore(newScore);
      setStreak(s => s + 1);

      // Wait a moment then next round
      setTimeout(() => {
        loadNewPokemon();
      }, 2000);
    } else {
      // Wrong! Permadeath.
      setGameOver(true);
      setStatusMessage(`WRONG! It was ${pokemon.name}. Chaos consumes you.`);
      
      // Play Fail Sound
      playSynthFail();
      
      // Submit score
      await submitChaosScore(score);
      
      // Fetch Leaderboard
      const lbData = await fetchChaosLeaderboard();
      setLeaderboard(lbData.leaderboard);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleGuess();
    }
  };

  const resetGame = () => {
    setScore(0);
    setStreak(0);
    setGameOver(false);
    loadNewPokemon();
  };

  // Dynamic Layout & Theme
  // Safe fallback for colors
  const defaultColors: [string, string] = ['#000000', '#333333'];
  const typeKey = (pokemon?.type || 'unknown') as keyof typeof TYPE_COLORS;
  const currentColors = TYPE_COLORS[typeKey] || defaultColors;
  
  const powerLevel = pokemon?.power || 0;
  
  // Use CSS classes for the main background animation (defined in style.css)
  const themeClass = pokemon ? `theme-${pokemon.type}` : 'theme-default';
  
  // Keep inline styles ONLY for specific visual flair elements (like the glow)
  const visualStyle: React.CSSProperties = {
     boxShadow: revealed ? `0 0 ${powerLevel / 10}px ${currentColors[0]}` : 'none',
     filter: revealed ? `drop-shadow(0 0 10px ${currentColors[0]})` : 'none',
     transition: 'box-shadow 0.5s ease, filter 0.5s ease'
  };

  // Determine Image Src (Static Path)
  const imageSrc = pokemon ? pokemon.sprite : '';

  const handleImageLoad = () => {
    setIsImageLoading(false);
    // Play Synth Cry
    if (pokemon) {
       // Extract ID from sprite path or name for consistent seed
       // Sprite path is /assets/{id}.png
       const validSrc = imageSrc || "";
       const match = validSrc.match(/\/(\d+)\.png/);
                  
       let id = 0;
       if (match && match[1]) {
         id = parseInt(match[1], 10);
       } else {
         id = Math.floor(Math.random() * 100);
       }
       
       playSynthCry(id);
    }
    if (inputRef.current) inputRef.current.focus();
  };
  
  return (
    <div className={`chaos-container ${themeClass}`}>
      <div className="score-display">Score: {score} <span style={{fontSize: '0.6em', opacity: 0.8}}>(Streak: {streak})</span></div>
      
      <div className="pokemon-container" style={visualStyle}>
        {isImageLoading && !error && <div className="loading-spinner"></div>}
        
        {/* Error State: Show Text Clues instead of Image */}
        {error && (
          <div className="clue-card-container" style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            width: '200px', height: '200px', background: 'rgba(0,0,0,0.5)', borderRadius: '10px',
            border: '2px dashed rgba(255,255,255,0.3)', padding: '20px', textAlign: 'center'
          }}>
            <h3 style={{color: '#fff', marginBottom: '10px'}}>IMAGE LOST TO CHAOS</h3>
            {pokemon && (
              <div className="clues">
                <p style={{color: '#aaa', fontSize: '0.9rem'}}>TYPE: <strong style={{color: '#fff', textTransform: 'uppercase'}}>{pokemon.type}</strong></p>
                <p style={{color: '#aaa', fontSize: '0.9rem'}}>ATTACK: <strong style={{color: '#fff', textTransform: 'uppercase'}}>{pokemon.signatureMove}</strong></p>
                 <p style={{color: '#aaa', fontSize: '0.8rem', marginTop: '10px', fontStyle: 'italic'}}>Guess based on these fragments...</p>
              </div>
            )}
            <button className="thick-button" style={{fontSize: '0.7rem', padding: '5px 10px', marginTop: '15px'}} onClick={loadNewPokemon}>Reroll Chaos</button>
          </div>
        )}
        
        {pokemon && !error && (
        
          <img 
            src={imageSrc} 
            alt="Who's that Pokemon?" 
            className={`pokemon-image ${revealed ? 'revealed' : 'silhouette'}`}
            onLoad={handleImageLoad}
            onError={handleImageError}
            style={{ display: isImageLoading ? 'none' : 'block' }}
          />
        )}
      </div>

      {!gameOver ? (
        <div className="input-area">
          <input
            ref={inputRef}
            type="text"
            className="chaos-input"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Name the creature..."
            disabled={revealed}
            autoComplete="off"
          />
          <button className="thick-button" onClick={handleGuess} disabled={revealed}>
            GUESS
          </button>
           {pokemon && <div style={{textAlign:'center', marginTop: '10px', fontSize: '0.8rem', opacity: 0.8}}>Powerful Attack: <strong>{pokemon.signatureMove}</strong></div>}
        </div>
      ) : (
        <div className="overlay">
          <h2>GAME OVER</h2>
          <p>{statusMessage}</p>
          <div className="score-display">Final Score: {score}</div>
          
          <div className="leaderboard">
            <h3>Global Chaos Ranking</h3>
            {leaderboard.map(item => (
              <div key={item.username} className="lb-item">
                <span className="lb-rank">#{item.rank}</span>
                <span className="lb-name">{item.username}</span>
                <span className="lb-score">{item.score}</span>
              </div>
            ))}
          </div>

          <button className="thick-button" onClick={resetGame}>Try Again</button>
        </div>
      )}

      {revealed && !gameOver && (
        <div className="overlay" style={{background: 'transparent', pointerEvents: 'none'}}>
          <h2 style={{textShadow: '0 0 10px black'}}>{statusMessage}</h2>
        </div>
      )}
    </div>
  );
};

export default ChaosGame;
