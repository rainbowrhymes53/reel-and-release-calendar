# reelcast

I wanted build a beautiful application with given api contacts. 
sample call
fetch("https://ott-api.therama.dev/api/v1/movies/now-showing?city=Bengaluru", {

  "headers": {

    "accept": "*/*",

    "accept-language": "en-US,en;q=0.9",

    "priority": "u=1, i"

  },

  "referrer": "https://ott.therama.dev/",

  "body": null,

  "method": "GET",

  "mode": "cors",

  "credentials": "omit"

});

I wanted to build an app that shows city wise movies running in theaters currenly.
Can also able to check on calender which movie being releasing released on what date in the calendr view like Teams application Day/Week/Month veiew.

the same for the OTT Release aswell which movie being avaible on ott on which platfrom from release date/proposed release date. These apis are pensing currently but dev with sample data and mention the same underdev

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c89fa39d-14be-4cc7-9d64-0093059cdc64).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
