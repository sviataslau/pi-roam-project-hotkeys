# Project hotkeys

A Pi Roam plugin. It gives each of your first nine projects a key that opens it, and shows the key on the project's
row in the left rail.

![A project's row in the rail with its key, ^2, as a keycap at the row's end](docs/rail.png)

*The key as the Instrument theme draws it.*

| Device | Keys |
| --- | --- |
| Mac | Ctrl+1 to Ctrl+9 |
| Other | Alt+1 to Alt+9 |

Press the key of the project that is already open to fold its row in the rail. Press it again to unfold it.

A project's number is its place among the projects in the rail, from the top. The rail sorts projects by name, so a
new or renamed project can move the numbers.

## Change the keys

Your name in the title bar, then **Keyboard shortcuts**. The commands are **Open project 1** to **Open project 9**.
Change a key or remove it there. A project whose command has no key shows no key on its row.

The commands are in the command menu (Cmd+K) too.

## How the key looks

The plugin draws a small plain label. A theme can dress it: the element is `[data-project-hotkey]`, its value the
project's number and its text the key. The [Instrument theme](https://github.com/sviataslau/pi-roam-instrument-theme)
draws it as a keycap.

## Install

You need Pi Roam 1.12 or newer.

```sh
pi-roam plugin install <this repository's address>
```

## Limits

- In a browser tab, the browser may take a key first. Chrome on Linux uses Alt+1 to Alt+8 for its own tabs, for
  example. The keys work in the Pi Roam app and in an installed web app. Change them where they collide.
- A key opens the project that was in that place when the rail was last shown. While the rail is hidden, the keys go
  to the projects it showed last.
- Only projects at the rail's top level get a key, not projects inside a project.

## Develop

```sh
npm test   # how a key reads on a row, and which rows get one
```
