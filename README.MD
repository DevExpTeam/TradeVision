# Table of contents
1. [Basic Setup](#basic-setup)
2. [How to work with Nx](#how-to-work-with-nx)
3. [Setup Database](#setup-database)
4. [Change database schema](#change-database-schema)
5. [Mobile development](#how-to-run-develop-environment-on-mobile)
6. [How to submit a PR](#steps-to-submit-a-pr)
7. [Add npm packages](#how-to-add--remove-npm-packages)
8. [Push code to sandbox/staging/prod](#push-code-to-sandbox--staging--production)


## Basic Setup

-   If you are not on a Mac, please reach out to repo owner for another setup
-   Install Redis:
    -   [with brew](https://redis.io/docs/install/install-redis/install-redis-on-mac-os/)
    -   [without brew (if brew is taking too long)](https://phoenixnap.com/kb/install-redis-on-mac#ftoc-heading-3)
-   Install [RedisInsight](https://redis.com/redis-enterprise/redis-insight/#insight-form) (Optional)
-   Install [Nx CLI](https://nx.dev/getting-started/installation#installing-nx-globally)
-   Create a new file `.env` at `/apps/client` and a new file `.env.local` at `/apps/server`: [link](https://www.notion.so/optionswatch/Development-Env-Variables-a28e864c608a43069cb23c5047c026d0)
-   Run `yarn` in root folder to install all dependencies. This can take some time.
-   Go to the **Setup Database** section and follow the instructions
-   At the root directory run `yarn dev:server`
-   In a separate terminal, navigate to the root directory and run `yarn dev:client`
-   If anything doesn't work, please make sure you have pulled the latest code and you can run `yarn build:server` and / or `yarn build:client` to see if there are compilation issues
-   If that doesn't solve the issue, please contact the owner of the repo


## How to work with Nx
This repository is a typical monorepo. To manage it effectively we use a tool called [Nx](https://nx.dev/getting-started/intro).
It helps us run tasks such as `build`, `lint`, `test` fast and easy for one or many part of the project. It also helps us when we want to run another app and reuse existing code.

### Installation
For comfortable work you will need to install Nx CLI globally. Follow these [instructions](https://nx.dev/getting-started/installation)

### How to use
In root `package.json` you can find many scripts that already use `nx`. For example `yarn dev:server` runs `nx serve server`. These scripts were created to help you in early setup.

You can find `all existing Nx commands` for entire project by running a command `nx graph`. This will open Nx graph application in your browser. Then follow by this link `/project-details/<app name>`. There you will be ble to find all Nx commands (executors).

## Setup Database

We use Postgres DB.

-   You can install PostgreSQL as a software [here](https://www.postgresql.org/download/)
-   Or you can install it by running `docker compose up -d`. This command will run a docker container and create database `optionstrading101`
-   Run `yarn db:setup` to create schemas and load initial seed data
-   (Optional) To connect to you local database via docker and run raw queries use `docker exec -it optionswatch_postgres psql -U postgres`
-   (Optional) To stop containers run `docker compose down`

## Change database schema

-   Add or remove fields that in entity file. For example: libs/common/src/lib/interfaces/entities/user.ts
-   Run `yarn migrate:generate [name of migration]`
-   Or you can run `yarn migrate:create [name of migration]` to create empty migration and write it by yourself
-   Apply the generated migration by running `yarn migrate:run`
-   Revert latest migration `yarn migrate:revert`

## Firebase Setup Instructions

### Client Side

1. **Environment Variables Setup**:
    - Create a new `.env.local` file at `/apps/client` and add the following environment variables:

    ```
    NEXT_PUBLIC_FIREBASE_API_KEY=
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
    NEXT_PUBLIC_FIREBASE_APP_ID=
    ```

### Backend Side

1. **Environment Variables Setup**:
    - Create a new `.env` file at `/apps/server` and add the following environment variables:

    ```
    SECRET_INTEGRATION_KEY="SomeSecret"
    FIREBASE_API_KEY=
    FIREBASE_AUTH_DOMAIN=
    FIREBASE_PROJECT_ID=
    FIREBASE_STORAGE_BUCKET=
    FIREBASE_MESSAGING_SENDER_ID=
    FIREBASE_APP_ID=
    FIREBASE_SERVICE_ACCOUNT=
    ```

### Firebase Setup

1. **Environment Variables Setup**:
    - Create a new `.env` file at `/apps/functions` and add the following environment variables:

    ```
    SERVER_URL=http://localhost:8080
    SECRET_INTEGRATION_KEY="SomeSecret"
    ```

2. **Installation and Setup**:
    - Navigate to `/apps/functions` and run the following commands:

    ```
    yarn install
    npm i firebase-tools -g
    firebase login
    firebase use local
    yarn emulators
    ```

### Running the Application

1. **Starting the Server**:
    - At the root directory, run:

    ```
    yarn dev:server
    ```

2. **Starting the Client**:
    - In a separate terminal, navigate to the root directory and run:

    ```
    yarn dev:client
    ```



## How to run develop environment on mobile
For some mobile features, you might need to visit localhost:3000 on a mobile phone, for example if you need to test some gestures native to mobile. For most mobile features, you can just use the browser emulator (usually triggered by selecting inspect after right clicking on the web page).

Here are the steps to set up localhost on mobile:

-   Download `ngrok` from [here](https://ngrok.com/download)
-   Create an `ngrok` account [here](https://dashboard.ngrok.com/signup), or login if you already have an account
-   In a new terminal, run `ngrok config add-authtoken [your auth token]`. You can find your token on the homepage after you log into `ngrok`. After you run the command, you should see a message about the configuration path (see below). Copy down the path

```
(base) ➜  main git:(mobile-slider-control) ✗ ngrok config add-authtoken XXXXXXXXX
Authtoken saved to configuration file: /Users/jefftang/Library/Application Support/ngrok/ngrok.yml
```

-   Open `ngrok.yml` using the path from the last step and add the following. Save the file

```
version: "2"
authtoken: XXXXXXXX

tunnels:
    frontend:
        proto: http
        addr: 3000
    backend:
        proto: http
        addr: 8080
```

-   Run `ngrok start frontend backend` in your terminal and you will see something like the following

```
Forwarding                    https://36f6-2a01-4b00-b904-4c00-e5c5-d29c-4969-79a3.ngrok-free.app -> http://localhost:3000
Forwarding                    https://8360-2a01-4b00-b904-4c00-e5c5-d29c-4969-79a3.ngrok-free.app -> http://localhost:8080
```

-   Go to `.env.local` env file under `/apps/client` and do the following:
    -   Copy the mapped address for `localhost:3000` (`https://36f6-2a01-4b00-b904-4c00-e5c5-d29c-4969-79a3.ngrok-free.app`) from the last step and set `NEXTAUTH_URL` as that value
    -   Copy the mapped address for `localhost:8080` (`https://8360-2a01-4b00-b904-4c00-e5c5-d29c-4969-79a3.ngrok-free.app1`) from the last step and set `NEXT_PUBLIC_SERVICE_BASE_URL` and `SERVICE_BASE_URL` as that value
-   Restart the frontend and backend dev environments (`yarn dev:client` and `yarn dev:server`) in 2 separate terminal tabs
-   Visit the mapped URL for the frontend (`https://36f6-2a01-4b00-b904-4c00-e5c5-d29c-4969-79a3.ngrok-free.app`)
-   **Note: Google and Microsoft SSO logins won't work here, please use email / password login**


## Steps to submit a PR

-   Pull latest changes on the main branch
-   Open a new branch from main
-   If there is a change in the backend DB schema, run `yarn migrate:run` to update the DB. If you are not sure, you can also just run it
-   After you are done with the code, run `yarn prettier:all` to format the code
-   And run `yarn build:apps` to make sure the code compiles properly
-   Commit the code. Try to do small and frequent commits and keep the local version updated with the cloud version every day or two of developement.
-   Before pushing to remote run `git pull origin main` to pull new remote changes and resolve conflicts if present
-   Push to the branch to remote using `git push` and open the PR

## How to add / remove npm package(s)

We use single package version policy, you can read more [here](https://nx.dev/concepts/decisions/dependency-management#single-version-policy).
-   Run `yarn add [package]` or `yarn remove [package]` in root folder


## Push code to sandbox / staging / production

-   Deployment can be launch by visiting this [link](https://github.com/optionswatch/main/actions/workflows/dispatch-deploy.yaml)
-   When you are developing and want to deploy to the cloud, use the `sandbox` environment, you can choose deploy to `client`, `server` or `all` (which is both client and server)
-   When you want to see how the code behaves in an environment that is closest to production, you can deploy to staging. **Do not deploy code to staging that change the database schema since staging uses the production database (for now). If you are not sure, please ask.**
-   Only deploy to production after you have checked everythiong in `staging`. There is a slight delay before changes show up on `production` (usually up to 20 mins after deployment). We use a feature called [preboot](https://devcenter.heroku.com/articles/preboot) that prevents downtime but it means it takes a bit longer for changes to show up

## How to import entities in modules

When you connect any service to a module, you don't need to import the entities that are used in the service, you only need to import `service module`.
Example:
```
imports: [
    SomeServiceModule
]
```
If your service has a `@InjectRepository(SomeEntity)` decorator for the repository in the constructor, you need to import the entities into the module like this:
```
imports: [
    TypeOrmModule.forFeature([
        SomeEntity
    ])
]
```
When you create a new module that will be imported, you need to export `TypeOrmModule` and `Service`
```
exports: [
    TypeOrmModule,
    SomeService
]
```
Module example:
```
@Module({
    imports: [
        TypeOrmModule.forFeature([
            SomeEntity,
        ]),
        AnotherServiceModule
    ],
    controllers: [],
    providers: [SomeService, AnotherService],
    exports: [TypeOrmModule, SomeService]
})
export class SomeServiceModule {}
```
