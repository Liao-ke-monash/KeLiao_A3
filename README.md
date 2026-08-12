# Healthy Ageing Support

A Vue 3 web application that provides health information and community support for older adults and carers.

Live website: https://keliao-a3.pages.dev

## Run Locally

```sh
npm install
npm run dev
```

To test email and DeepSeek locally, also run:

```sh
npm run server
```

## Admin Login

- Email: `admin@healthyageing.org`
- Password: `Admin123`

Regular users can create an account from the Register page.

## D Features

- Firebase registration and login
- SendCloud email with an attachment
- Two interactive tables with sorting, column search and 10 rows per page
- Cloudflare Pages deployment

## E Features

- Cloudflare Functions for email and DeepSeek requests
- Map search, current location and route planning
- Keyboard focus, form labels, live messages and reduced motion
- CSV export and print or save as PDF

## F Features

- Appointment booking with conflict checking
- Bulk email to selected users
- DeepSeek health information assistant
- Admin dashboard with an interactive chart

## APIs and Services

- [Firebase Authentication](https://firebase.google.com/docs/auth) - registers users and checks email and password login.
- [SendCloud Mail API V2](https://www.sendcloud.net/doc/en/email_v2/send_email/) - sends single emails, bulk emails and attachments.
- [DeepSeek API](https://api-docs.deepseek.com/) - provides answers for the health information assistant.(If this service isn't available, my api account might be overdue.)
- [Nominatim Search API](https://nominatim.org/release-docs/latest/api/Search/) - changes a place name or address into map coordinates.
- [OSRM Route API](https://project-osrm.org/docs/v5.24.0/api/) - creates driving routes and returns distance and travel time.
- [Browser Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API) - gets the user's current location after permission is given.
- [Leaflet](https://leafletjs.com/) and [OpenStreetMap](https://www.openstreetmap.org/) - display the interactive map and map tiles.
- [Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/) - runs email and DeepSeek requests on the server and keeps API keys out of the frontend.

## Local Environment

Create `.env.local` and add:

```env
VITE_EMAIL_API_URL=http://localhost:3001/send-email
VITE_HEALTH_API_URL=http://localhost:3001/deepseek-health
SENDCLOUD_API_USER=your_api_user
SENDCLOUD_API_KEY=your_api_key
SENDCLOUD_FROM=your_sender_address
DEEPSEEK_API_KEY=your_api_key
```

Do not upload `.env.local` or real API keys to GitHub.
