import express from "express";
import { InitResponse, PokemonResponse, ScoreRequest, ChaosLeaderboardItem } from "../shared/types/api";
import {
  createServer,
  context,
  getServerPort,
  reddit,
  redis
} from "@devvit/web/server";
import { createPost } from "./core/post";
import { GEN1_DATA } from "./gen1_data";

const app = express();

// Middleware for JSON body parsing
app.use(express.json());
// Middleware for URL-encoded body parsing
app.use(express.urlencoded({ extended: true }));
// Middleware for plain text body parsing
app.use(express.text());

const router = express.Router();

router.get<
  { postId: string },
  InitResponse | { status: string; message: string }
>("/api/init", async (_req, res): Promise<void> => {
  const { postId } = context;

  if (!postId) {
    console.error("API Init Error: postId not found in devvit context");
    res.status(400).json({
      status: "error",
      message: "postId is required but missing from context",
    });
    return;
  }

  try {
    const username = await reddit.getCurrentUsername();

    res.json({
      type: "init",
      postId: postId,
      username: username ?? "anonymous",
    });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    let errorMessage = "Unknown error during initialization";
    if (error instanceof Error) {
      errorMessage = `Initialization failed: ${error.message}`;
    }
    res.status(400).json({ status: "error", message: errorMessage });
  }
});

// Chaos Mode API Endpoints

// Helper to get username safely
async function getUsername(): Promise<string> {
  const u = await reddit.getCurrentUsername();
  return u ?? "anonymous";
}

router.get("/api/pokemon/random", async (_req, res) => {
  try {
    const randomId = Math.floor(Math.random() * 151) + 1;
    const data = GEN1_DATA[randomId] || { name: "Unknown", type: "normal", power: 0, move: "Splash" };
    
    // Webview Static Asset URL
    const spriteUrl = `/assets/${randomId}.png`;
    
    // Local Audio URL
    const cryUrl = `/assets/${randomId}.ogg`;
    
    const pokemon: PokemonResponse = {
      name: data.name,
      sprite: spriteUrl,
      cry: cryUrl,
      type: data.type,
      signatureMove: data.move || "Tackle",
      spriteUrl: "",
      cryUrl: cryUrl,
      power: data.power
    };

    res.json(pokemon);
  } catch (err) {
    console.error("Error fetching local pokemon:", err);
    res.status(500).json({ error: "Failed to load Local Pokemon" });
  }
});

// POST /api/chaos-score
router.post("/api/chaos-score", async (req, res) => {
  try {
    const username = await getUsername();
    if (username === "anonymous") return res.status(401).json({ error: "Login required" });

    const { score } = req.body as ScoreRequest;
    if (typeof score !== "number") return res.status(400).json({ error: "Invalid score" });

    // Check for existing High Score
    const currentScore = await redis.zScore("chaos_leaderboard", username);
    const oldScore = currentScore ? Number(currentScore) : 0;

    if (score > oldScore) {
      // New High Score! Update Global Leaderboard
      await redis.zAdd("chaos_leaderboard", { member: username, score: score });
      res.json({ success: true, score, newHigh: true });
    } else {
      // Existing score is higher or equal
      res.json({ success: true, score: oldScore, newHigh: false });
    }
  } catch (err) {
    console.error("Error saving score:", err);
    res.status(500).json({ error: "Failed to save score" });
  }
});

// GET /api/chaos-leaderboard
router.get("/api/chaos-leaderboard", async (_req, res) => {
  try {
    // Get top 10 (reverse range by rank)
    // Devvit Redis zRange returns { member, score } items
    const entries = await redis.zRange("chaos_leaderboard", 0, 9, {
      by: "rank",
      reverse: true,
    });

    const leaderboard: ChaosLeaderboardItem[] = entries.map((e, i) => ({
      rank: i + 1,
      username: e.member,
      score: Number(e.score ?? 0),
    }));

    res.json({ leaderboard });
  } catch (err) {
    console.error("Error fetching leaderboard:", err);
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
});

// ##########################################################################

router.post("/internal/on-app-install", async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      status: "success",
      message: `Post created in subreddit ${context.subredditName} with id ${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: "error",
      message: "Failed to create post",
    });
  }
});

router.post("/internal/menu/post-create", async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: "error",
      message: "Failed to create post",
    });
  }
});

app.use(router);

const server = createServer(app);
server.on("error", (err) => console.error(`server error; ${err.stack}`));
server.listen(getServerPort());
