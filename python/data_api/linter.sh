DIRS="src tests"

printf "\n\n**************** Running black ****************\n"
black --target-version py38 $DIRS

printf "\n\n**************** Running flake8 **************** \n"
flake8 $DIRS

printf "\n\n**************** Running mypy **************** \n"
mypy --implicit-reexport $DIRS
