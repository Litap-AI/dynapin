# Hugging Face Spaces deployment

DynaPIN is configured for a Docker Space on port 7860.

## 1. Create the Space

In the Hugging Face account that will own the deployment:

1. Open https://huggingface.co/new-space.
2. Choose the Space name `DynaPIN`.
3. Select **Docker** as the SDK.
4. Choose CPU Basic for the initial deployment.
5. Set visibility to Public if you want the research app publicly accessible.

The resulting repository should be:

`https://huggingface.co/spaces/Litap007/DynaPIN`

If you use a different Hugging Face account or Space name, replace that repository ID in the commands below.

## 2. Push the GitHub source to the Space

From a local clone of this GitHub repository:

```bash
hf auth login
git remote add space https://huggingface.co/spaces/Litap007/DynaPIN
git push space main
```

If the `space` remote already exists, update it:

```bash
git remote set-url space https://huggingface.co/spaces/Litap007/DynaPIN
git push space main
```

Hugging Face will build the Docker image from the repository's root Dockerfile. The Space should expose port 7860.

## 3. Verify the deployment

After the build completes, open the Space URL and check:

- Overview, Keypad, and Experiments navigation loads.
- The keypad can be used with synthetic digits only.
- The experiment form returns all 20 condition/observer cells.
- JSON export downloads a result file.
- `/api/health` returns a healthy service response.

## Troubleshooting

- **Build fails:** inspect the Space's Build Logs. The Dockerfile builds the Vite frontend, installs the FastAPI server, and serves both from one container.
- **API unavailable:** open `https://<space-host>/api/health` and inspect the runtime logs.
- **Out of memory:** reduce trials per cell. The public API caps the setting at 25,000 trials per cell.
- **Do not add credentials:** no real PIN, API key, or account credential belongs in this public Space.

The Space is an interactive research publication, not a secure authentication service.
