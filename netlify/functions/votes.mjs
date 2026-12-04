import { getStore } from "@netlify/blobs";

const store = getStore("greenidge-gender-votes");
const KEY = "votes";

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "no-store"
};

export default async (req) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          ...headers,
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        }
      });
    }

    if (req.method === "GET") {
      const votes = await store.get(KEY, { type: "json" }) || {
        boy: 0,
        girl: 0
      };

      return new Response(JSON.stringify({
        boy: votes.boy || 0,
        girl: votes.girl || 0,
        total: (votes.boy || 0) + (votes.girl || 0)
      }), { headers });
    }

    if (req.method === "POST") {
      const body = await req.json();
      const team = String(body.team || "").toLowerCase();

      if (team !== "boy" && team !== "girl") {
        return new Response(
          JSON.stringify({ error: "Invalid vote" }),
          { status: 400, headers }
        );
      }

      const votes = await store.get(KEY, { type: "json" }) || {
        boy: 0,
        girl: 0
      };

      votes[team] = (votes[team] || 0) + 1;

      await store.setJSON(KEY, votes);

      return new Response(JSON.stringify({
        success: true,
        boy: votes.boy,
        girl: votes.girl,
        total: votes.boy + votes.girl,
        votes
      }), { headers });
    }

    return new Response("Method not allowed", {
      status: 405,
      headers
    });

  } catch (error) {
    console.error("Voting error:", error);

    return new Response(
      JSON.stringify({ error: "Voting service error" }),
      { status: 500, headers }
    );
  }
};
