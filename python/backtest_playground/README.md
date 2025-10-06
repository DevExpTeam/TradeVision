```
heroku stack:set container -a backtest-playground
heroku container:login
docker-compose up --build
DOCKER_DEFAULT_PLATFORM=linux/amd64 heroku container:push web -a backtest-playground
heroku container:release web -a backtest-playground
```
