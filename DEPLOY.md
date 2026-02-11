# Quick Deployment Guide (Render)

This guide will help you deploy your Node.js sample server to Render, a free hosting platform.

## Prerequisites

1.  **Git**: Ensure you have Git installed.
2.  **GitHub Account**: You need a GitHub account to push your code.
3.  **Render Account**: Sign up at [render.com](https://render.com/).

## Steps

### 1. Initialize Git Repository

In your project folder (`/Users/apifox/Desktop/Sample Server`), run:

```bash
git init
git add .
git commit -m "Initial commit for deployment"
```

### 2. Push to GitHub

1.  Create a **new repository** on GitHub (e.g., `sample-server-deploy`).
2.  Follow the instructions to push an existing repository:

```bash
git remote add origin https://github.com/YOUR_USERNAME/sample-server-deploy.git
git branch -M main
git push -u origin main
```

### 3. Deploy on Render

1.  Go to your [Render Dashboard](https://dashboard.render.com/).
2.  Click **New +** and select **Web Service**.
3.  Connect your GitHub account and select the `sample-server-deploy` repository.
4.  Configure the service:
    *   **Name**: `sample-server` (or any unique name)
    *   **Region**: Closest to you (e.g., Singapore, Frankfurt, Oregon)
    *   **Branch**: `main`
    *   **Runtime**: `Node`
    *   **Build Command**: `npm install`
    *   **Start Command**: `node server.js`
    *   **Instance Type**: `Free`
5.  Click **Create Web Service**.

Render will now build and deploy your app. Once finished, you will get a URL like `https://sample-server.onrender.com`.

### 4. Verify

Visit your new URL + `/pets` (e.g., `https://sample-server.onrender.com/pets`) to see if it returns data.
