#!/bin/bash

APP=$1
LOG_PREFIX="[optionswatch-scheduler] "

echo "************* [Start deploy server app to $APP] ****************"

echo "$LOG_PREFIX Start creating the deploy tmp files"
mkdir -p .deploy
cp ../../yarn.lock ./.deploy/
node ../../package-management --app=server

echo "$LOG_PREFIX Start logging into heroku"
heroku container:login

echo "$LOG_PREFIX Start installing dependencies"
yarn install

echo "$LOG_PREFIX Start building project"
yarn build

echo "$LOG_PREFIX Start pushing docker image to heroku container"
heroku container:push web --app $APP

echo "$LOG_PREFIX Start releasing heroku web"
heroku container:release web --app $APP

echo echo "************* [Deploy $APP success] ****************"
