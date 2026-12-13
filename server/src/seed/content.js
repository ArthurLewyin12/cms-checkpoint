// Starting content of the school journal. Photos come from Wikimedia Commons, see the README.
const categories = [
  { name: 'Announcements', slug: 'announcements', description: 'Official news from the school administration.' },
  { name: 'Academics', slug: 'academics', description: 'Exams, courses and everything about learning.' },
  { name: 'Campus life', slug: 'campus-life', description: 'Life at school outside the classroom.' },
  { name: 'Clubs & events', slug: 'clubs-events', description: 'What the clubs are doing and what is coming.' },
  { name: 'Study tips', slug: 'study-tips', description: 'Practical advice to study better.' },
];

const users = [
  { key: 'team', name: 'EduCMS Team', email: 'team@educms.example', role: 'editor', bio: 'The communication team of the school.' },
  { key: 'mariam', name: 'Mariam Koné', email: 'mariam@educms.example', role: 'author', bio: 'Math teacher and coding club coach.' },
  { key: 'yao', name: 'Yao Kouassi', email: 'yao@educms.example', role: 'subscriber' },
  { key: 'awa', name: 'Awa Traoré', email: 'awa@educms.example', role: 'subscriber' },
];

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const posts = [
  {
    title: 'Welcome to the 2026-2027 school year',
    category: 'announcements',
    author: 'team',
    coverImage: '/covers/new-school-year.jpg',
    tags: ['back to school', 'administration'],
    featured: true,
    publishedAt: daysAgo(40),
    excerpt: 'Classes start again on Monday. Here is what changes this year and what you need to know for the first week.',
    content: `Welcome back to everyone, and a special welcome to the **320 new students** joining us this year.

## What changes this year

- classes now start at **7:30** instead of 7:45, to finish earlier on Friday
- every student gets an account on the school journal to follow the news and comment
- the library is open on Saturday mornings (see the article about the opening hours)

## The first week

1. Monday: welcome meeting in the main hall at 8:00
2. Tuesday and Wednesday: placement tests in math and French for the new students
3. Friday: the clubs fair in the courtyard, from 14:00

If you have a question, the administration office is open every day from 8:00 to 16:00.

Have a great year!`,
  },
  {
    title: 'January exam schedule',
    category: 'academics',
    author: 'team',
    coverImage: '/covers/exams.jpg',
    tags: ['exams', 'schedule'],
    featured: true,
    publishedAt: daysAgo(3),
    excerpt: 'The first semester exams take place from January 12 to January 23. Check your room and your times.',
    content: `The first semester exams will take place **from January 12 to January 23, 2027**.

## Important rules

- be in front of the room **15 minutes** before the start
- bring your student card, no card means no exam
- phones stay in your bag, switched off
- calculators are allowed only when the subject says so

## The schedule

The full schedule per class is posted in the main hall and in the student portal. Each exam lasts **2 hours**, except French and math (3 hours).

## Results

Results will be published on **February 6**. You can ask to see your paper during the week after.

Good luck to everyone, and don't forget to sleep the night before.`,
  },
  {
    title: 'Library opening hours for the semester',
    category: 'campus-life',
    author: 'team',
    coverImage: '/covers/library.jpg',
    tags: ['library', 'schedule'],
    publishedAt: daysAgo(30),
    excerpt: 'The library is now open on Saturday mornings, and the reading room stays open until 19:00 during the exam weeks.',
    content: `Good news: the library has longer opening hours this semester.

## Opening hours

- **Monday to Friday:** 7:30 to 18:00
- **Saturday:** 8:00 to 12:00
- **Exam weeks:** the reading room stays open until 19:00

## Borrowing books

You can borrow **3 books for 2 weeks**. You can extend once if nobody else asked for the book. Late books block your account until they come back.

Silence is asked in the reading room. Group work is possible in the two small rooms on the first floor, booking at the front desk.`,
  },
  {
    title: 'Our new reading corner is open',
    category: 'campus-life',
    author: 'mariam',
    coverImage: '/covers/reading-corner.jpg',
    tags: ['library', 'reading'],
    publishedAt: daysAgo(18),
    excerpt: 'Comfortable seats, comics, magazines and African novels: the new reading corner is a place to read for fun.',
    content: `The library has a new space: **the reading corner**, next to the windows on the ground floor.

Here, no textbooks. The shelves have comics, magazines and a lot of novels by African writers, from Ahmadou Kourouma to Chimamanda Ngozi Adichie.

The seats are comfortable and you can talk quietly. The idea is simple: make reading something you do for fun, not only for school.

Students can also suggest books. Write the title on the notebook at the entrance, and every month we buy the most requested ones.`,
  },
  {
    title: 'Coding club: our first hackathon',
    category: 'clubs-events',
    author: 'mariam',
    coverImage: '/covers/coding-club.jpg',
    tags: ['coding club', 'hackathon', 'technology'],
    featured: true,
    publishedAt: daysAgo(10),
    excerpt: '12 teams, 24 hours and a lot of coffee: the coding club organised its first hackathon on the theme "apps for our school".',
    content: `Last weekend, the coding club organised its **first hackathon**. 12 teams of 3 students had 24 hours to build an app on the theme *"apps for our school"*.

## The winners

1. **CantineGo**: order your lunch in advance and skip the line
2. **Bus Tracker**: see where the school bus is in real time
3. **StudyBuddy**: find a classmate to revise with

The jury was impressed by the level. Most teams used JavaScript and React, which they learned in the club this year.

## Join the club

The coding club meets every **Wednesday at 15:00** in the computer lab. Beginners are welcome, you don't need to know anything to start.`,
  },
  {
    title: 'How to write a good lab report',
    category: 'study-tips',
    author: 'mariam',
    coverImage: '/covers/computer-lab.jpg',
    tags: ['science', 'method'],
    publishedAt: daysAgo(22),
    excerpt: 'A lab report is not a story of what you did. It follows a clear structure, and teachers grade that structure.',
    content: `A lab report always follows the same structure. If you respect it, you already have half of the points.

## The 5 parts

1. **Objective**: one or two sentences, what do you want to find out?
2. **Hypothesis**: what do you expect, and why?
3. **Method**: the material and the steps, precise enough for someone else to do it again
4. **Results**: tables and graphs, with units and titles, no interpretation yet
5. **Conclusion**: was the hypothesis right? What could explain the errors?

## Common mistakes

- mixing results and interpretation
- graphs without units on the axes
- a conclusion that says "the experiment worked" without numbers

> Tip: write the method while you do the experiment, not the evening after.`,
  },
  {
    title: 'Five habits to study better',
    category: 'study-tips',
    author: 'team',
    coverImage: '/covers/study-tips.jpg',
    tags: ['method', 'exams'],
    publishedAt: daysAgo(6),
    excerpt: 'Reading your notes again and again is not the best way to learn. Here are five habits that really work.',
    content: `Reading your notes ten times feels like studying, but it is one of the least effective methods. These five habits work better.

1. **Test yourself.** Close the book and write what you remember. It's harder, that's why it works.
2. **Space your sessions.** 30 minutes a day for a week is better than 4 hours the day before.
3. **Explain to someone.** If you can explain it to a friend, you understood it.
4. **Mix the subjects.** Alternate math exercises of different types instead of 20 of the same.
5. **Sleep.** Your brain saves what you learned during the night.

Start with one habit this week, not the five at the same time.`,
  },
  {
    title: 'New school bus routes from January',
    category: 'announcements',
    author: 'team',
    coverImage: '/covers/school-bus.jpg',
    tags: ['transport', 'administration'],
    publishedAt: daysAgo(1),
    excerpt: 'Two new bus routes start in January to serve Yopougon and Bingerville. Registration is open at the office.',
    content: `From **January 5**, two new bus routes will start:

- **Line 4:** Yopougon - school, departure at 6:30
- **Line 5:** Bingerville - school, departure at 6:40

The return buses leave the school at 16:15 and 18:00.

## Registration

Registration is open at the administration office until **December 20**. Bring a photo and the form signed by your parents. The price is the same as the other lines.`,
  },
  {
    title: 'The reading challenge is back',
    category: 'clubs-events',
    author: 'mariam',
    coverImage: '/covers/reading-challenge.jpg',
    tags: ['reading', 'competition'],
    status: 'review',
    excerpt: 'Read as many books as you can between January and March. The best readers of each class win a prize.',
    content: `The reading challenge is back for its third year!

From **January 15 to March 31**, read as many books as you can. For each book, write a short summary in your reading notebook and get it signed by the librarian.

The three best readers of each class win books and a certificate, given during the end of year ceremony.`,
  },
  {
    title: 'Graduation ceremony 2027: save the date',
    category: 'announcements',
    author: 'team',
    coverImage: '/covers/graduation.jpg',
    tags: ['ceremony', 'graduation'],
    status: 'draft',
    excerpt: 'The graduation ceremony will take place in July. More details soon.',
    content: `The graduation ceremony for the class of 2027 will take place in **July 2027**. The exact date and the place will be announced after the exams.

Parents will receive an invitation by email.`,
  },
];

const comments = [
  { post: 'Coding club: our first hackathon', user: 'yao', status: 'approved', content: 'Congrats to the CantineGo team, I want to use this app tomorrow!' },
  { post: 'Coding club: our first hackathon', user: 'awa', status: 'approved', content: 'Is there a hackathon for beginners next time?' },
  { post: 'January exam schedule', user: 'awa', status: 'approved', content: 'Thank you, is the schedule the same for the evening classes?' },
  { post: 'Five habits to study better', user: 'yao', status: 'pending', content: 'Number 1 really works, I tried it for my history test.' },
];

module.exports = { categories, users, posts, comments };
