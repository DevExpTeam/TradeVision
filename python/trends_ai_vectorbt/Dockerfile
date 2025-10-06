FROM jupyter/scipy-notebook:python-3.9.12 AS base
USER root
WORKDIR /tmp
RUN apt-get update && \
 apt-get install -yq --no-install-recommends cmake && \
 apt-get clean && \
 rm -rf /var/lib/apt/lists/*
RUN wget https://netcologne.dl.sourceforge.net/project/ta-lib/ta-lib/0.4.0/ta-lib-0.4.0-src.tar.gz && \
  tar -xvzf ta-lib-0.4.0-src.tar.gz && \
  cd ta-lib/ && \
  ./configure --prefix=/usr --build=unknown-unknown-linux && \
  make && \
  make install
RUN rm -R ta-lib ta-lib-0.4.0-src.tar.gz

WORKDIR /app
RUN pip install --quiet --no-cache-dir 'pybind11'
RUN pip install --quiet --no-cache-dir --ignore-installed 'llvmlite'
RUN pip install --quiet --no-cache-dir \
    'numpy==1.23.5' \
    'pandas>=1.5.0' \
    'numba==0.56.4' \
    'scipy' \
    'scikit-learn' \
    'schedule' \
    'requests' \
    'tqdm' \
    'python-dateutil' \
    'dateparser' \
    'imageio' \
    'mypy_extensions' \
    'humanize' \
    'attrs>=21.1.0' \
    'websocket-client' \
    'yfinance>=0.2.20' \
    'python-binance>=1.0.16' \
    'alpaca-py' \
    'ccxt>=1.89.14' \
    'tables' \
    'pyarrow' \
    'polygon-api-client>=1.0.0' \
    'beautifulsoup4' \
    'TA-Lib==0.4.21' \
    'ta' \
    'pandas_ta' \
    'technical' \
    'numexpr==2.8.4' \
    'bottleneck==1.3.6' \
    'hyperopt' \
    'optuna' \
    'pathos' \
    'mpire' \
    'dask' \
    'ray>=1.4.1' \
    'plotly-resampler' \
    'quantstats>=0.0.37' \
    'PyPortfolioOpt>=1.5.1' \
    'Riskfolio-Lib>=3.3.0' \
    'python-telegram-bot>=13.4' \
    'dill' \
    'lz4' \
    'blosc2' \
    'tabulate' \
    'firebase-admin==6.5.0' \
    'google-cloud-storage==2.18.0' \
    'psycopg2-binary==2.9.9' \
    'apscheduler==3.10.4' \
    'pytz==2024.1' \
    'python-dotenv==1.0.1'

RUN pip install --quiet --no-cache-dir --no-deps 'universal-portfolios'
RUN pip install --quiet --no-cache-dir -U "vectorbtpro[base] @ git+https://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@github.com/polakowo/vectorbt.pro.git"
COPY ./src src

# VERSION A0
FROM base AS a0
CMD ["python", "-m", "src.version.a0.cron", "--test_run"]
