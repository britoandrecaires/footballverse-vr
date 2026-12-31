# ⚽ FootballVerse VR

![Status](https://img.shields.io/badge/Status-In%20Development-orange)
![A-Frame](https://img.shields.io/badge/A--Frame-VR-EF2D5E)
![WebXR](https://img.shields.io/badge/WebXR-Immersive%20Web-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E)
![HTML5](https://img.shields.io/badge/HTML5-E34F26)
![CSS3](https://img.shields.io/badge/CSS3-1572B6)

## Overview

FootballVerse VR is an interactive virtual football museum designed to bring football history to life through immersive 3D environments and intuitive user interactions.

The project aims to combine web-based virtual reality, multimedia content and user experience design to deliver an engaging digital museum accessible through a web browser.

## Run locally

From the repository root, start a static server with Python 3.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [FootballVerse VR](http://127.0.0.1:8765/). The museum and its exhibits load from the repository. Opening a citation or a model credit requires internet access.

- Desktop — use WASD to move, drag to look around, and press E near a door or exhibit. Press Escape or use the close button to dismiss a card.
- Touch — hold **Avançar** to move, drag the scene with another finger to look around, and tap the action shown near a door or exhibit.
- Galleries — Trophy Room has six trophies, Football Heritage Room has fourteen objects, and Legends Room has ten figures of seven players. The exhibit cards include the sources and model credits.

Run the automated checks with Node.js 22.

```sh
node --test tests/*.test.mjs
```

## Planned Features

- Immersive 3D museum environment.
- Interactive football trophy exhibitions.
- Historical football jersey collections.
- Legendary football player exhibitions.
- Multimedia content and audio-guided experiences.
- Interactive football knowledge quiz.
- Desktop and mobile navigation.
- Alternative interaction methods beyond traditional keyboard and mouse controls.

## Technology Stack

| Technology | Purpose |
|------------|---------|
| A-Frame | 3D environment and VR development |
| WebXR | Immersive web experiences |
| JavaScript | Application logic and interactions |
| HTML5 | Application structure |
| CSS3 | Interface design and styling |
| Git & GitHub | Version control and collaboration |

## User Experience

The project focuses on:

- Intuitive navigation.
- Clear visual feedback.
- Accessibility and usability.
- Immersive user interaction.
- User-centered design.
- Usability testing and evaluation.

## Development Roadmap

- [x] Project concept and theme definition
- [x] Repository initialization
- [ ] User requirements and use cases
- [ ] Museum environment development
- [ ] Interactive exhibition development
- [ ] Alternative interaction implementation
- [ ] Multimedia integration
- [ ] User testing and usability evaluation
- [ ] Documentation and demonstration video
- [ ] Final release

## Live Demo

Coming soon.

## Screenshots

Screenshots will be added as development progresses.

## Development Team

| Developer | GitHub |
|-----------|--------|
| André Martins de Brito | [@britoandrecaires](https://github.com/britoandrecaires) |
| Diogo Faria Viana | [@Vianass](https://github.com/Vianass) |

## Academic Context

- Institution: Polytechnic Institute of Viana do Castelo (IPVC)
- School: School of Technology and Management (ESTG)
- Degree: Master's in Informatics Engineering
- Course: Interaction and User Experience
- Academic Year: 2026/2027

## Project Status

Currently in development.

---

FootballVerse VR — Bringing football history into virtual reality.
