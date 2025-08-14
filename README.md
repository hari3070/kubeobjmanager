# 🚀 Kubernetes Object Manager

A user-friendly web application for creating and validating Kubernetes objects with a modern interface. Generate YAML configurations for Pods, Deployments, Services, ConfigMaps, Secrets, and Namespaces with real-time validation.

## ✨ Features

### 🎯 Kubernetes Object Management
- **📦 Multiple Object Types**: Support for Pod, Deployment, Service, ConfigMap, Secret, and Namespace
- **📝 YAML Editor**: Full YAML editor with syntax highlighting and real-time validation
- **📋 Form Builder**: Intuitive form-based interface for creating Kubernetes objects
- **🔄 Bidirectional Sync**: Seamless synchronization between form and YAML views
- **✅ Real-time Validation**: Client-side validation with detailed error messages and warnings

### 🎨 User Interface
- **🎨 Modern Design**: Built with shadcn/ui components and Tailwind CSS
- **📱 Responsive Design**: Works seamlessly on desktop and mobile devices
- **🌙 Dark/Light Mode**: Built-in theme support
- **📁 File Operations**: Upload and download YAML configurations
- **🎯 Mandatory Field Indicators**: Clear visual indicators for required fields

### 🔧 Technical Features
- **⚡ Static Site**: Deployable to GitHub Pages or any static hosting
- **📝 TypeScript**: Full type safety with comprehensive TypeScript interfaces
- **🎣 Client-side Validation**: No server required - validation runs in the browser
- **📦 Ready for Deployment**: Pre-configured for GitHub Pages deployment

## 🚀 Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:3000](http://localhost:3000) to see the application running.

### GitHub Pages Deployment

1. **Fork or create a new repository** on GitHub
2. **Clone your repository** locally
3. **Copy the project files** to your repository
4. **Update the base path** in `next.config.ts` (if your repo name is different):
   ```javascript
   basePath: '/your-repo-name',
   assetPrefix: '/your-repo-name',
   ```
5. **Update the base href** in `src/app/layout.tsx`:
   ```html
   <base href="/your-repo-name/" />
   ```
6. **Commit and push** your changes to GitHub
7. **Enable GitHub Pages** in your repository settings:
   - Go to Settings → Pages
   - Source: Deploy from a branch
   - Branch: main
   - Directory: / (root)
8. **Your site will be available** at `https://yourusername.github.io/your-repo-name`

## 🎯 Supported Kubernetes Objects

### Pod
- Container specifications with name, image, and ports
- Environment variables and volume mounts
- Resource limits and requests
- Image pull policies and service accounts

### Deployment
- Replica configuration and scaling
- Pod template specifications
- Rolling update strategies
- Selector and template label matching (auto-synced)

### Service
- Service types: ClusterIP, NodePort, LoadBalancer, ExternalName
- Port configurations and target ports
- Selector-based pod discovery
- Session affinity and external traffic policies

### ConfigMap
- Key-value data storage
- Immutable configuration support
- Namespace-scoped configurations

### Secret
- Sensitive data management
- String data and base64-encoded data
- Multiple secret types support

### Namespace
- Resource isolation and organization
- Finalizers and metadata management

## 🔧 Technical Stack

### Core Technologies
- **⚡ Next.js 15** - React framework with static export support
- **📘 TypeScript 5** - Type-safe JavaScript development
- **🎨 Tailwind CSS 4** - Utility-first CSS framework
- **🧩 shadcn/ui** - High-quality, accessible UI components

### Validation & Data Handling
- **✅ Zod** - TypeScript-first schema validation
- **📝 YAML** - YAML parsing and stringification
- **🎣 React Hook Form** - Form state management

### Icons & UI
- **🎯 Lucide React** - Beautiful icon library
- **🌈 Framer Motion** - Smooth animations and transitions
- **🎨 Next Themes** - Dark/light mode support

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main application component
│   ├── layout.tsx            # Root layout with base path
│   └── globals.css           # Global styles
├── components/
│   └── ui/                   # shadcn/ui components
├── lib/
│   ├── validation.ts         # Client-side validation logic
│   └── utils.ts              # Utility functions
└── types/
    └── kubernetes.ts         # TypeScript interfaces
```

## 🚀 Deployment Options

### GitHub Pages (Recommended)
- **Free hosting** for public repositories
- **Automatic deployment** with GitHub Actions
- **Custom domain** support
- **HTTPS** enabled by default

### Other Static Hosting
The application can be deployed to any static hosting service:
- **Netlify**
- **Vercel**
- **Cloudflare Pages**
- **AWS S3 + CloudFront**

## 🎯 Usage Examples

### Creating a Deployment
1. Select "Deployment" from the object type dropdown
2. Fill in the metadata (name, namespace, labels)
3. Configure the pod template:
   - Add containers with name and image
   - Set container ports
   - Configure resource limits
4. Set replica count and update strategy
5. Validate and download the YAML

### Creating a Service
1. Select "Service" from the object type dropdown
2. Choose service type (ClusterIP, NodePort, LoadBalancer)
3. Configure ports and target ports
4. Set selector labels to match pods
5. Validate and download the YAML

### Using YAML Editor
1. Switch to the "YAML Editor" tab
2. Paste your existing YAML configuration
3. The form will automatically populate with the data
4. Make changes in either view - they stay in sync
5. Validate your configuration
6. Download the updated YAML

## 🔧 Configuration

### Base Path Configuration
To deploy to a different path, update these files:

1. **next.config.ts**:
   ```javascript
   basePath: '/your-custom-path',
   assetPrefix: '/your-custom-path',
   ```

2. **src/app/layout.tsx**:
   ```html
   <base href="/your-custom-path/" />
   ```

### Custom Styling
The application uses Tailwind CSS with shadcn/ui components. You can customize:
- Colors and themes in `tailwind.config.ts`
- Component styles in individual component files
- Global styles in `src/app/globals.css`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🚀 Built With

- **Next.js** - React framework
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality UI components
- **Zod** - Schema validation

---

Built with ❤️ for the Kubernetes community. Deploy anywhere, use everywhere! 🚀