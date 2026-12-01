# Psychological-PC

## Story controls
- The story advances through ordinary desktop use, opening the file manager and playing BIRD HOP.
- Search `northstar://logout` in the in-game browser to reach the ending choice.
- Search `3LT`S4` after reaching a BIRD HOP best score of 10 to discover the keyboard-layout secret ending.

## Safety and persistence
All file operations are virtual and stay inside the game. No real operating-system files, processes, or settings are accessed. Progress is stored in browser localStorage.

## Northstar OS 4.18 updates
- Northstar Store includes additional virtual apps: Paint, Music, Minesweeper, 2048 and Stopwatch.
- Settings now control wallpaper, theme, notification visibility, system sounds, volume, low-power mode and simulated charging.
- A simulated battery indicator appears in the taskbar. Battery use is part of the game simulation only.
- BIRD HOP uses a smaller canvas and throttled rendering; animation pauses when its window is minimized or the page is hidden.
- Paint exports PNG files to the real browser download folder only when the user presses PNG保存. The in-game file manager remains virtual.

- Auto-update setting controls a simulated local update check; diagnostics reveals local system status only and does not transmit data.
- Battery simulation starts at 100%, drains during active play, and can be recharged from Settings. Offline time is not charged.
- System UI now plays short synthesized interaction and notification tones when sound is enabled.
