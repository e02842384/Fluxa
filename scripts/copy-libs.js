const fs=require('fs'),p=require('path');
fs.mkdirSync('www/lib/tess/lang',{recursive:true});
const L=[['@ffmpeg/ffmpeg/dist/umd/ffmpeg.js'],['@ffmpeg/ffmpeg/dist/umd/814.ffmpeg.js'],['@ffmpeg/core/dist/umd/ffmpeg-core.js'],['@ffmpeg/core/dist/umd/ffmpeg-core.wasm'],['jspdf/dist/jspdf.umd.min.js'],['qrcode-generator/qrcode.js'],['jsqr/dist/jsQR.js'],
['jszip/dist/jszip.min.js'],['pdf-lib/dist/pdf-lib.min.js'],['pdfjs-dist/legacy/build/pdf.min.js'],['pdfjs-dist/legacy/build/pdf.worker.min.js'],['tesseract.js/dist/tesseract.min.js'],['jsbarcode/dist/JsBarcode.all.min.js'],['adhan/lib/bundles/adhan.umd.min.js'],['mammoth/mammoth.browser.min.js'],
['tesseract.js/dist/worker.min.js','tess/worker.min.js'],['tesseract.js-core/tesseract-core-lstm.wasm.js','tess/tesseract-core-lstm.wasm.js'],['tesseract.js-core/tesseract-core-simd-lstm.wasm.js','tess/tesseract-core-simd-lstm.wasm.js'],
['@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz','tess/lang/eng.traineddata.gz'],['@tesseract.js-data/ara/4.0.0_best_int/ara.traineddata.gz','tess/lang/ara.traineddata.gz']];
L.forEach(([f,t])=>fs.copyFileSync('node_modules/'+f,'www/lib/'+(t||p.basename(f))));
console.log('libs copied');
