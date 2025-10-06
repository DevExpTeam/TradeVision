## Setup

### Install the version of python needed for the project
```bash
brew install pyenv
pyenv install 3.11.7
```

### Use poetry to manage dependencies in virtualenv
```bash
poetry config virtualenvs.in-project true
poetry install --no-root
poetry env info
source .venv/bin/activate
```

### Add a dependency
```bash
poetry add <package-name>
poetry add --dev <package-name>
```

### Start FastAPI server
```bash
uvicorn src.main:app --host 127.0.0.1 --port 8000 --reload --log-config=log_conf.yaml
```

### Test running async worker threads
```bash
# Remember to change the user name to your local user. You can run `who` or `whoami` to get the user name
USER=$(whoami) supervisord -c src/supervisord.local.conf -n
rq worker --config src.settings
```

### Build Docker and run shell in container
```bash
docker build --tag unusual_trade_worker --file deploy/worker/Dockerfile.worker .
docker run -it unusual_trade_worker bash

docker build --tag unusual_trade_web --file deploy/web/Dockerfile.web .
docker run -it unusual_trade_web bash
docker run -t unusual_trade_web
```

### Deployment
We are using the `container:push` method which will build the docker image and push it to heroku.
The `container:release` command will release the image to the heroku app.
There are 2 methods of pushing docker container to Heroku: [details here](https://stackoverflow.com/questions/74148539/no-images-to-push-error-when-containerpush-web-in-docker-laravel-heroku)
See more details about the `container:push` and `container:release` commands [here](https://devcenter.heroku.com/articles/container-registry-and-runtime#pushing-multiple-images)
```bash
# Deoloy to heroku
heroku login
heroku container:login

# STAGING
DOCKER_DEFAULT_PLATFORM=linux/amd64 heroku container:push web -a optionswatch-data-api-staging
heroku container:release web -a optionswatch-data-api-staging

# PRODUCTION
DOCKER_DEFAULT_PLATFORM=linux/amd64 heroku container:push web --context-path . --recursive -a optionswatch-data-api
DOCKER_DEFAULT_PLATFORM=linux/amd64 heroku container:push worker --context-path . --recursive -a optionswatch-data-api
DOCKER_DEFAULT_PLATFORM=linux/amd64 heroku container:push web worker --context-path . --recursive -a optionswatch-data-api

heroku container:release web -a optionswatch-data-api
heroku container:release worker -a optionswatch-data-api
heroku container:release web worker -a optionswatch-data-api
```
