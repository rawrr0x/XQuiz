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

# Docker 

Build image 

```bash
$ docker build -t xquiz-backend .
```

Create container

```bash
$ docker run -p port:5000 xquiz-backend
```