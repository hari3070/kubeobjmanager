import { z } from 'zod';
import { KubernetesObjectForm, ValidationResult } from '@/types/kubernetes';

// Validation schemas for different Kubernetes objects
const metadataSchema = z.object({
  name: z.string().min(1, 'Name is required').max(253, 'Name must be less than 253 characters'),
  namespace: z.string().optional(),
  labels: z.record(z.string()).optional(),
  annotations: z.record(z.string()).optional(),
});

const containerSchema = z.object({
  name: z.string().min(1, 'Container name is required'),
  image: z.string().min(1, 'Container image is required'),
  ports: z.array(z.object({
    containerPort: z.number().int().min(1).max(65535),
    protocol: z.enum(['TCP', 'UDP', 'SCTP']).optional(),
    name: z.string().optional(),
  })).optional(),
  env: z.array(z.object({
    name: z.string().min(1),
    value: z.string().optional(),
    valueFrom: z.object({
      configMapKeyRef: z.object({
        name: z.string(),
        key: z.string(),
      }).optional(),
      secretKeyRef: z.object({
        name: z.string(),
        key: z.string(),
      }).optional(),
    }).optional(),
  })).optional(),
  resources: z.object({
    limits: z.record(z.string()).optional(),
    requests: z.record(z.string()).optional(),
  }).optional(),
  imagePullPolicy: z.enum(['IfNotPresent', 'Always', 'Never']).optional(),
  workingDir: z.string().optional(),
});

const podSpecSchema = z.object({
  containers: z.array(containerSchema).min(1, 'At least one container is required'),
  restartPolicy: z.enum(['Always', 'OnFailure', 'Never']).optional(),
  nodeSelector: z.record(z.string()).optional(),
  imagePullSecrets: z.array(z.object({
    name: z.string(),
  })).optional(),
  volumes: z.array(z.object({
    name: z.string(),
    configMap: z.object({
      name: z.string(),
    }).optional(),
    secret: z.object({
      secretName: z.string(),
    }).optional(),
    emptyDir: z.object({
      medium: z.enum(['', 'Memory']).optional(),
    }).optional(),
    persistentVolumeClaim: z.object({
      claimName: z.string(),
    }).optional(),
  })).optional(),
  serviceAccountName: z.string().optional(),
  automountServiceAccountToken: z.boolean().optional(),
  dnsPolicy: z.enum(['ClusterFirst', 'Default']).optional(),
  hostNetwork: z.boolean().optional(),
});

const deploymentSpecSchema = z.object({
  replicas: z.number().int().min(0).optional(),
  selector: z.object({
    matchLabels: z.record(z.string()).refine(
      (labels) => Object.keys(labels).length > 0,
      'Selector must have at least one label'
    ),
  }),
  template: z.object({
    metadata: z.object({
      labels: z.record(z.string()).optional(),
    }).optional(),
    spec: podSpecSchema,
  }),
  strategy: z.object({
    type: z.enum(['Recreate', 'RollingUpdate']).optional(),
    rollingUpdate: z.object({
      maxUnavailable: z.string().optional(),
      maxSurge: z.string().optional(),
    }).optional(),
  }).optional(),
  minReadySeconds: z.number().int().min(0).optional(),
  revisionHistoryLimit: z.number().int().min(0).optional(),
  paused: z.boolean().optional(),
  progressDeadlineSeconds: z.number().int().min(0).optional(),
});

const serviceSpecSchema = z.object({
  type: z.enum(['ClusterIP', 'NodePort', 'LoadBalancer', 'ExternalName']).optional(),
  selector: z.record(z.string()).optional(),
  ports: z.array(z.object({
    port: z.number().int().min(1).max(65535),
    targetPort: z.union([z.number().int().min(1).max(65535), z.string()]).optional(),
    protocol: z.enum(['TCP', 'UDP', 'SCTP']).optional(),
    name: z.string().optional(),
    nodePort: z.number().int().min(30000).max(32767).optional(),
  })).min(1, 'At least one port is required'),
  clusterIP: z.string().optional(),
  externalName: z.string().optional(),
  externalTrafficPolicy: z.enum(['Cluster', 'Local']).optional(),
  sessionAffinity: z.enum(['ClientIP', 'None']).optional(),
  sessionAffinityConfig: z.object({
    clientIP: z.object({
      timeoutSeconds: z.number().int().min(0).optional(),
    }),
  }).optional(),
  publishNotReadyAddresses: z.boolean().optional(),
});

