# action-repo

## Purpose
This repository exists **solely** to act as a source for GitHub Webhook events. It does not contain any application logic.

## Events Generated
By interacting with this repository, you generate the following events for the `webhook-repo` to consume:
1.  **Push**: Commit changes to any branch.
2.  **Pull Request**: Open a new PR.
3.  **Merge**: Merge a PR.

## Setup
1.  Go to **Settings** > **Webhooks** > **Add webhook**.
2.  **Payload URL**: Point to your `webhook-repo` deployment (e.g., `http://<IP>:5000/webhook/github`).
3.  **Content type**: `application/json`.
4.  **Events**: Select **Push** and **Pull requests**.
