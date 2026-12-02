/** Microcopy strings used in more than one place (docs/specs/ux/microcopy.md). */
export const copy = {
  disclaimerShort: "For learning and strategy testing only. No real money, no prizes.",
  disclaimerLong:
    "Blackjack Strategy Lab is an educational tool. It uses practice units, not money, and nothing here can be won, bought or cashed out. Results show long-run averages: every strategy shown here still loses over time unless the rules or a counting method give the player an edge, and even then, short-run swings are large. If gambling is causing you problems, please reach out to a local support service.",
  aboutData:
    "Card images and online shuffling come from the Deck of Cards API (deckofcardsapi.com). When it's unavailable, the lab uses its own offline deck. Simulations always use the offline deck.",
  resultsEducational: "Simulated results for learning. No real money. Casinos may ban card counting.",
  emptyTable: "Place a bet and press Deal.",
  loadingShoe: "Shuffling the shoe…",
  apiFallback: "Card service unavailable. Switched to the offline deck. Your hand and bankroll are unchanged.",
  apiRetry: "Retry card service",
  apiRetrying: "Trying the card service…",
  apiRetryFailed: "Still unavailable. You're on the offline deck, which plays the same.",
  apiRestored: "Online deck restored. New shoe shuffled.",
  toastShuffle: "Shuffling a new shoe. Count reset to 0.",
  toastRulesApplied: "New rules. Fresh shoe shuffled.",
  bettingSystemsNote:
    "Betting systems change how much you bet, not the odds of each hand. Your EV per unit wagered stays the same as flat betting. What changes is the size of the swings and your risk of running out.",
  luckNote:
    "A positive result on a negative-EV strategy is short-run variance. Check whether the range includes zero.",
  resultsEmpty: "No results yet. Run a simulation to see EV, outcome rates and a bankroll chart here.",
  errorApp: "The lab hit an unexpected problem. Reload to start again. Your saved rules are kept.",
  errorScreen: "This part of the lab hit an unexpected problem. The rest still works.",
  errorChart: "The chart couldn't be drawn. The numbers above are still correct.",
} as const;

export const PRACTICE_BANKROLL = 1000;
