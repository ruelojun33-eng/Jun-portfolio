# Portfolio feedback database setup

This portfolio uses PHP + MySQL (PDO) for public comments, replies, and 1–5 star ratings.

## 1. Create a MySQL database
Create a database in your hosting control panel (or use phpMyAdmin in XAMPP).
Use the exact database name, username, password, and hostname shown by your host.

## 2. Import the tables
Open phpMyAdmin, select the database you created, choose **Import**, and upload
`portfolio_feedback.sql`. The SQL intentionally has no `CREATE DATABASE` or `USE`
statement because shared hosting providers assign database names.

## 3. Configure PHP
Edit `api/config.php` and enter the database details supplied by your host:
- `host`: MySQL hostname (not necessarily `localhost`)
- `port`: usually `3306`
- `database`: exact database name
- `username`: exact database username
- `password`: database password

For local XAMPP, the defaults are `127.0.0.1`, `3306`, `jun_portfolio`, `root`, and an empty password.
For online hosting, replace all defaults with your hosting panel's values. Do not publish real credentials
in a public Git repository.

## 4. Upload the project
Upload the contents of the `Portfolio` folder to your hosting website's document root
(for example, `htdocs` or `public_html`). Keep the `api` folder beside `index.html`.

## 5. Test
Open the website and:
1. Submit a 1–5 star rating.
2. Post a comment.
3. Reply to that comment.
4. Reload the page and confirm the feedback remains visible.

## Important
- The host must support PHP 8+ and MySQL/MariaDB with PDO MySQL enabled.
- Ratings are limited to one per browser session (the visitor can update their rating).
- Comments and replies are public. This version does not provide visitor login or comment ownership,
  so it does not claim to support secure per-user editing/deletion.
- Use HTTPS on the live site.
- If the API reports a database error, check the PHP error log and verify that both tables were imported.
