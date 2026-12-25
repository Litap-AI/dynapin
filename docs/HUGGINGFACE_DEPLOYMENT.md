# DynaPIN deployment: Hugging Face Static Space + Render API

The application is split into two services:

- **Hugging Face Static Space:** serves the built React/Vite frontend.
- **Render Web Service:** runs the Python FastAPI experiment API.

The Static Space cannot execute the Python simulator. The frontend therefore calls the Render API using the build-time variable `DYNAPIN_API_BASE_URL`.

## 1. Deploy the API on Render

1. Push this repository to GitHub (already done).
2. Open https://render.com/ and sign in.
3. Choose **New → Blueprint** and connect `Litap-AI/dynapin`.
4. Render reads the root `render.yaml` and creates the `dynapin-api` web service.
5. Wait for deployment, then copy the service URL, for example `https://dynapin-api.onrender.com`.
6. Verify `https://YOUR-RENDER-URL/api/health` returns JSON with `"status":"ok"`.

The blueprint uses the repository's `server/requirements.txt` and starts Uvicorn on Render's assigned port. The API does not accept PIN values.

## 2. Create the Hugging Face Static Space

1. Open https://huggingface.co/new-space.
2. Set the Space name to `DynaPIN`.
3. Select **Static** as the SDK.
4. Set visibility to Public if you want the research app publicly accessible.
5. Create the Space. The expected ID is `Litap007/DynaPIN`.

## 3. Configure the frontend API URL

In the Space's **Settings → Variables and secrets**, add a Space variable (not a secret):

- Name: `DYNAPIN_API_BASE_URL`
- Value: the Render service URL, without a trailing slash, for example `https://dynapin-api.onrender.com`

Static Spaces expose configured variables to browser JavaScript through `window.huggingface.variables`, so the app reads this value at runtime. Reload the Space after changing it.

## 4. Push the frontend to the Space

From the local Git clone:

```bash
hf auth login
git remote add space https://huggingface.co/spaces/Litap007/DynaPIN
git push space main
```

If the remote already exists:

```bash
git remote set-url space https://huggingface.co/spaces/Litap007/DynaPIN
git push space main
```

Do not paste your Hugging Face token into chat, source code, GitHub, or the repository.

## 5. Verify the complete application

- Open the Space URL and confirm Overview and Keypad views load.
- Open Experiments and run a small test (100 trials per cell).
- Confirm the API returns all 20 experiment cells.
- Export the JSON results.
- If the UI reports a network error, check the Render health endpoint and confirm the Space variable contains the correct Render URL.

## Operational notes

- Render free instances may sleep when idle and can take time to wake up. The first experiment request after inactivity may be slow.
- The API currently permits up to 25,000 trials per cell. For a public research demo, start with small trial counts and increase gradually.
- The app is a synthetic research prototype, not production authentication software. Never enter a real PIN.
