# Vistula Task Manager Extended

Task Manager built with HTML, CSS and JavaScript, using a Supabase (PostgreSQL) database and its REST API. Hosted on GitHub Pages. Tasks can be organised into categories, filtered, and summarised on a statistics page.

- **Student ID:** 73226
- **Live app:** https://vistula-team-project-73226.github.io/vistula-task-manager-extended/
- **Statistics page:** https://vistula-team-project-73226.github.io/vistula-task-manager-extended/statistics.html
- **Info file:** https://vistula-team-project-73226.github.io/vistula-task-manager-extended/info.json
- **Repository:** https://github.com/vistula-team-project-73226/vistula-task-manager-extended

## Database structure

**categories**

| Column | Type | Requirements |
|---|---|---|
| id | BIGINT | Primary key, automatically generated |
| name | TEXT | Required |

**tasks**

| Column | Type | Requirements |
|---|---|---|
| id | BIGINT | Primary key, automatically generated |
| title | TEXT | Required |
| description | TEXT | Optional |
| completed | BOOLEAN | Default false |
| category_id | BIGINT | Foreign key referencing categories.id |

The SQL used to create the tables is in `database.sql`.

## Relationship between tasks and categories

One-to-many. One category can contain many tasks, and each task belongs to one category. The link is the column `tasks.category_id`, a foreign key that references `categories.id`. Because of this foreign key, the REST API can return a task together with its category name using `select=*,categories(name)`.

## Example REST API requests

Base URL: `https://rmmynxtjcnzjdqcdzuzv.supabase.co/rest/v1`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories?select=*` | Retrieve all categories |
| POST | `/categories` with body `{"name":"Sport"}` | Create a category |
| GET | `/tasks?select=*,categories(name)` | Retrieve tasks with category names |
| GET | `/tasks?category_id=eq.1` | Retrieve tasks from category 1 |
| GET | `/tasks?completed=eq.false` | Retrieve incomplete tasks |
| PATCH | `/tasks?id=eq.1` with body `{"category_id":2}` | Update a task, including its category |

## Pull Requests

- Statistics page implemented by my partner in this repository (merged): https://github.com/vistula-team-project-73226/vistula-task-manager-extended/pull/1
- Statistics page implemented by me in my partner's repository (merged): https://github.com/vistula-team-project-73405/vistula-task-manager-extended/pull/1
