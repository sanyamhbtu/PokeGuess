import { PokemonResponse, ChaosLeaderboardResponse } from "../../shared/types/api";

export const fetchRandomPokemon = async (): Promise<PokemonResponse> => {
  const response = await fetch("/api/pokemon/random");
  if (!response.ok) {
    throw new Error("Failed to fetch pokemon");
  }
  return response.json();
};

export const submitChaosScore = async (score: number): Promise<void> => {
  const response = await fetch("/api/chaos-score", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ score }),
  });
  if (!response.ok) {
    throw new Error("Failed to submit score");
  }
};

export const fetchChaosLeaderboard = async (): Promise<ChaosLeaderboardResponse> => {
  const response = await fetch("/api/chaos-leaderboard");
  if (!response.ok) {
    throw new Error("Failed to fetch leaderboard");
  }
  return response.json();
};
