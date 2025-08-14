# GitHub Pages Deployment Guide

This guide will help you deploy the Kubernetes Object Manager to GitHub Pages.

## Prerequisites

1. A GitHub account
2. A GitHub repository (create a new one or use an existing one)
3. Git installed on your local machine

## Step 1: Clone Your Repository

```bash
git clone https://github.com/yourusername/your-repo-name.git
cd your-repo-name
```

## Step 2: Copy Project Files

Copy all files from the Kubernetes Object Manager project to your repository directory.

## Step 3: Update Configuration

### Update `next.config.ts`

Open `next.config.ts` and update the `basePath` and `assetPrefix` to match your repository name:

```javascript
// GitHub Pages configuration
output: 'export',
trailingSlash: true,
images: {
  unoptimized: true,
},
// Base path for GitHub Pages (replace with your repo name)
basePath: '/your-repo-name',
assetPrefix: '/your-repo-name',
```

### Update `src/app/layout.tsx`

Open `src/app/layout.tsx` and update the base href:

```html
<head>
  <base href="/your-repo-name/" />
</head>
```

## Step 4: Install Dependencies and Build

```bash
# Install dependencies
npm install

# Build the project
npm run build
```

This will create an `out` directory with the static files.

## Step 5: Commit and Push

```bash
# Add all files
git add .

# Commit changes
git commit -m "Initial commit: Kubernetes Object Manager"

# Push to GitHub
git push origin main
```

## Step 6: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click on **Settings**
3. Navigate to **Pages** in the left sidebar
4. Under **Source**, select **Deploy from a branch**
5. Select the **main** branch
6. Select **/ (root)** as the directory
7. Click **Save**

## Step 7: Access Your Site

Your site will be available at:
```
https://yourusername.github.io/your-repo-name
```

GitHub will automatically deploy your site when you push changes to the main branch.

## Step 8: Verify Deployment

Wait a few minutes for the deployment to complete, then visit your site URL to verify it's working correctly.

## Troubleshooting

### 404 Errors
- Make sure the `basePath` in `next.config.ts` matches your repository name
- Verify the `base href` in `layout.tsx` is correct
- Check that GitHub Pages is enabled and pointing to the correct branch

### Styling Issues
- Ensure all files are properly committed and pushed
- Check the browser console for any missing resources
- Verify the asset paths are correct

### Build Errors
- Run `npm install` to ensure all dependencies are installed
- Check for any TypeScript errors with `npm run lint`
- Make sure all API routes have been removed (for static deployment)

## Custom Domain

To use a custom domain with GitHub Pages:

1. In your repository **Settings** → **Pages**, add your custom domain
2. Configure your DNS settings to point to GitHub Pages
3. Update the `base href` in `layout.tsx` if needed

## Automated Deployment

The project includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that automatically builds and deploys your site when you push to the main branch. This workflow:

- Sets up Node.js
- Installs dependencies
- Builds the static site
- Deploys to GitHub Pages

The deployment is automatic and requires no manual intervention after the initial setup.

## Support

If you encounter any issues during deployment:

1. Check the GitHub Pages deployment logs in your repository
2. Verify your configuration files
3. Ensure all dependencies are properly installed
4. Check the GitHub Actions workflow logs for any build errors