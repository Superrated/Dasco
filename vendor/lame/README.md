lamejs 1.2.1 (LAME MP3 encoder in JavaScript), unmodified `lame.min.js` from https://github.com/zhuker/lamejs commit 582bbba6a12f981b984d8fb9e1874499fed85675.
LGPL, see LICENSE here; LAME itself: https://lame.sourceforge.net. The app loads this file separately, in a worker, only when it makes an MP3
(src/js/58d-mp3.js), so it can be replaced by another build of LAME.
