@echo off
echo ========================================================
echo Starting PostgreSQL 16 Database Server...
echo ========================================================
"C:\Users\MehrbarzinRos\.local_pg\node_modules\@embedded-postgres\windows-x64\native\bin\pg_ctl.exe" -D "C:\Users\MehrbarzinRos\.local_pg\data" -l "C:\Users\MehrbarzinRos\.local_pg\pg.log" start
echo PostgreSQL is running on port 5432.
pause
