Password folder

The purpose of the files in this folder is to handle the password lock.

Login.jsx is the component that handles the password system, it basically 
compares the entered password's SHA256 hash with the stored hashes to
check if the password is on the list.

Hash is best practice, but also since the application is basically completely 
client sided passwords would trivial stored in plain text


passwordHash.js contains a variable which is the list of HASHES of passwords.
you have to manually add hashes in.


generateHash.js is example code you can use to generate a SHA 256 HASH for 
a password (key). But you can use a different method. It doesn't add
to the passwordHash.js automatically. 





