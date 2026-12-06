#!/bin/sh
# v2 — 앱 코드 묶기: js/ 안의 여러 파일을 오래된 브라우저(Safari 11·크롬 58 이상)도 읽을 수 있는 한 파일로 만든다.
# 코드를 고친 뒤에는 이것을 다시 돌려 js/app.bundle.js 를 새로 만들어 함께 올린다. (Claude가 대신 해 줌)
npx esbuild@0.24 js/app.js --bundle --format=iife --target=es2017,safari11,chrome58,firefox57 --minify \
  --banner:js="/* 무대 화면 v2 — js/*.js 를 묶은 파일(직접 고치지 말 것, build.sh로 만듦) */" \
  --outfile=js/app.bundle.js
