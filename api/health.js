export default function handler(req, res) {
  return res.status(200).json({
    status: "ok",
    project: "Cubiczan Governed Market-Intelligence Agent",
    track: "Track 3: Build with Bittensor Subnets",
    subnets: [
      { name: "Desearch", netuid: 22, role: "Evidence retrieval" },
      { name: "Synth", netuid: 50, role: "Probabilistic price forecast" },
      { name: "Chutes", netuid: 64, role: "Decentralized LLM synthesis" }
    ],
    liveKeysConfigured: Boolean(
      process.env.DESEARCH_API_KEY && process.env.SYNTH_API_KEY && process.env.CHUTES_API_KEY
    ),
  });
}
