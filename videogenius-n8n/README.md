# VideoGenius (youtubevideogenerator) + n8n — working setup

Apply to a fresh clone of github.com/mohamedelaassal/youtubevideogenerator:
    git apply videogenius-n8n-fixes.patch

## What the patch fixes
- Create Video now really starts the n8n workflow (the call was commented out).
- Create page was blank: added the missing Inertia middleware (auth/flash props) and fixed the form binding.
- Quota columns were missing (everyone had "0 videos left"): new migration, 10/month default.
- VideoGeneration model had no fillable fields (every Create crashed).
- n8n workflow rewritten: the original had broken expressions (no "=" prefix), Docker-only hostnames and
  invalid Execute Command parameters. New flow: Webhook -> status -> Gemini script -> status ->
  Wikimedia Commons images -> Kokoro voiceover -> FFmpeg assembly.
- Gemini: retired "gemini-pro" replaced by gemini-2.5-flash (OpenAI-compatible endpoint, Bearer key).
- Images: Wikimedia Commons (free, no key, licences + authors recorded; a credits card closes every video).
- Voice: Kokoro (free, offline) instead of gTTS. Female = af_heart, male = am_michael.
- Video: 1920x1080, Ken Burns move per scene, burned-in subtitles timed per sentence, -14 LUFS.
- Security: /api/videos/* now require "Authorization: Bearer PIPELINE_TOKEN" (they were open to anyone);
  public/info.php (phpinfo) removed.
- Show/Index pages: the finished MP4 plays and appears in the list.

## Run (no Docker)
    composer install && npm install && npm run build
    cp .env.docker.example .env   # set DB_CONNECTION=sqlite, QUEUE/CACHE=database
    add to .env: PIPELINE_TOKEN=<random>, GEMINI_API_KEY=<your key>, N8N_WEBHOOK_URL=http://127.0.0.1:5678
    php artisan key:generate && php artisan migrate && php artisan storage:link
    php artisan serve --port=8000
    ./start-n8n.sh            # n8n 1.123 (npm i n8n with overrides {"xlsx":"0.18.5"})
    pip install kokoro-onnx soundfile pillow; ffmpeg must be on PATH
    Kokoro model files in ~/.entire-history-studio/kokoro (or set KOKORO_DIR)

Re-render an existing script without calling Gemini: POST the webhook with "reuse_script": true.

## Not done
- YouTube upload: the original code never sends the video bytes (it opens a resumable session and stops).
  Needs a proper resumable upload + a Google Cloud OAuth app (client id/secret) of your own.
