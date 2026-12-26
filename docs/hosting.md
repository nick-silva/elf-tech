# Hosting Elf Tech

Start with the four steps in the [readme](../README.md#put-it-on-your-own-website). Everything here is optional.
All settings live in `config.php` on your server. [`config.sample.php`](../site/config.sample.php) explains each one.

## Email the links

Without this, the last page of the setup shows the links, and people copy them. With it, they also get them by email: a play link for
each child and a separate link for the grown-up. Add these two settings next to `invite`:

```php
    'site' => 'https://your-site.example/elf-tech',
    'mail' => [
        'from' => 'elves@your-site.example',
        'name' => 'Elf Tech',
        'host' => 'smtp.your-host.example',
        'port' => 465,
        'password' => 'the mailbox password',
    ],
```

- `from` is a mailbox you make at your host. If you sign in to it with another name, add `'user' => 'that name'`.
- `host` is your mail provider's outgoing server. Use port 587 if 465 is blocked.
- If a mail doesn't go out, the setup is still saved and the links are on the page. The reason is in `data/mail-problem.php` on the
  server, which you can read over SFTP but not in a browser.
- Mail goes at most 5 times for a family, 5 times a day to one address, 10 times a day from one connection and 50 times a day in all.

## A link for anyone, with no setup

`https://your-site.example/elf-tech/try/` opens the whole workshop at once, from the front door to the ending, with every set. Santa's
words there suit anybody on any day of the year. There is no name in them, no wish list and no grown-up's page, and a build is kept only on the
device it was made on. It uses none of your setups. Change the words in `src/anyone.js`.

It can be opened 1,000 times a day, and 100 times a day from one connection. That is counted apart from the families, so a busy day there
never keeps a family out. Past the limit, visitors are asked to come back tomorrow. To change the number, add this line to `config.php`. A
`0` closes the page:

```php
    'opens_by_anyone' => 1000,
```

## Limits

A link gets passed around, so there are limits. These numbers apply until you put others in `config.php`:

```php
    'max_setups' => 100,       // how many families can ever be set up. Deleted ones count too
    'setups_open' => true,     // false closes setup at once
    'opens_per_family' => 500, // how often one family can open the workshop in a day
    'opens_per_day' => 6000,   // the same for all families together
```

- When every setup is used, or setup is closed, the wizard says sorry before it asks anything. Families that are set up carry on.
- Past a daily limit, a child sees "The workshop is resting" and is asked to come back tomorrow. A workshop that is already open keeps
  going, and the grown-up's page always works. The day starts at midnight UTC.
- One internet connection can set up 10 families a day, or 5 when no code is needed. People who share a connection share that number. Add
  `'setups_per_connection' => 20` if a whole class sets up from one place.
- Changing `invite` stops the old setup link. Families that are set up keep working.
- The limits don't stop anyone from loading the pages themselves. A first visit to the workshop is about 600 KB, and browsers keep the big
  files until they change.

## Let anyone set up, with no code

Setup asks for the invite code unless you say otherwise. To open it to everybody, add this line to `config.php`:

```php
    'invite_needed' => false,
```

The link to send is then `https://your-site.example/elf-tech/setup/`. Older links with a code after the `#` keep working. Anyone who finds
the page can now set up a family and have the links emailed to an address they type, so keep `max_setups` at a number you are happy with.
Take the line out, or set it to `true`, to ask for the code again. Families that are set up aren't affected.

## See how much it's used

Put a long random code after `'owner' =>` in `config.php`, 16 characters or more. Then open
`https://your-site.example/elf-tech/count/#that-code`. It shows how many setups, openings and visits to `try/` there were, and
names no family.

## Update a site that is already up

Run `npm run build` again and upload what is in `dist` over the old files. Don't delete or rename anything on the server first.

1. Everything except `api.php`, `store.php`, `mail.php` and the `.html` files.
2. Then `store.php`, `mail.php` and `api.php`, in that order.
3. The `.html` files last.

Leave `config.php` and `data` on the server as they are. Older settings keep working.

## Upload with a button on GitHub

This works in your own copy of the repository. Do this once:

1. At your host, make an empty folder for the site. Then make an SFTP login that opens only that folder.
2. In your copy on GitHub, open Settings, then Secrets and variables, then Actions, and add these secrets:

| Secret | What it is |
| --- | --- |
| `SFTP_HOST`, `SFTP_USERNAME`, `SFTP_PASSWORD` | The login from step 1 |
| `INVITE_CODE` | The code people need to set up a family, 10 characters or more. You can switch it off in `config.php` later |
| `SITE_URL` | The folder's address, such as `https://your-site.example/elf-tech` |
| `MAIL_FROM`, `MAIL_PASSWORD`, `MAIL_HOST` | Only if you want the links emailed |

After that, open Actions, choose "Put Elf Tech online", and press Run workflow. It builds, runs the checks, uploads, and looks at the live
site. It writes `config.php` the first time and never changes it again. It stops if the folder holds something else, and it never deletes
anything there. Pushing code doesn't upload anything.

## Other web servers

`.htaccess` is for Apache, which most shared hosting uses. On another server, such as nginx, block the `data` folder yourself. Its files
also stop at their first line when PHP opens them, but don't rely on that alone.
