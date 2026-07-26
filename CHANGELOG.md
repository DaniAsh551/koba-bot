## v3.1.0
- Updated discordjs
- Started conversion to mjs
- Stopped bot from crashing when some files not found

## v1.1.1 (5th Jan 2021):
- Added `version` command

## v1.1.0 (5th Jan 2021):
- The play command now understands which channel it's being called from, so for example in the apex channel, when you write `/play`, the bot knows the game in question is Apex Legends.
- New way to handle commands and events internally
- Support for chronological events
- Support for miscellaneous events
- Categorized message events
- New method `createHandler` to create handlers easily
