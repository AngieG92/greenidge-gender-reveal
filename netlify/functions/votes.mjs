import { getStore } from "@netlify/blobs";

const store = getStore("greenidge-gender-votes");
const KEY = "votes";

export default async (req) => {
  try {
    if (req.method === "GET") {
      const votes = await store.get(KEY, { type: "json" }) || {
        boy: 0,
        girl: 0
      };

      return new Response(JSON.stringify(votes), {
        headers: { "Content-Type": "application/json" }
      });
    }

    if (req.method === "POST") {
      const body = await req.json();
      const team = String(body.team || "").toLowerCase();

      if (team !== "boy" && team !== "girl") {
        return new Response(
          JSON.stringify({ error: "Invalid vote" }),
          { status: 400 }
        );
      }

      const votes = await store.get(KEY, { type: "json" }) || {
        boy: 0,
        girl: 0
      };

      votes[team] += 1;
      await store.setJSON(KEY, votes);

      return new Response(JSON.stringify({
        success: true,
        votes
      }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response("Method not allowed", { status: 405 });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Voting service error" }),
      { status: 500 }
    );
  }
};
