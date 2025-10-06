#!/bin/sh
export USER=$(whoami)
supervisord -c src/supervisord.conf -n
