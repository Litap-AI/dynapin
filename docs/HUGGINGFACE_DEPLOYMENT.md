# DynaPIN deployment: Hugging Face Static Space

DynaPIN is deployed as a fully static React/Vite application. The Python simulator is used offline to generate a reproducible JSON dataset, which is committed to the repository and bundled with the frontend.

There is no hosted API, Render service, database, runtime secret, or backend dependency.

## 1. Create the Space

1. Open https://huggingface.co/new-space.
2. Set the Space name to `DynaPIN` under the `Litap007` account.
3. Select **Static** as the SDK.
4. Choose Public if you want the research dashboard publicly accessible.
5. Create the Space. The expected repository ID is `Litap007/DynaPIN`.

## 2. Push the repository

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

## 3. Build configuration

The Space reads these settings from the YAML metadata at the top of the root README:

- SDK: `static`
- Build command: `npm ci && npm run build`
- App entry point: `dist/index.html`

No Space variables or secrets are required. The dashboard loads `/data/baseline.json`, which is included in the static build.

## 4. Refreshing experiment results

Run the Python simulator locally from the `research` directory:

```bash
python -m dynapin_research.cli --trials 10000 --seed 42 --output results/baseline.json
```

Review the generated metadata and results, then copy the approved dataset to `public/data/baseline.json`. Commit and push the updated dataset to GitHub and the Space. Clearly preserve the seed, trial count, observer parameters, and synthetic-data warning.

## 5. Verification

- Confirm Overview and Keypad views load.
- Open Experiments and verify that 20 result cells appear.
- Confirm the displayed trial count and seed match the JSON dataset.
- Export the JSON and compare it with `public/data/baseline.json`.
- Check the browser console for missing static assets.

## Operational and scientific notes

The dashboard is read-only. It displays precomputed Python results; it does not run the Python simulator in the browser. The observer models are parameterized abstractions, not validated human or computer-vision attackers. The project is a research prototype, not production authentication software. Never enter a real PIN.
