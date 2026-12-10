/**
 * One voice at a time across the app (story 67): a player that starts claims the channel, which
 * stops whoever had it, recorded clip or browser voice. The release only clears its own claim.
 */
let owner: (() => void) | null = null;

export function claimVoice(stop: () => void): () => void {
  const previous = owner;
  owner = stop;
  if (previous && previous !== stop) previous();
  return () => { if (owner === stop) owner = null; };
}
