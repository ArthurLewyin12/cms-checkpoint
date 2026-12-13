# EduCMS - Content Management System

My CMS project for GOMYCODE. I followed the EduCMS idea from the course: a content management system for a school. Teachers and staff write articles, editors check and publish them, and students read and comment. The public side is "The Horizon Journal", the news site of a high school in Abidjan, and the admin side is called the Studio.

It's a full MERN app (MongoDB, Express, React, Node.js), deployed on Vercel with the Express API.

**Live app:** https://cms-checkpoint-pied.vercel.app

![Front page](docs/home.jpg)

## Features

Public site:

- front page with the featured articles, the latest ones, the sections and the most used tags
- one page per section (category) and per tag, with pagination
- search in the title, the excerpt, the content and the tags
- article page with the cover photo, reading time, number of views, tags and the author's bio
- comments for logged in users, they wait for an editor before showing
- SEO: each article sets the page title and the meta description

Studio (the admin panel):

- dashboard with the number of articles per status, total views, the most read articles and the recent activity
- articles list with filters by status and a search by title
- editor with a Write / Preview tab (markdown), excerpt, category, tags, cover image picker and SEO fields with a Google preview
- content workflow: draft, in review, published, archived
- categories management
- comment moderation: approve, mark as spam, delete
- users management: change a role, disable an account
- activity log of what happened in the Studio

![Studio dashboard](docs/studio.jpg)

## Roles

Like in the course, there are 4 roles. Each one can do what the role below can do, plus more:

- **Subscriber:** reads and comments. Every new account starts here.
- **Author:** writes articles and sends them "in review". An author only sees their own articles, can only delete drafts, and cannot change an article once it's published.
- **Editor:** sees every article, publishes and archives them, features them on the front page, moderates comments and manages categories. Their comments are published at once.
- **Admin:** everything, plus the users page. The emails listed in `ADMIN_EMAILS` become admin when they sign up.

The role is read from the database on every request (not from the token), so when an admin changes a role or disables an account, it applies at once.

![Article editor](docs/editor.jpg)

## Tech stack

- **Front-end:** React 19, React Router 7, Vite, Iconsax icons, plain CSS
- **Back-end:** Node.js, Express 5, Mongoose, JSON Web Tokens, bcryptjs
- **Database:** MongoDB Atlas
- **Hosting:** Vercel (static site + serverless function for the API)

## Project structure

```
api/
  index.js            Vercel serverless function, it runs the Express app
server/
  server.js           local server (npm start)
  src/
    app.js            Express app: routes, security headers, errors
    db.js             MongoDB connection, reused between requests
    middleware/auth.js  JWT, requireAuth, requireRole
    models/           User, Post, Category, Comment, Activity
    routes/           auth, public (site), studio (admin panel)
    utils/helpers.js  slugs, errors, activity log
    seed/             starting content of the journal
client/
  public/covers/      cover photos (Wikimedia Commons)
  src/
    markdown.js       small markdown renderer that escapes HTML
    context/          AuthContext
    components/       Header, Footer, PostCard, RequireRole, StatusBadge
    pages/            Home, Articles, PostPage, Login, Register
    pages/studio/     Dashboard, StudioPosts, PostEditor, StudioCategories, StudioComments, StudioUsers
vercel.json           build settings and rewrites
```

## Database

The course gives the schema in PostgreSQL. I kept the same tables but as MongoDB collections, because the deployment part of the course is MERN:

- **users:** name, unique email, password hash, role, bio, active, last login
- **categories:** name, unique slug, description
- **posts:** title, unique slug, excerpt, content, cover image, author, category, tags, status, published date, featured, allow comments, views, reading time, SEO (meta title and description)
- **comments:** post, user, content, status (pending, approved, spam)
- **activities:** user, action, description (the activity log)

Tags are stored as an array inside the post instead of a `post_tags` table. Indexes are on the slugs, on `status + publishedAt` for the public list, and on `post + status` for the comments.

## How Express runs on Vercel

Vercel doesn't keep a server running all the time, so the Express app is exported (`server/src/app.js`) and wrapped in a serverless function (`api/index.js`). `vercel.json` sends every `/api/...` request to this function, and every other URL to `index.html` so React Router works when you reload a page.

The MongoDB connection is kept in a variable so the next requests on the same instance reuse it. The first time the app connects to an empty database, it adds the starting content (5 sections, 10 articles, a few comments). The sample writers get a random password, so nobody can log in with them.

On my first deploy, several Vercel instances started at the same time and all of them filled the database, so I got the categories 5 times. Now the first instance inserts a lock document with a fixed `_id` before seeding. `_id` is always unique, so the other instances get a duplicate error and skip the seeding. I tested it with 6 processes starting together on an empty database: the content was added only once.

## API

Public:

- `GET /api/posts` with `q`, `category`, `tag`, `featured`, `page`, `limit`
- `GET /api/posts/:slug` (adds one view)
- `GET /api/posts/:slug/comments`
- `POST /api/posts/:slug/comments` (logged in)
- `GET /api/categories`, `GET /api/tags`

