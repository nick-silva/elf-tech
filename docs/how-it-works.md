# How Elf Tech works

Plain JavaScript in the browser and plain PHP on the server. Nothing to install, no database, no framework.

## Where to find things

| Folder | What it holds |
| --- | --- |
| `engine/` | The 3D workshop. The files that start with `2` are the sets, with their words and steps, and the ones that start with `3` draw the pieces. `7-intro.js` is the opening, `8-build.js` the building, `9-play.js` free building, `10-run.js` play mode and `10b-roam.js` the creatures you can ride. The other `10` files are what one set adds to play mode, such as the fairground rides. `11-areas.js` draws what stands around a set, `12-quest.js` runs the secrets, `13-trophies.js` the trophies and `14-news.js` the message about new boxes. Each `q-` file holds one set's surroundings, secret and talk, and `4b-tunes.js` its sounds. `order.json` lists the order they load in. A new set always goes after the others there, because its place is part of the workshop codes. It also needs a picture in `src/sets/`, 480 by 400, for the setup |
| `src/config.js` | The words and settings around the engine, such as the elf's name |
| `src/play.js` | Reads the child's link, fetches their setup and starts the engine |
| `src/anyone.js` | The words on `try/`, the page that anyone can open. It is the same workshop with no name, no wish list and no setup |
| `src/setup.*` | The setup wizard |
| `src/office.*` | The grown-up's page |
| `src/count.*` | The owner's page with the counts |
| `src/kid-form.js` | The questions about one child, with the badge lines and Santa's suggested words |
| `site/` | The server: `api.php` answers the pages, `store.php` keeps the files, `mail.php` sends the one email |
| `preview/` | The pretend server behind `npm start` |
| `build.js` | Puts it all together in `dist/` |

## Links and keys

- Setting up needs the invite code from `config.php`. With no code there, setup is closed, unless `'invite_needed' => false` opens it to
  anyone.
- A **play link** opens the workshop for one child. The page also receives the setups of the other children in the same family, so a parent
  can switch who is playing.
- The page `try/` needs no key. The server counts the visit and stores nothing about it. Builds and requests stay on the visitor's device.
- The **grown-up's link** is a separate secret. The server keeps only a hash of it, so a lost one can't be recovered.
- Each secret sits after the `#` in its link. Browsers don't send that part, so it doesn't end up in web server logs.
- Wrong guesses are slowed down, and other websites can't call the server from a visitor's browser.

## What is stored

Each family is one file in `data/`, with up to six children: first names or nicknames, badge lines, Santa's words, the first set, a rough part of the
world, build progress, the kind of device in use, and requests for new sets. Links and markup in the text are refused, and every page
shows it as plain text.

The grown-up's email address is used to send the links and isn't stored. To slow down guessing and flooding, scrambled marks of
connections and mail addresses are kept for up to two days. `data/days.php` counts how often each family opened the workshop today, and
the daily totals for 30 days. `data/visits.php` holds the number of visits to `try/`, by day. When a grown-up deletes a family, its
number stays in `data/gone.php`, so that the family's devices clear the builds as well.

## Check your changes

`npm test` runs seven sets of checks. They need PHP 8.1 or newer, and the mail check also needs OpenSSL. Nothing leaves your computer.

| File | What it checks |
| --- | --- |
| `test/api.js` | Who can open and change what |
| `test/limits.js` | The limits and the counts |
| `test/mail.js` | The email, against a pretend mail server |
| `test/office.js` | The grown-up's page, with a slow, silent or late server |
| `test/play.js` | The children's links: no build is lost, moved or opened by the wrong child. The page for anyone, and the whole first visit, once for every set |
| `test/setup.js` | The setup wizard, with the choice of a first set |
| `test/stuck.js` | Clumsy fingers, the Back button, and running wild in every set without getting stuck |

The last four open the pages in a real Chrome. They need Node 22, and they are skipped if there is no Chrome.
