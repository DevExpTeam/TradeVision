#!/bin/bash

APP=$1
TMP_DIR=".deploy"
ENV_FILE=".env.local"
BAK_ENV_FILE=".bak.env.local"
LOG_PREFIX="[optionswatch] "

echo "************* [Start deploy client app to $APP] ****************"

echo "$LOG_PREFIX Start creating the deploy tmp files"
mkdir -p $TMP_DIR
cp ../../yarn.lock ./$TMP_DIR
node ../../package-management --app=client

echo "$LOG_PREFIX Start logging into heroku"
heroku container:login

if [ -f $ENV_FILE ]; then
    echo "$LOG_PREFIX Start backing up the local env file"
    mv $ENV_FILE $BAK_ENV_FILE
fi

echo "$LOG_PREFIX Start creating tmp env file by heroku config vars"
touch $ENV_FILE
heroku config -a $APP -s >> $ENV_FILE

echo "$LOG_PREFIX Start clearing next build history"
rm -rf .next

echo "$LOG_PREFIX Start installing dependencies"
yarn install

echo "$LOG_PREFIX Start building project"
yarn run build

echo "$LOG_PREFIX Start removeing tmp env file"
rm $ENV_FILE

if [ -f $BAK_ENV_FILE ]; then
    echo "$LOG_PREFIX Start recovering the local env file"
    mv $BAK_ENV_FILE $ENV_FILE
fi

echo "$LOG_PREFIX Start pushing docker image to heroku container"
heroku container:push web --app $APP

echo "$LOG_PREFIX Start releasing heroku web"
heroku container:release web --app $APP

echo echo "************* [Deploy $APP success] ****************"