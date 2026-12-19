# SkyBrew Tokyo (空とぶ珈琲)

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/mrrrph00/skybrew-tokyo/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/mrrrph00/skybrew-tokyo/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

Fly a little coffee-delivery plane over a real Tokyo map and deliver
5 fresh beans before the day is over. Entry for the make.fun bounty
[Make the best flight game](https://make.fun/bounty/best-flight-game-20261219-1200).

You pilot a cream-and-teal propeller plane carrying a paper coffee cup,
and fly through golden rings to pick up five coffee beans spread across
Tokyo: Omotesando, Aoyama, Meiji Jingu Gaien, Sendagaya and Shinjuku
Gyoen. The map is built from real OpenStreetMap data (GeoJSON): about
4,800 buildings, the real road network, parks and the river. Fly low
between the towers, but don't crash into them. HUD shows altitude,
speed and heading.

Why it feels alive:

- Day and night cycle: morning, noon, sunset and night, with stars, the
  moon, and building windows that light up after dark.
- Four seasons: sakura petals in spring, green summer, autumn leaves,
  and snow-covered rooftops in winter.
- Weather: clear, rain with lightning, fog, and snow in winter.
- A living city: taxis, buses, trucks and cars drive on the left like
  in Japan, along the real roads. Vertical neon signs hang on the
  buildings, with Mount Fuji on the horizon.
- Wildlife: flocks of crows, pigeons and sparrows circle the parks and
  scatter when you get close.
- Details: 3D coffee beans with glowing rings and light beams,
  volumetric clouds, and a pilot whose scarf flutters in the wind.

## Play

Open `game/index.html` in a desktop browser. No network, no build step;
Three.js r128 is vendored beside it in `game/three.min.js`.

- Touch: drag the screen to steer and climb or dive.
- Keyboard: arrow keys or WASD. Space switches the camera.
- Buttons for TIME, SEASON, WX (weather), QUALITY (Low, Med, High)
  and VIEW.
- Instruments overlay (`game/skybrew-plus.js`): compass tape, district
  minimap with the delivery route, bean checklist, altitude trend and
  wind readout, FPS meter with gentle auto-quality, and a persistent
  flight log (flights, beans, best delivery time).
- Press H to hide or show the instruments overlay for a clean view.
  On small screens the overlay shrinks and the checklist hides, so
  the plane and the next golden ring stay visible while steering.

## Screenshots

![Title](screenshots/1-title.jpg)
![Chase view over Tokyo](screenshots/2-chase-tokyo.jpg)
![Golden ring and coffee bean](screenshots/3-ring-bean.jpg)
![Sunset over the city](screenshots/4-sunset.jpg)

## Credits

Map data © OpenStreetMap contributors, available under the Open
Database License (ODbL). Rendering by Three.js (MIT). Game code MIT
licensed; original idea, art and names.
