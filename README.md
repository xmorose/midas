# Midas

Convert MIDI files to AI-readable text and back again. Built for workflows that involve feeding musical data to language models.

## Features

- **MIDI to Text**: Upload MIDI files and get structured text output
- **Dual formats**: Robot Mode (compact) or Human-Readable format
- **AI prompt generation**: Built-in templates for creative music tasks
- **Text to MIDI**: Convert AI-generated text back to playable MIDI files
- **Modern interface**: Clean, responsive design with drag-and-drop

## Quick Start

```bash
git clone <this-repo>
cd midas-app
npm install
npm run dev
```

Open `localhost:5173` and drag in a MIDI file to get started.

## Text Format Examples

**Robot Mode** (optimized for AI):
```
BPM:120
TS:4/4

TRK
INS:acoustic grand piano
60|0.000|1.000|80
64|1.000|1.000|75
```

**Human-Readable**:
```
TEMPO: 120
TIME_SIGNATURE: 4/4

START_TRACK
INSTRUMENT: acoustic grand piano
NOTE: 60, START: 0.000, DURATION: 1.000, VELOCITY: 80
NOTE: 64, START: 1.000, DURATION: 1.000, VELOCITY: 75
END_TRACK
```

## AI Prompt Generation

The app includes 9 creative prompt templates for common music tasks:
- Add bass lines and harmony
- Create counter-melodies
- Generate variations and B-sections
- Transform musical moods
- Continue musical ideas

Each prompt includes format explanations and your MIDI data, ready to paste into AI tools.

## Project Structure

```
src/
├── components/          # Vue components
│   ├── MidiToTextConverter.vue
│   ├── TextToMidiConverter.vue
│   ├── FormatExplanation.vue
│   └── ModeSwitcher.vue
├── data/               # Static data and mappings
│   └── instrumentMap.js
├── utils/              # Utility functions
│   └── promptLibrary.js
├── App.vue
├── main.js
└── style.css
```

## Tech Stack

- Vue 3 + Vite + TailwindCSS
- `@tonejs/midi` for MIDI parsing
- `midi-writer-js` for MIDI generation
- Complete General MIDI instrument mapping

## Contributing

Pull requests welcome. The code is straightforward Vue 3 with a focus on clean MIDI conversion logic.