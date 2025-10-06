#!/bin/bash

set -e

# Define color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Define source files/directories
SOURCE_FILES="src"

# Set PYTHONPATH to include only the root directory
export PYTHONPATH=$(pwd):$PYTHONPATH

# Verify PYTHONPATH
echo "PYTHONPATH is set to: $PYTHONPATH"

# Run Python to print sys.path
echo "Python sys.path:"
python -c "import sys; print('\n'.join(sys.path))"


echo "Running Black (auto-reformatting)..."
if black $SOURCE_FILES; then
    echo -e "${GREEN}Black reformatting completed${NC}"
else
    echo -e "${YELLOW}Black made changes${NC}"
fi

echo "Running Pylint..."
if pylint $SOURCE_FILES --ignored-modules=talib; then
    echo -e "${GREEN}Pylint passed${NC}"
else
    echo -e "${RED}Pylint failed${NC}"
    exit 1
fi

echo "Running Mypy..."
if mypy --namespace-packages --explicit-package-bases $SOURCE_FILES; then
    echo -e "${GREEN}Mypy passed${NC}"
else
    echo -e "${RED}Mypy failed${NC}"
    echo "Mypy error details:"
    mypy --namespace-packages --explicit-package-bases $SOURCE_FILES
    exit 1
fi

echo -e "${GREEN}All checks completed!${NC}"

echo -e "${GREEN}All checks passed!${NC}"
