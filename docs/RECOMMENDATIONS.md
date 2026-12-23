# Looking after it

1. **Test on your own phone first.** Go through plan, shoot and review once in Safari or Chrome on the device you take on location. This is the largest untested area.
2. **Run both test commands before publishing.** Add a test with each bug you fix.
3. **Never change saved list positions.** Add new exercises, recipes and styles at the end.
4. **Keep the version 42 reader** in `schema.js` and `transfer.js` for as long as someone may hold an old backup.
5. **Raise the version in `package.json` for each release** and build. The offline worker notices any changed file and offers people a reload.
6. **Add camera details only from the maker's page,** in `src/data/profiles.js`, with the link.
7. **Consider sync only if people ask.** It would need accounts and a server, which changes the promise the app makes. Sending a plan file may be enough.
8. **Watch people use the two orders** before adding to them, such as clock times or travel. The first question is whether they notice which order they are in.
9. **Next improvements worth testing with people:** a reminder when the last backup is old.
