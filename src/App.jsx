import { useState, useEffect } from "react";
import "./App.css";
import MemoryCard from "./components/MemoryCard";

const TOTAL_CARDS = 15;
const FLIP_DURATION = 600;

function generateRandomOffset() {
  return Math.floor(Math.random() * 1001);
}

function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function fetchPokemon(url) {
  const response = await fetch(url);
  const data = await response.json();
  return data.results;
}

async function fetchPokemonInfo(url) {
  const response = await fetch(url);
  const data = await response.json();

  return {
    id: data.id,
    name: data.name,
    image: data.sprites.front_default,
  };
}

async function fetchAllPokemonInfo(list) {
  const promises = list.map((pokemon) => fetchPokemonInfo(pokemon.url));
  const results = await Promise.all(promises);
  return results;
}

function App() {
  const [pokemon, setPokemon] = useState([]);
  const [isHidden, setIsHidden] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [currentScore, setCurrentScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem("high");
    return saved ? Number(saved) : 0;
  });
  const [gameOver, setGameOver] = useState(false);
  const [seenCards, setSeenCards] = useState(new Set());

  useEffect(() => {
    const generateCards = async () => {
      const pokemonList = await fetchPokemon(
        `https://pokeapi.co/api/v2/pokemon?limit=${TOTAL_CARDS}&offset=${generateRandomOffset()}`,
      );
      const pokemonInfo = await fetchAllPokemonInfo(pokemonList);

      setPokemon(pokemonInfo);
    };
    generateCards();
  }, []);

  const handleShuffle = () => {
    if (isShuffling) return;

    setIsShuffling(true);
    setIsHidden(true);

    setTimeout(() => {
      setPokemon((prev) => shuffleArray(prev));

      // wait for the reorder to actually land in the DOM/layout
      // before starting the flip-up transition
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsHidden(false); // flip up, now in its own clean frame

          setTimeout(() => {
            setIsShuffling(false);
          }, FLIP_DURATION);
        });
      });
    }, FLIP_DURATION);
  };

  const handleClick = (id) => {
    if (gameOver || isShuffling) return;

    if (!seenCards.has(id)) {
      const updated = new Set(seenCards);
      updated.add(id);
      setSeenCards(updated);
      const newScore = currentScore + 1;
      setCurrentScore(newScore);

      if (newScore === TOTAL_CARDS) {
        const newHigh = Math.max(newScore, highScore);
        setHighScore(newHigh);
        localStorage.setItem("high", newHigh);
        setGameOver(true);
      } else {
        handleShuffle();
      }
    } else {
      const newHigh = Math.max(currentScore, highScore);
      setHighScore(newHigh);
      localStorage.setItem("high", newHigh);
      setGameOver(true);
    }
  };

  return (
    <main className="game-shell">
      <section className="hero">
        <p className="eyebrow">Pokémon Memory Challenge</p>
        <h1>Catch them all without repeating a pick.</h1>
        <p className="hero-copy">
          A pixel-style memory run through a random Pokédex. Choose carefully,
          keep the streak alive, and beat your best score.
        </p>
      </section>

      <div className="scoreboard">
        <div className="score-card current-score">
          <span className="score-label">Current Score</span>
          <span className="score-value">
            {currentScore}/{TOTAL_CARDS}
          </span>
        </div>
        <div className="score-card high-score">
          <span className="score-label">High Score</span>
          <span className="score-value">{highScore}</span>
        </div>
      </div>
      <div className="card-grid">
        {pokemon.map((p) => (
          <MemoryCard
            key={p.id}
            imageUrl={p.image}
            name={p.name}
            isHidden={isHidden}
            onClick={() => handleClick(p.id)}
          />
        ))}
      </div>

      {gameOver && (
        <div className="modal-overlay">
          <div className="modal">
            <p className="modal-eyebrow">Run Complete</p>
            <p>
              {currentScore === TOTAL_CARDS ? "You Win!" : "Wrong Choice"} Final
              Score: {currentScore}/{TOTAL_CARDS}
            </p>
            <button onClick={() => window.location.reload()}>Play Again</button>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
