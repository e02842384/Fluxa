const fs=require('fs'),p=require('path');
fs.mkdirSync('www/lib',{recursive:true});
['@ffmpeg/ffmpeg/dist/umd/ffmpeg.js','@ffmpeg/ffmpeg/dist/umd/814.ffmpeg.js','@ffmpeg/core/dist/umd/ffmpeg-core.js','@ffmpeg/core/dist/umd/ffmpeg-core.wasm','jspdf/dist/jspdf.umd.min.js','qrcode-generator/qrcode.js','jsqr/dist/jsQR.js','jszip/dist/jszip.min.js','pdf-lib/dist/pdf-lib.min.js','pdfjs-dist/legacy/build/pdf.min.js','pdfjs-dist/legacy/build/pdf.worker.min.js','jsbarcode/dist/JsBarcode.all.min.js','js-beautify/js/lib/beautifier.min.js'].forEach(f=>fs.copyFileSync('node_modules/'+f,'www/lib/'+p.basename(f)));
console.log('libs copied');
