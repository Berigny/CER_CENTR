# Local Forgejo pilot

Start a Forgejo instance on your workstation to try publishing and retrieving a sealed EvidenceLab export. Use Docker with Compose and Linux containers, such as Docker Desktop on Windows.

## Start Forgejo

From the EvidenceLab checkout root:

```sh
docker compose -f tools/forgejo/compose.yaml up -d
```

`make forgejo` runs the same command. Compose starts Forgejo 17.0.2 on localhost and keeps its repositories and SQLite database in a named Docker volume.

1. Open the installer. Keep **SQLite3**, expand **Administrator Account Settings**, and create your own admin account before choosing **Install Forgejo**. Self-registration is disabled for this setup. [Forgejo installer](http://localhost:3000/)
2. Sign in and create a private repository called `evidence-demo`. Leave it empty for your first push.

If port 3000 is occupied, set `FORGEJO_PORT` to a free port before starting Compose. In Windows PowerShell:

```powershell
$env:FORGEJO_PORT = '3001'
docker compose -f tools/forgejo/compose.yaml up -d
```

Use that port in the browser and in the clone URL. Keep the same setting when restarting the instance.

## Try a publish and verify round trip

1. Verify the checked-in synthetic export and record the reported checkpoint ID. Use the CLI or select the folder in the browser verifier. [Synthetic sample export](../../test-vectors/store/exports/003-attestations-two-checkpoints/) · [Browser verifier instructions](../verify-page/README.md)
2. Clone your empty repository using the HTTP URL shown in Forgejo. In the clone, create an `export` folder and copy the sample's `manifest.json` and numbered `.jsonl` files into it. Add a `.gitattributes` file at the clone root containing `export/* -text` to preserve the exact export bytes on Windows.
3. From the Forgejo clone, commit and push the export. Use your Forgejo credentials when Git prompts.

   ```sh
   git add .gitattributes export/
   git commit -m "Add synthetic EvidenceLab export"
   git push -u origin HEAD
   ```

4. Clone the repository again into a new folder. Verify its `export` folder and compare the checkpoint ID with the value you recorded before the push.

## Stop Forgejo

```sh
docker compose -f tools/forgejo/compose.yaml stop
```

Run the start command to resume with the same account and repositories.
