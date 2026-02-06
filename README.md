<p align="center">XQuiz</p>

## Description

Application for creating and taking quizzes

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Environment variable

At the root of the application is a environment variable (.env) that stores unique data. You can write all data related to the server configuration (port, database password, etc.) there. The variable should not be included in git ( must be in .gitignore ). To initialize the data in this variable, there is a .env.sample file that shows an example of how to initialize the fields in .env.

## Docker 

Build image 

```bash
$ docker build -t xquiz-backend .
```

Create container

```bash
$ docker run -p port:5000 xquiz-backend
```
## DB migrations

In package.json we have ready-made commands for migrations.

Generate migration:
```bash
# npx typeorm-ts-node-commonjs migration:generate <path/to/migration> -d <path/to/data-source.ts>
$ npm run migration:generate
```
Run migration:
```bash
# npx typeorm-ts-node-commonjs migration:run -d <path/to/data-source.ts>
$ npm run migration:run
```

Also you can add custom commands or use commands from [TypeOrm docs](https://typeorm.io/docs/migrations/setup)