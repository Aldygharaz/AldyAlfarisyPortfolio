#!/bin/sh
# jalan.sh <skrip.py> [argumen]: Blender prioritas rendah, supaya PC tidak lag
B=/c/Users/RDZ/Tools/Blender/blender-5.2.6-windows-x64/blender.exe
S="$1"; shift; "$B" -b --factory-startup -t 8 --python-exit-code 1 -P "$(cygpath -m "$S")" -- "$@" 2>&1 & P=$!
sleep 1; powershell.exe -NoProfile -Command "Get-Process blender -ErrorAction SilentlyContinue | Where-Object { \$_.Path -like '*Tools\\Blender*' } | ForEach-Object { \$_.PriorityClass = 'BelowNormal' }" ; wait $P
