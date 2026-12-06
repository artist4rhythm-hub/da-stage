#!/bin/sh
# v3 — 앱 코드 묶기 안내 (Claude가 대신 해 줌)
# js/ 안의 파일을 고친 뒤에는 두 묶음 파일을 새로 만들어 함께 올린다.
#   js/app.bundle.js  : 새 브라우저용 (esbuild, Safari 11·크롬 58 이상 문법)
#   js/app.legacy.js  : 오래된 브라우저용 (Babel로 옛 문법 ES5로 바꾸고 core-js로 빠진 기능을 채움)
# index.html 이 브라우저를 보고 둘 중 알맞은 것을 불러온다.
npx esbuild@0.24 js/app.js --bundle --format=iife --target=es2017,safari11,chrome58,firefox57 --minify --outfile=js/app.bundle.js
echo "app.legacy.js 는 Babel(@babel/preset-env) + core-js 가 필요해요. Claude에게 '무대 화면 다시 묶어 줘'라고 하면 됩니다."
