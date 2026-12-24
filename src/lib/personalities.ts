export interface HintPersonality {
  readonly id:
    | "mixed"
    | "classic"
    | "detective"
    | "sensory"
    | "storyteller"
    | "chaotic"
    | "cryptic";
  readonly name: string;
  readonly line: string;
}

export const HINT_PERSONALITIES: readonly HintPersonality[] = [
  { id: "mixed", name: "Mixed", line: "Each game picks a personality. A hot streak still makes the next hint harder." },
  { id: "classic", name: "Classic", line: "A neighbor, like soap for a toothbrush. Wins push it farther away." },
  { id: "detective", name: "Detective", line: "Another item from the list. Wins make that item less obvious." },
  { id: "sensory", name: "Sensory", line: "Starts beside the secret. A hot streak turns it into a feeling." },
  { id: "storyteller", name: "Storyteller", line: "Starts in the scene. A hot streak turns it into a mood." },
  { id: "chaotic", name: "Chaotic", line: "Starts farther away. A hot streak adds a wildcard." },
  { id: "cryptic", name: "Cryptic", line: "Starts farther away. A hot streak turns it into a riddle." },
];
