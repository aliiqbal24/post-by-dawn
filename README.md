# Post by Dawn

[Play a letter](https://aliiqbal24.github.io/post-by-dawn/) · [Write your own](https://aliiqbal24.github.io/post-by-dawn/#write) · [See a complete flight, including the ending](https://aliiqbal24.github.io/post-by-dawn/gameplay.mp4)

A letter you have to play to open. Tap or press Space as each light enters the ring. Precise hits play a note from the score, and every 19 catches another bird joins you. Reach the lighthouse with at least half the lights to open your letter.

The sender can change the sky, write the last line and choose a rhythm. The eight beats you choose return three times in the 65-second journey. Play with headphones for detail. For wider timing windows, open Guide and choose Drift.

## Run locally

Run `python3 build.py` and open release/index.html in a recent browser. The game uses Canvas, Web Audio and locally bundled font and audio files. To run the editable source files, serve the directory using `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/. The hosted version embeds the resources in a single HTML document, which also enables downloading a playable edition from the letter editor.

## Inside

- letter.js contains the initial letter, palette and motif.
- flight.js defines the beat chart and hit windows.
- art.js draws the sea, bird, light trails and dawn.
- game.js handles input, scoring, audio and export.

The original soundtrack was created with OpenAI Sound, and its recorded samples supply the note feedback. The project was developed with AI collaboration. See fonts/ for the typeface licenses. The video uses timed key presses to demonstrate a run and includes the ending.

When you share a downloaded edition, its letter is readable in the source. Use it for a surprise, never for secrets.
