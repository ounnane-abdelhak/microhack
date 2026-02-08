# microhack
base_url that is used by front end needs to be prefixed with ip adress of the device that hosts the backend, or else the mobile application will not connect to the database.
Or use deployed backend + database directly.

To use the mobile application, run the following commands:
npm i
npm run build
npx cap sync
npx cap run androind // same for ios, android studio installation is mandatory
