---
name: game-table-visual-design
description: "Visual design of the blackjack table, cards, chips, hands and action bar with a clear hierarchy of game state. Use when designing play-mode screens."
user-invocable: false
---

# Game table visual design

- **Table:** a full-bleed felt-gradient background with a subtle noise texture. The dealer area is at the top, player hands at the bottom center, and the shoe or discard indicator top right.
- **Cards:** use the Deck of Cards API SVG faces (`images.svg`), or our own local SVGs in sim previews. Aspect 5:7, radius `--radius-card`, a soft shadow, and slight overlap fanning in a hand. The face-down card uses the API back image or a tasteful custom back that matches the theme.
- **Hand total badge:** a glass pill under each hand showing "Soft 17" / "Hard 15" / "Blackjack" / "Bust", using semantic colors plus text.
- **Active hand:** a highlight ring and slight lift. Inactive split hands are dimmed to 70%.
- **Chips:** flat, modern discs with a unit value. The bet stack sits in the bet circle on the felt.
- **Action bar:** a glass-1 bar at the bottom with Hit, Stand, Double, Split and Surrender. The primary suggested action can glow subtly *only* when the strategy hint is on. Disabled actions are visibly muted, with the reason on hover.
- **Info chips:** rule set, true count (when counting is on) and shoe remaining are glass-1 chips. Keep them quiet.
- No real casino logos, branded felts or trademarked designs.
