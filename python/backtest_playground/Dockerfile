FROM jupyter/scipy-notebook:python-3.9.12

USER root
WORKDIR /tmp
RUN apt-get update && \
  apt-get install -yq --no-install-recommends cmake wget && \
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
RUN pip install --quiet --no-cache-dir 'TA-Lib==0.4.20'
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

ENV PORT=8000
ENV HOST=0.0.0.0
COPY app /app
COPY .env /app

CMD [ "sh", "-c", "streamlit run --server.port ${PORT} --server.address ${HOST} app.py" ]