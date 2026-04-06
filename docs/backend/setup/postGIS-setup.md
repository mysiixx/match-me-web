# PostGIS Setup

This project uses PostgreSQL + PostGIS for proximity-based user location storage and distance queries.

The setup below covers:

* installing PostGIS
* enabling the extension in the development database
* enabling the extension in the test database
* checking that the extension works
* doing the same setup in pgAdmin 4

## 1. Prerequisites

Before enabling PostGIS, make sure you already have:

* PostgreSQL installed and running
* a development database, for example `matchme`
* a test database, for example `matchme_test`

If the test database does not exist yet, create it first.

## 2. Install PostGIS From Terminal

On Ubuntu/Debian, install PostGIS with:

```bash
sudo apt update
sudo apt install postgis
```

Depending on your PostgreSQL installation, you may also need a version-specific package.

Examples:

```bash
sudo apt install postgresql-17-postgis-3
sudo apt install postgresql-16-postgis-3
```

If you are not sure which PostgreSQL version you are using, check with:

```bash
psql --version
```

## 3. Create The Databases If Needed

Open PostgreSQL as the `postgres` user:

```bash
sudo -u postgres psql
```

Create the databases:

```sql
CREATE DATABASE matchme;
CREATE DATABASE matchme_test;
```

Exit `psql` with:

```sql
\q
```

## 4. Enable PostGIS In The Development Database

Connect to the development database:

```bash
sudo -u postgres psql -d matchme
```

Enable the extension:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

Optionally verify it:

```sql
\dx
```

You should see `postgis` in the extension list.

Exit:

```sql
\q
```

## 5. Enable PostGIS In The Test Database

Connect to the test database:

```bash
sudo -u postgres psql -d matchme_test
```

Enable the extension:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

Exit:

```sql
\q
```

## 6. Quick SQL Check

To confirm PostGIS works, run:

```bash
sudo -u postgres psql -d matchme
```

Then:

```sql
SELECT PostGIS_Version();
```

If PostGIS is configured correctly, PostgreSQL returns the installed PostGIS version.

You can also test a simple point:

```sql
SELECT ST_AsText(ST_SetSRID(ST_MakePoint(24.7536, 59.4370), 4326));
```

Expected shape:

```text
POINT(24.7536 59.437)
```

## 7. pgAdmin 4 Setup

If you prefer using pgAdmin 4, the same setup can be done from the UI.

### 7.1 Connect To The Server

In pgAdmin 4:

1. Open `Servers`
2. Open your PostgreSQL server
3. Open `Databases`

### 7.2 Create The Databases

If `matchme` or `matchme_test` do not exist:

1. Right-click `Databases`
2. Choose `Create` -> `Database...`
3. Enter database name:
   * `matchme`
   * `matchme_test`
4. Save

### 7.3 Enable PostGIS In A Database

For each database (`matchme` and `matchme_test`):

Option A: use the pgAdmin UI

1. Open:
   * `Databases`
   * your database
   * `Extensions`
2. Right-click `Extensions`
3. Choose `Create` -> `Extension...`
4. In the extension dialog, choose `postgis`
5. Save

After that, refresh the database tree and confirm that `postgis` appears under `Extensions`.

Option B: use Query Tool

1. Select the database in pgAdmin
2. Open `Tools` -> `Query Tool`
3. Run:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

4. Refresh the database tree
5. Open:
   * `Databases`
   * your database
   * `Extensions`

You should now see `postgis` listed there.

## 8. Common Problems

### Error: extension "postgis" is not available

This usually means PostGIS is not installed on the system PostgreSQL instance.

Check:

* that the PostGIS package is installed
* that you installed the package matching your PostgreSQL version

### Error: permission denied to create extension

The database user does not have enough privileges.

Use a user with sufficient rights, for example `postgres`, or ask a database admin to enable the extension.

### Tests fail because `matchme_test` does not exist

Create the database first:

```bash
sudo -u postgres psql -c "CREATE DATABASE matchme_test;"
```

Then enable PostGIS in it:

```bash
sudo -u postgres psql -d matchme_test -c "CREATE EXTENSION IF NOT EXISTS postgis;"
```

### Error about unknown type `geography`

This means the database exists, but the PostGIS extension is not enabled in that specific database.

Enable it with:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

## Summary

Minimum setup steps:

1. Install PostgreSQL and PostGIS
2. Create `matchme` and `matchme_test`
3. Run `CREATE EXTENSION IF NOT EXISTS postgis;` in both databases
4. Verify with `SELECT PostGIS_Version();`
