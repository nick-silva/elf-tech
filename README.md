# Elf Tech

A website from Santa's engineers. A kid opens a link or scans a code, connects to the North Pole, passes a badge check,
hears from Santa, then builds one of three big 3D brick sets bag by bag. A parent sets it up with a short wizard and can steer the
build from their own page. Our own sets, names and figures.

![The front door: candy cane letters over a globe with the North Pole on top](docs/door.webp)

## A quick tour

| | |
| --- | --- |
| ![The setup wizard, choosing what the badge says](docs/setup.webp)<br>**A parent sets it up.** Pick what Santa has noticed, and see it take shape. | ![A red signal climbing the globe](docs/signal.webp)<br>**The kid connects.** The signal climbs from your part of the world to the Pole. |
| ![Elves at work on the print floor while Santa talks](docs/santa.webp)<br>**Santa says hello,** in the parent's own words. | ![An open box with twelve numbered bags](docs/bags.webp)<br>**The box opens.** Twelve bags, numbered for a reason. |
| ![A pyramid half built, with loose bricks sorted beside it](docs/build.webp)<br>**They build it,** with a booklet, sorted parts and bricks that click in. | ![The finished pyramid with a golden scorpion](docs/finished.webp)<br>**Then it's theirs to play with:** hats, poses, fireworks, one large scorpion. |

## Three sets on the shelf

![The kit shelf with three boxes](docs/shelf.webp)

| | |
| --- | --- |
| ![A tall white and gold tower with a jet on its landing pad](docs/skyguard.webp)<br>**Skyguard Tower.** Five floors of heroes, a jet, and someone moody on the roof. 377 pieces. | ![A dark keep with lava, stairs and an orange dragon](docs/emberkeep.webp)<br>**Emberkeep.** Lava, a hundred bad decisions, and a dragon who only wants a biscuit. 324 pieces. |

The third is the **Pyramid of the Golden Scorpion**, 467 pieces, seen half built above.

![Running through Emberkeep as Fern, with a dragon next to the gate](docs/playmode.webp)

**Then jump in.** In play mode they run around the finished set as one of its little people, hunting for golden cogs.

## The parent's office

![The parent's office, with two screens playing](docs/office.webp)

From the office, a parent sees who is playing, moves a build to any step, changes Santa's words or deletes it all.
Maple and Otis are made up.

## Run it on your computer

You need [Node](https://nodejs.org) 20 or newer and [PHP](https://www.php.net) 8.1 or newer. There is nothing to install with npm.

    node build.js
    cp site/config.sample.php dist/config.php

Open `dist/config.php`, put any word in `invite`, then:

    php -S localhost:8080 -t dist

Go to http://localhost:8080 and type your invite word. Building again empties `dist/`, including the test setups in it.

To look at everything without PHP, run `node build.js preview`, then `npx http-server preview-dist` or any other
static server. It has a pretend server inside, and the invite code is `cocoa`.

Check the server rules with `node build.js && node test/api.js`.

## What is where

| Folder | What it holds |
| --- | --- |
| `engine/` | The 3D workshop: sets, building, play mode. Copied in by `tools/import-engine.js`, so don't edit it here |
| `src/config.js` | The neutral words and settings around the engine |
| `src/play.js` | Reads the play link, fetches that kid's setup, starts the engine |
| `src/setup.*` | The wizard |
| `src/office.*` | The parent's page for one family |
| `src/kid-form.js` | The form for one kid, shared by those two, with the badge lines and Santa's suggested words |
| `site/api.php`, `site/store.php` | The server: PHP, no database |
| `tools/deploy.sh` | What the "Put Elf Tech online" action runs |
| `preview/` | The pretend server and frame for the preview |

## How families are kept apart

- Setting up needs the invite code from `config.php`. With no code there, setup is closed.
- Each family is one file in `data/`, with up to six kids. It holds first names or nicknames, badge lines, Santa's words,
  a rough region, build progress, the kind of device in use, and set requests. It has no emails, birthdays or accounts.
- A **play link** opens the workshop for one kid. A page opened with it also receives the setups of the other kids in the same
  family, so a parent can switch who is playing.
- The **office link** is a separate secret. Only its hash is stored, so a lost one can't be recovered.
- Both secrets sit after the `#` in the link, which browsers don't send, so they don't land in web server logs.
- Text is checked and limited on the server, links and markup are refused, and wrong guesses are slowed down.
- A parent can delete everything from the office. A family nobody opens for 180 days is deleted.

## Put it on a website

It fits ordinary PHP hosting (8.1 or newer), in a folder of its own. Pushing code never puts anything online.

**With the button.** Do this once:

1. At your host, make an empty folder for it inside the folder your website uses, such as `elf-tech`. Then make an SFTP login that
   opens only that folder.
2. In this repository, go to Settings, Secrets and variables, Actions. Add four secrets: `SFTP_HOST`, `SFTP_USERNAME`,
   `SFTP_PASSWORD`, and `INVITE_CODE`, the code people will need to set up a family (6 characters or more).
3. On the Variables tab there, add `SITE_URL`, the folder's address, such as `https://your-site.example/elf-tech`.

After that, go to Actions, "Put Elf Tech online", Run workflow. It builds, runs the server checks, uploads, then checks the live
site. It stops without uploading if the login opens a folder that holds something else, and it never deletes anything there.

**By hand.** Run `node build.js`, copy `site/config.sample.php` to `dist/config.php`, set the invite code, and upload what is in
`dist/`, including `.htaccess`. Check that `data/secret.php` in that folder shows an error or an empty page. For an update,
upload over the old files and leave `data/` alone.

## Bring in a newer engine

    node tools/import-engine.js path/to/engine/source private-words.txt

The script makes a few small changes that turn the engine into the shared version. If the engine has changed underneath one
of them, it stops and says which. The optional second file lists words, one a line, that must not end up in here.
Keep that file out of the repository.

## Made with

three.js (MIT), qrcode-generator by Kazuhiko Arase (MIT), Saira Condensed and JetBrains Mono (SIL Open Font License).
