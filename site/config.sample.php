<?php
// Copy this file to config.php and fill it in. config.php stays on the server and is never put on GitHub.
return [
    'invite' => '', // the code that lets someone set up a family. Empty means nobody can
    'invite_needed' => true, // false lets anyone set up a family without a code. The limits below still hold
    'keep_days' => 180, // a family that nobody has opened for this many days is deleted

    // Limits, so that a link that gets passed around can't run away. Families that are already set up are never affected by the first two.
    'max_setups' => 100, // how many families can ever be set up. Deleted ones count too. Raise it to let more in
    'setups_open' => true, // false closes setup at once
    'opens_per_family' => 500, // how often one family can open the workshop in a day. After that, a kind message says to come back tomorrow
    'opens_per_day' => 6000, // the same for all families together. The day starts at midnight UTC
    'opens_by_anyone' => 1000, // how often the page that needs no setup (try/) can be opened in a day, counted apart from the families. 0 closes it
    'owner' => '', // a long random code of your own, 16 characters or more. It opens the page with the counts: count/#the-code

    // To email the links after setup, fill in both of these. Without them everything else works, and nothing is emailed.
    'site' => '', // this folder's own address, such as 'https://your-site.example/elf-tech'. Links in the mail start with it
    'mail' => [
        'from' => '', // the sender, such as 'elves@your-site.example'. It has to be on a domain that the host lets you send from
        'name' => 'Elf Tech', // the name people see
        'host' => '', // the mail server, such as 'smtp.your-host.example'. Empty means PHP's own mail(), which more often lands in spam
        'port' => 465, // 465, or 587 if the host blocks 465
        'password' => '', // the password of the mailbox in 'from'. Add 'user' => '...' if the mailbox has another name
    ],

    // 'setups_per_connection' => 10,   // optional: how many families one internet connection can set up in a day. Usually 10, or 5 when no code is needed
    // 'data' => '/a/folder/outside/the/website',   // optional: where families are kept. The usual place is the data folder here
];
