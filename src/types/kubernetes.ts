// Base Kubernetes object types
export interface KubernetesObject {
  apiVersion: string;
  kind: string;
  metadata: ObjectMeta;
}

export interface ObjectMeta {
  name: string;
  namespace?: string;
  labels?: Record<string, string>;
  annotations?: Record<string, string>;
}

// Pod types
export interface Pod extends KubernetesObject {
  apiVersion: 'v1';
  kind: 'Pod';
  spec: PodSpec;
  status?: PodStatus;
}

export interface PodSpec {
  containers: Container[];
  restartPolicy?: 'Always' | 'OnFailure' | 'Never';
  nodeSelector?: Record<string, string>;
  imagePullSecrets?: LocalObjectReference[];
  volumes?: Volume[];
  serviceAccountName?: string;
  automountServiceAccountToken?: boolean;
  dnsPolicy?: 'ClusterFirst' | 'Default';
  hostNetwork?: boolean;
}

export interface Container {
  name: string;
  image: string;
  ports?: ContainerPort[];
  env?: EnvVar[];
  resources?: ResourceRequirements;
  volumeMounts?: VolumeMount[];
  command?: string[];
  args?: string[];
  imagePullPolicy?: 'IfNotPresent' | 'Always' | 'Never';
  workingDir?: string;
}

export interface ContainerPort {
  containerPort: number;
  protocol?: 'TCP' | 'UDP' | 'SCTP';
  name?: string;
}

export interface EnvVar {
  name: string;
  value?: string;
  valueFrom?: EnvVarSource;
}

export interface EnvVarSource {
  configMapKeyRef?: ConfigMapKeySelector;
  secretKeyRef?: SecretKeySelector;
}

export interface ConfigMapKeySelector {
  name: string;
  key: string;
}

export interface SecretKeySelector {
  name: string;
  key: string;
}

export interface ResourceRequirements {
  limits?: ResourceList;
  requests?: ResourceList;
}

export interface ResourceList {
  [key: string]: string;
}

export interface LocalObjectReference {
  name: string;
}

export interface Volume {
  name: string;
  configMap?: ConfigMapVolumeSource;
  secret?: SecretVolumeSource;
  emptyDir?: EmptyDirVolumeSource;
  persistentVolumeClaim?: PersistentVolumeClaimVolumeSource;
}

export interface ConfigMapVolumeSource {
  name: string;
}

export interface SecretVolumeSource {
  secretName: string;
}

export interface EmptyDirVolumeSource {
  medium?: '' | 'Memory';
}

export interface PersistentVolumeClaimVolumeSource {
  claimName: string;
}

export interface VolumeMount {
  name: string;
  mountPath: string;
  readOnly?: boolean;
}

export interface PodStatus {
  phase?: 'Pending' | 'Running' | 'Succeeded' | 'Failed' | 'Unknown';
  conditions?: PodCondition[];
}

export interface PodCondition {
  type: string;
  status: 'True' | 'False' | 'Unknown';
  reason?: string;
  message?: string;
}

// Deployment types
export interface Deployment extends KubernetesObject {
  apiVersion: 'apps/v1';
  kind: 'Deployment';
  spec: DeploymentSpec;
  status?: DeploymentStatus;
}

export interface DeploymentSpec {
  replicas?: number;
  selector: LabelSelector;
  template: PodTemplateSpec;
  strategy?: DeploymentStrategy;
  minReadySeconds?: number;
  revisionHistoryLimit?: number;
  paused?: boolean;
  progressDeadlineSeconds?: number;
}

export interface LabelSelector {
  matchLabels: Record<string, string>;
}

export interface PodTemplateSpec {
  metadata?: ObjectMeta;
  spec: PodSpec;
}

export interface DeploymentStrategy {
  type?: 'Recreate' | 'RollingUpdate';
  rollingUpdate?: RollingUpdateDeployment;
}

export interface RollingUpdateDeployment {
  maxUnavailable?: string;
  maxSurge?: string;
}

export interface DeploymentStatus {
  replicas?: number;
  updatedReplicas?: number;
  readyReplicas?: number;
  availableReplicas?: number;
}

// Service types
export interface Service extends KubernetesObject {
  apiVersion: 'v1';
  kind: 'Service';
  spec: ServiceSpec;
  status?: ServiceStatus;
}

export interface ServiceSpec {
  type?: 'ClusterIP' | 'NodePort' | 'LoadBalancer' | 'ExternalName';
  selector?: Record<string, string>;
  ports: ServicePort[];
  clusterIP?: string;
  externalName?: string;
  externalTrafficPolicy?: 'Cluster' | 'Local';
  sessionAffinity?: 'ClientIP' | 'None';
  sessionAffinityConfig?: {
    clientIP: {
      timeoutSeconds?: number;
    };
  };
  publishNotReadyAddresses?: boolean;
}

export interface ServicePort {
  port: number;
  targetPort?: number | string;
  protocol?: 'TCP' | 'UDP' | 'SCTP';
  name?: string;
  nodePort?: number;
}

export interface ServiceStatus {
  loadBalancer?: LoadBalancerStatus;
}

export interface LoadBalancerStatus {
  ingress?: LoadBalancerIngress[];
}

export interface LoadBalancerIngress {
  ip?: string;
  hostname?: string;
}

// ConfigMap types
export interface ConfigMap extends KubernetesObject {
  apiVersion: 'v1';
  kind: 'ConfigMap';
  data?: Record<string, string>;
  immutable?: boolean;
}

// Secret types
export interface Secret extends KubernetesObject {
  apiVersion: 'v1';
  kind: 'Secret';
  data?: Record<string, string>;
  stringData?: Record<string, string>;
  type?: string;
  immutable?: boolean;
}

// Namespace types
export interface Namespace extends KubernetesObject {
  apiVersion: 'v1';
  kind: 'Namespace';
  spec?: NamespaceSpec;
  status?: NamespaceStatus;
}

export interface NamespaceSpec {
  finalizers?: string[];
}

export interface NamespaceStatus {
  phase?: 'Active' | 'Terminating';
}

// Union type for all supported Kubernetes objects
export type KubernetesResource = 
  | Pod 
  | Deployment 
  | Service 
  | ConfigMap 
  | Secret 
  | Namespace;

// Form types
export interface KubernetesObjectForm {
  apiVersion: string;
  kind: string;
  metadata: {
    name: string;
    namespace?: string;
    labels?: Record<string, string>;
    annotations?: Record<string, string>;
  };
  spec?: any;
  data?: Record<string, string>;
  stringData?: Record<string, string>;
}

// Validation result type
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

// Supported object kinds
export const SUPPORTED_KINDS = [
  'Pod',
  'Deployment',
  'Service',
  'ConfigMap',
  'Secret',
  'Namespace'
] as const;

export type SupportedKind = typeof SUPPORTED_KINDS[number];

// API versions for supported kinds
export const API_VERSIONS: Record<SupportedKind, string> = {
  Pod: 'v1',
  Deployment: 'apps/v1',
  Service: 'v1',
  ConfigMap: 'v1',
  Secret: 'v1',
  Namespace: 'v1'
};