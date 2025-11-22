Install npm
On debian:
sudo apt update && sudo apt instal chromium

Install dependencies
npm install

Create .env file
insert moodle session cookie into .env
MOODLE_SESSION=mycookie

Run tests
npm run test:k6
npm run test:selenium
npm run test:selenium:courses