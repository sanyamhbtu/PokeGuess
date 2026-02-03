export type InitResponse = {
  type: "init";
  postId: string;
  username: string;
};

// Chaos Game Types
export type PokemonResponse = {
  name: string;
  sprite: string;
  cry: string | null;
  type: string;
  signatureMove: string;
  spriteUrl: string;
  cryUrl: string;
  power: number;
};

export type ScoreRequest = {
  score: number;
};

export type ChaosLeaderboardItem = {
  rank: number;
  username: string;
  score: number;
};

export type ChaosLeaderboardResponse = {
  leaderboard: ChaosLeaderboardItem[];
};