const configMapSchema = z.object({
  apiVersion: z.literal('v1'),
  kind: z.literal('ConfigMap'),
  metadata: metadataSchema,
  data: z.record(z.string()).optional(),
  immutable: z.boolean().optional(),
});

const secretSchema = z.object({
  apiVersion: z.literal('v1'),
  kind: z.literal('Secret'),
  metadata: metadataSchema,
  data: z.record(z.string()).optional(),
  stringData: z.record(z.string()).optional(),
  type: z.string().optional(),
  immutable: z.boolean().optional(),
});

const podSchema = z.object({
  apiVersion: z.literal('v1'),
  kind: z.literal('Pod'),
  metadata: metadataSchema,
  spec: podSpecSchema,
});

const deploymentSchema = z.object({
  apiVersion: z.literal('apps/v1'),
  kind: z.literal('Deployment'),
  metadata: metadataSchema,
  spec: deploymentSpecSchema,
});

const serviceSchema = z.object({
  apiVersion: z.literal('v1'),
  kind: z.literal('Service'),
  metadata: metadataSchema,
  spec: serviceSpecSchema,
});

const namespaceSchema = z.object({
  apiVersion: z.literal('v1'),
  kind: z.literal('Namespace'),
  metadata: metadataSchema,
  spec: z.object({
    finalizers: z.array(z.string()).optional(),
  }).optional(),
});

// DNS label validation
function isValidDNSLabel(name: string): boolean {
  if (name.length > 63) return false;
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(name)) return false;
  return true;
}

// Validate Kubernetes object
export function validateKubernetesObject(data: KubernetesObjectForm): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    // Validate based on kind
    switch (data.kind) {
      case 'Pod':
        podSchema.parse(data);
        break;
      case 'Deployment':
        deploymentSchema.parse(data);
        break;
      case 'Service':
        serviceSchema.parse(data);
        break;
      case 'ConfigMap':
        configMapSchema.parse(data);
        break;
      case 'Secret':
        secretSchema.parse(data);
        break;
      case 'Namespace':
        namespaceSchema.parse(data);
        break;
      default:
        errors.push(`Unsupported kind: ${data.kind}`);
    }

    // Additional validations
    if (data.metadata.name) {
      if (!isValidDNSLabel(data.metadata.name)) {
        errors.push('Name must be a valid DNS label (lowercase alphanumeric, hyphens, start/end with alphanumeric)');
      }
    }

    if (data.metadata.namespace && data.metadata.namespace !== 'default') {
      if (!isValidDNSLabel(data.metadata.namespace)) {
        errors.push('Namespace must be a valid DNS label');
      }
    }

    // Specific validations for different kinds
    if (data.kind === 'Deployment' && data.spec) {
      const spec = data.spec as any;
      if (spec.selector && spec.template && spec.template.metadata) {
        const selectorLabels = spec.selector.matchLabels;
        const templateLabels = spec.template.metadata.labels;
        
        if (selectorLabels && templateLabels) {
          const selectorKeys = Object.keys(selectorLabels);
          const templateKeys = Object.keys(templateLabels);
          
          if (!selectorKeys.every(key => templateKeys.includes(key) && templateLabels[key] === selectorLabels[key])) {
            errors.push('Deployment template labels must match selector labels');
          }
        }
      }
    }

    if (data.kind === 'Service' && data.spec) {
      const spec = data.spec as any;
      if (spec.type === 'NodePort') {
        spec.ports?.forEach((port: any) => {
          if (port.nodePort && (port.nodePort < 30000 || port.nodePort > 32767)) {
            errors.push(`NodePort ${port.nodePort} must be in range 30000-32767`);
          }
        });
      }
    }

    // Warnings
    if (data.kind === 'Pod' && !data.metadata.namespace) {
      warnings.push('Pod will be created in default namespace');
    }

    if (data.kind === 'Deployment' && data.spec && !(data.spec as any).replicas) {
      warnings.push('No replicas specified, will default to 1');
    }

    if (data.kind === 'Secret' && !data.type) {
      warnings.push('No secret type specified, will default to Opaque');
    }

  } catch (error) {
    if (error instanceof z.ZodError) {
      error.errors.forEach((err) => {
        errors.push(`${err.path.join('.')}: ${err.message}`);
      });
    } else {
      errors.push(`Validation error: ${(error as Error).message}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}