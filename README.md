# Elf Tech

A website from Santa's engineers. A kid opens a link or scans a code, connects to the North Pole, passes a badge check,
hears from Santa, then builds a big 3D brick set bag by bag. A parent sets it up with a short wizard and can steer the
build from their own page. Our own sets, names and figures.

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

It fits ordinary PHP hosting, in a folder of its own.

1. Run `node build.js` and upload what is inside `dist/`, including `.htaccess`, to a new folder such as `elf-tech`.
2. On the server, copy `config.sample.php` to `config.php` and set the invite code.
3. Open the folder's address over https and set up a test family.
4. Check that `data/secret.php` in that folder shows an error or an empty page.

For an update, upload the new files over the old ones. Leave `config.php` and `data/` alone.

## Bring in a newer engine

    node tools/import-engine.js path/to/engine/source private-words.txt

The script makes a few small changes that turn the engine into the shared version. If the engine has changed underneath one
of them, it stops and says which. The optional second file lists words, one a line, that must not end up in here.
Keep that file out of the repository.

## Made with

three.js (MIT), qrcode-generator by Kazuhiko Arase (MIT), Saira Condensed and JetBrains Mono (SIL Open Font License).
