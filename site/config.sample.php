<?php
// Copy this file to config.php and fill in the invite code. config.php stays on the server and is never put on GitHub.
return [
    'invite' => '',            // the code that lets someone set up a family. Empty means nobody can
    'keep_days' => 180,        // a family that nobody has opened for this many days is deleted
    'max_families' => 200,
    // 'data' => '/a/folder/outside/the/website',   // optional: where families are kept. The usual place is the data folder here
];
