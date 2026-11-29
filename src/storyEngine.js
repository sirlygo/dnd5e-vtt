const limit = (value, length) => String(value || '').slice(0, length);

export function buildStoryPrompt({ campaign, scene, hero, party, action, skill, total, dc, success, shouldFight, noRoll, clue, journal, discoveries }) {
  const recentEvents = (journal || []).filter(entry => ['action', 'narration', 'dm', 'encounter'].includes(entry.type))
    .slice(-8).map(entry => `${entry.type}: ${limit(entry.text, 350)}`).join('\n');
  const outcome = shouldFight ? 'A combat encounter begins. Describe the enemies reacting to this exact action.'
    : noRoll ? 'This action needs no roll. Describe its immediate effect without claiming a check succeeded or moving scenes.'
    : `${hero || 'The hero'} rolled ${total} on ${skill} against DC ${dc}: ${success ? 'success' : 'failure'}. Honor that result.`;

  return `Campaign: ${campaign}. Scene: ${scene?.t || 'Unknown'}.
Current situation: ${limit(scene?.narr, 1200)}
DM background for this scene: ${limit(scene?.notes, 500) || 'None'}
Known discoveries: ${(discoveries || []).join('; ') || 'None'}
Recent events:\n${recentEvents || 'None'}
Party: ${party || 'Unknown'}
Latest player action (respond to this exact action): ${limit(action, 1000)}
Resolved outcome: ${outcome}
${clue ? `Reveal this clue naturally: ${clue}` : ''}
Describe the immediate result in 2-4 sentences. Remember what has already happened. Do not substitute a different action, reveal an unrelated secret, move the party to a new scene, or end the campaign.`;
}

export function offlineNarration({ action, scene, skill, success, shouldFight, noRoll, clue }) {
  const attempted = limit(action, 500).trim().replace(/^I am\b/i, 'You are').replace(/^I\b/i, 'You')
    .replace(/^We\b/i, 'The party').replace(/\bmy\b/gi, 'your').replace(/\bme\b/gi, 'you');
  const performed = /^(?:You|The party)\b/i.test(attempted) ? attempted : `You ${attempted.charAt(0).toLowerCase()}${attempted.slice(1)}`;
  const sentence = performed.endsWith('.') || performed.endsWith('!') || performed.endsWith('?') ? performed : `${performed}.`;
  const visibleDetail = scene?.narr?.split(/(?<=[.!?])\s+/).filter(Boolean).at(-1);
  if (shouldFight) {
    const enemies = scene?.encounter?.monsters?.slice(0, 2).join(' and ') || 'nearby foes';
    return `${sentence} ${enemies} move to meet you. Roll for initiative.`;
  }
  if (noRoll) return `${sentence} ${visibleDetail || 'The scene remains open for your next move.'}`;
  if (success) return `${sentence} Your ${skill} check succeeds. ${clue || 'You accomplish what you attempted; decide what to do next.'}`;
  return `${sentence} Your ${skill} check fails, so you have not achieved that aim yet. Try another approach.`;
}
