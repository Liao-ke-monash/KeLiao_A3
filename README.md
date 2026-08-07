# A2-KeLiao

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

## SendCloud Email Test

Create a local `.env.local` file in the project root. Keep the real API key in this file only.

```env
VITE_EMAIL_API_URL=http://localhost:3001/send-email
SENDCLOUD_API_USER=your_test_api_user
SENDCLOUD_API_KEY=your_test_api_key
SENDCLOUD_FROM=your_test_sender_address
```

Start the email server in one terminal:

```sh
npm run server
```

Start the Vue application in another terminal:

```sh
npm run dev
```

The Vue form sends the message and attachment to the local server. The local server sends them to SendCloud, so the SendCloud API key is not exposed in the browser.
