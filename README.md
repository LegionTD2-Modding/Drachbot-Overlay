# Drachbot Overlay

This [ProLeak](https://github.com/LegionTD2-Modding/ProLeak) plugin for Legion TD 2 displays each player's recent ranked games, as recorded by Drachbot, on the loading screen and on profiles.

It is the ProLeak version of Drachir's [DrachbotOverlay](https://github.com/Drachiir/DrachbotOverlay) mod.

## Statistics

| Line | Content |
|---|---|
| Title | Number of games, wins, losses and total Elo change |
| MMs | Mastermind playstyles and how often the player picked each one |
| Wave 1 | How often the player sent a snail, upgraded the king or saved on wave 1 |

Hover over an icon to see its name.

The loading screen displays no Drachbot statistics for bots, or in Classic and PvE games.

## The game's Scouting option

The game has a similar box, enabled with the Scouting option. Drachbot's box replaces it. If Drachbot has no data for a player and Scouting is enabled, the game's box appears for that player.

## Network access

The plugin sends the name of each displayed player to `stats.drachbot.site`, which returns the statistics. It keeps each answer for 5 minutes.

## License

MIT. See [LICENSE](LICENSE).
