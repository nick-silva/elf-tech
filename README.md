# Elf Tech

A North Pole workshop in a web browser, made for one child at a time. You answer four questions and get a link to give them.
They connect to Santa's server, he greets them by name, and an elf engineer hands them the 3D brick set you picked, to build piece by
piece.
When it's finished, they can run around inside it, and look for the secret that every set keeps.

Children need no account and nothing to install. There are no ads and no tracking.

![A finished pyramid in the desert, with a giant golden scorpion in front of it](docs/pictures/finished.webp)

## Try it on your computer

1. Install [Node](https://nodejs.org), version 20 or newer.
2. Press the green **Code** button on this page, choose **Download ZIP**, and unzip it.
3. Open a terminal in that folder and type `npm start`.
4. Open <http://localhost:8080> in your browser.

That is the whole thing with a pretend server. What you type stays in your browser, and no email is sent.

## Put it on your own website

You need web hosting with PHP 8.1 or newer, which most ordinary hosting has. There is no database.

1. Type `npm run build`. It makes a folder called `dist`.
2. In `dist`, copy `config.sample.php` to `config.php`. Open the copy and put a code of your own between the quotes after
   `'invite' =>`. Use 12 letters and numbers or more, so nobody can guess it.
3. Upload everything in `dist` to a new folder on your website, such as `elf-tech`. Include the hidden file `.htaccess`.
4. Open `https://your-site.example/elf-tech/setup/#your-code`, with your own address and code.

That last address is the one link to send to family. It opens the setup with nothing to type. You can also
[let anyone set up without a code](docs/hosting.md#let-anyone-set-up-with-no-code).

Before you send it, open `https://your-site.example/elf-tech/data/secret.php`. You should see an error or an empty page. If you see a
long code, take the folder down, because your host isn't running PHP there.

The page `try/` in the same folder shows the whole workshop to anyone, with no setup and no name. Send that one to people who just want a
look.

[More about hosting](docs/hosting.md) covers emailing the links, limits, updates and seeing how much it's used.

## A look inside

Maple and Otis are made up.

| | |
| --- | --- |
| ![The setup wizard, with pictures of the sets and Pudding's Valley picked for Maple](docs/pictures/setup.webp) **The setup.** Four questions, and one of them is which set comes first. | ![The Elf Tech front door, with a dotted globe and northern lights](docs/pictures/door.webp) **The front door.** This is what opens when the child scans the code. |
| ![A red signal climbing across a dotted globe towards the North Pole](docs/pictures/signal.webp) **The signal.** It travels from their part of the world to the Pole. | ![Rows of elves at work, with a message from Santa to Maple](docs/pictures/santa.webp) **Santa on the line.** Every word is yours to change. |
| ![A shelf of boxes with pictures of the sets, and small trophies standing beside some of them](docs/pictures/shelf.webp) **A shelf of thirteen sets.** 271 to 467 pieces each. Every set has a secret, and its trophy stands beside the box. | ![Twelve numbered bags in front of a set's box](docs/pictures/bags.webp) **Numbered bags.** Pick one, burst it, and the pieces sort themselves. |
| ![A half-built pyramid with the pieces for this step laid out](docs/pictures/build.webp) **Building.** Tap a piece to see where it goes. | ![A green elf seen from behind, running up a stone path to the castle gate](docs/pictures/playmode.webp) **Play mode.** Pick a figure and run around the set you built. |

## The sets

| | |
| --- | --- |
| ![A blue and white glass tower with a red jet on its landing pad](docs/pictures/skyguard.webp) **Skyguard Tower.** Home to heroes with their own problems. | ![A dark castle with red roofs, a lava river and an orange dragon](docs/pictures/emberkeep.webp) **Emberkeep.** A lava river, a dragon, and somehow a library. |
| ![A fairground with a Ferris wheel, a carousel and striped stalls](docs/pictures/carnival.webp) **Juniper's Winter Carnival.** The rides turn, and you can get on them. | ![A race track with a garage, a striped grandstand and green hills](docs/pictures/racetrack.webp) **The Cocoa Loop.** Three cars to drive, and a clock to beat. |
| ![A tall blue dinosaur, a volcano and a lookout hut in a green valley](docs/pictures/dinovalley.webp) **Pudding's Valley.** A dinosaur to ride and a volcano full of jam. | ![A glass dome with an open front, a rocket and a rover](docs/pictures/moonbase.webp) **Moon Base Marshmallow.** Weak gravity, a rover, and one neighbour. |
| ![A pirate ship with patchwork sails, a jetty and a small green sea serpent](docs/pictures/pirateship.webp) **The Pirate Ship Second Helping.** Take the wheel, and fire the snowballs. | ![Santa's workshop with its doors open, and a sleigh and two reindeer in the snow](docs/pictures/santaworkshop.webp) **Santa's Workshop.** The sleigh in the yard flies. |
| ![A lab on the sea floor with a pink squid and an orange submarine](docs/pictures/undersealab.webp) **The Deep End.** A submarine to pilot, and a squid who likes company. | ![A snowy station with a clock tower, a tunnel and a green steam engine](docs/pictures/trainstation.webp) **The Last Stop.** Two loops of track, and a train to drive. |
| ![A red pinball machine in the snow, with a ski run and a yeti on the table](docs/pictures/pinball.webp) **The Runaway Snowball.** A pinball machine that really plays. | ![A plumbing shop with a van, a big yellow tap and a pipe going down](docs/pictures/plumbers.webp) **Silva Bros. Plumbing.** There is a whole level at the bottom of the pipe. |

The Pyramid of the Golden Scorpion is the one at the top of this page.

The grown-up has a page of their own. It shows who is playing and where, and can change what Santa says, move a build to any step,
or delete everything.

![The grown-up's page, with two devices and where each build stands](docs/pictures/office.webp)

## What it keeps about a child

A first name or nickname, the words you wrote for Santa, a rough part of the world, how far each build has got, and what kind of device
is in use. It never asks for a birthday or a photo. A parent can delete everything, and it goes by itself after 180 days without a
visit. Anyone who has a child's link can open it, so share it like you would share a photo.

[How it works](docs/how-it-works.md) has the details, and explains where to find things in the code.

## License

[MIT](LICENSE) © 2026 Nick Silva. It includes three.js, a QR code generator and two fonts, which have
[their own licenses](THIRD-PARTY-LICENSES.txt). The sets, figures and names are original. Elf Tech isn't connected to any toy company.
