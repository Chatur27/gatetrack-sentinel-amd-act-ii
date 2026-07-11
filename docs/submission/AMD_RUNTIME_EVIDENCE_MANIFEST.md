# AMD / Fireworks Runtime Evidence Manifest

The exported AMD evidence pack should contain:

- requested model;
- executed model;
- Fireworks request ID;
- HTTP status;
- provider latency;
- token usage;
- structured schema accepted/rejected;
- exact validator diagnostic when rejected;
- deterministic route and score;
- grounding policy IDs;
- fallback state and reason;
- hardware-claim boundary.

Do not claim Gemma execution unless a Gemma model genuinely executes. Fireworks provider execution and specific AMD GPU identity remain separately evidenced.
