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

## D4 and E1 Cloudflare Pages Setup

The project also includes `functions/send-email.js`. This is a Cloudflare Pages Function, so the email request can run on the cloud without keeping `server.js` running. Cloudflare Pages automatically maps this file to the `/send-email` route.

To deploy the application:

1. Create a Cloudflare Pages project and connect the A3 GitHub repository.
2. Use `npm run build` as the build command.
3. Use `dist` as the build output directory.
4. In the Pages project, add these encrypted variables under Settings, Variables and Secrets.

```text
SENDCLOUD_API_USER
SENDCLOUD_API_KEY
SENDCLOUD_FROM
```

Use the existing SendCloud test account values. Do not put the real API key in GitHub or in frontend code. When `VITE_EMAIL_API_URL` is not set in the cloud project, the deployed Vue page sends requests to `/send-email` automatically.