Accounts:

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/me`

Studio (author and above):

- `GET /api/studio/stats`
- `GET /api/studio/posts`, `GET /api/studio/posts/:id`, `POST /api/studio/posts`, `PUT /api/studio/posts/:id`, `DELETE /api/studio/posts/:id`
- `POST`, `PUT`, `DELETE /api/studio/categories` (editor)
- `GET /api/studio/comments`, `PATCH /api/studio/comments/:id`, `DELETE /api/studio/comments/:id` (editor)
- `GET /api/studio/users`, `PATCH /api/studio/users/:id` (admin)

## Security

- passwords hashed with bcrypt, never sent back by the API
- JWT that expires after 7 days, and disabled accounts are refused
- every Studio route checks the role on the server, not only in the React app
- authors can't touch other people's articles, and fields like `author` or `views` are ignored when sent by the client
- XSS: the markdown renderer escapes all HTML before adding the formatting, so a `<script>` in an article is shown as text. Comments are shown as plain text by React
- the search escapes regex characters, and wrong ids give a 400 instead of a crash
- MongoDB has no SQL, so no SQL injection, and Mongoose casts the values to the schema types
- basic security headers (`nosniff`, `X-Frame-Options`, referrer policy) and a 200 kb limit on the JSON body

## Choices I made

- **Markdown instead of a WYSIWYG editor:** it's simpler, it stores clean text, and the Preview tab shows the result. I wrote a small renderer for headings, lists, quotes, bold, italic and links, so I control the HTML.
- **Cover images:** Vercel functions can't keep uploaded files, so the editor has a small library of school photos and also accepts an image URL. Real uploads would need a storage service like S3 or Cloudinary.
- **No Redis:** the course says it's optional. With a small journal MongoDB with indexes is fast enough.

## Run it locally

You need Node.js 20 and a MongoDB database (local or Atlas).

```bash
npm run install:all
cp server/.env.example server/.env    # then fill the values
```

In two terminals:

```bash
npm run dev:server    # API on http://localhost:3000
npm run dev:client    # React on http://localhost:5173
```

Or as in production, one server for everything:

```bash
npm run build
npm start             # http://localhost:3000
```

Environment variables (`server/.env`):

- `MONGO_URI`: the MongoDB connection string
- `JWT_SECRET`: a long random string
- `ADMIN_EMAILS`: emails that become admin when they sign up, separated by commas
- `PORT`: optional, 3000 by default

To try the Studio, sign up with an email from `ADMIN_EMAILS`, then give other accounts the author or editor role from the Users page.

## Deploy on Vercel

1. Push the repo on GitHub and import it in Vercel. `vercel.json` already has the install command, the build command and the output folder.
2. Add the 3 environment variables `MONGO_URI`, `JWT_SECRET` and `ADMIN_EMAILS`.
3. In MongoDB Atlas, allow the access from anywhere (`0.0.0.0/0`), because Vercel functions don't have a fixed IP.
4. Deploy. The first request fills the database with the starting content.

## Tests

I tested the API with a script of 82 checks, on the local server and through the Vercel function: public list and filters, pagination, views, sign up and login, every role rule, the article workflow, slugs, comments and moderation, categories, the dashboard numbers, disabled accounts and the error codes. All 82 pass.

I also tested the app in the browser: front page, article page, writing and publishing an article from the Studio, the markdown preview with a `<script>` in it, the moderation and users pages, and the mobile layout.

## Photo credits

All photos come from Wikimedia Commons:

- [Graz University Library reading room](https://commons.wikimedia.org/wiki/File:Graz_University-Library_reading-room.jpg) by Dr. Marcus Gossler, CC BY-SA 3.0
- [University of Miskolc Library Reading Room](https://commons.wikimedia.org/wiki/File:University_of_Miskolc_Library_Reading_Room_2025_01.jpg) by Szalax, CC0
- [Africa student in classroom](https://commons.wikimedia.org/wiki/File:Africa_student_in_classroom.jpg) by Evance ivan, CC BY-SA 4.0
- [Students reading in a classroom](https://commons.wikimedia.org/wiki/File:Students_reading_in_a_classroom_02.jpg) by Kwameghana (Bright Kwame Ayisi), CC0
- [A student asking a question in a classroom](https://commons.wikimedia.org/wiki/File:A_student_asking_a_question_in_a_classroom_04.jpg) by Kwameghana (Bright Kwame Ayisi), CC0
- [Graduation caps](https://commons.wikimedia.org/wiki/File:Graduation-cap-g6c3c0e4d0_1920.jpg) by McElspeth, CC0
- [Computer Lab student](https://commons.wikimedia.org/wiki/File:Computer_Lab_student.jpg) by Pmk2k7, CC BY-SA 4.0
- [Computer lab IMUV](https://commons.wikimedia.org/wiki/File:COMPUTER_LAB_IMUV.jpg) by RitwickSingh, CC BY-SA 4.0
- [Lakeside University College, students in exams hall](https://commons.wikimedia.org/wiki/File:Lakeside_University_College,_students_in_exams_hall.jpg) by Asaalah1, CC BY 4.0
- [School bus in Alexandria](https://commons.wikimedia.org/wiki/File:Deutsche_Schule_der_Borromäerinnen_Alexandria_school_bus_in_Sizostris_Street.jpg) by Marsupium, CC BY 4.0
