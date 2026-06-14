# Auth Foundation

This project is using a simple local auth foundation that is intentionally split into two layers:

1. `User` is the business identity layer.
   All app data should belong to `User.id`.

2. `Session` is the login layer.
   A session cookie points to a row in the `Session` table.

## Why this structure

- It works well for a first-party `email + password` flow.
- It keeps `journal`, `tasks`, `calendar`, and `projects` tied only to `userId`.
- It is easier to replace later with a more full-featured auth system.

## Flow

1. `signup`
   - validate form input
   - create user
   - hash password
   - create session
   - set cookie

2. `signin`
   - find user by email
   - verify password hash
   - create session
   - set cookie

3. `authenticated request`
   - read cookie
   - load session from database
   - read current user from `session.user`

4. `signout`
   - delete session row
   - clear cookie

## Files

- `password.ts`: password hashing and verification
- `session.ts`: cookie-backed session helpers
- `user.ts`: create and authenticate users
