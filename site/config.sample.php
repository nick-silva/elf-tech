<?php
// Copy this file to config.php and fill it in. config.php stays on the server and is never put on GitHub.
return [
    'invite' => '',            // the code that lets someone set up a family. Empty means nobody can
    'keep_days' => 180,        // a family that nobody has opened for this many days is deleted
    'max_families' => 200,

    // To email the links after setup, fill in both of these. Without them everything else works, and nothing is emailed.
    'site' => '',              // this folder's own address, such as 'https://your-site.example/elf-tech'. Links in the mail start with it
    'mail' => [
        'from' => '',          // the sender, such as 'elves@your-site.example'. It has to be on a domain that the host lets you send from
        'name' => 'Elf Tech',  // the name people see
        'host' => '',          // the mail server, such as 'smtp.ionos.com'. Empty means PHP's own mail(), which more often lands in spam
        'port' => 465,         // 465, or 587 if the host blocks 465
        'password' => '',      // the password of the mailbox in 'from'. Add 'user' => '...' if the mailbox has another name
    ],

    // 'data' => '/a/folder/outside/the/website',   // optional: where families are kept. The usual place is the data folder here
];
