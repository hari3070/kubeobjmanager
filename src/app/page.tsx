'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, Trash2, Save, Play, CheckCircle, XCircle, FileText, Code, Download, Upload } from 'lucide-react';
import { SUPPORTED_KINDS, API_VERSIONS, type KubernetesObjectForm, type SupportedKind } from '@/types/kubernetes';
import * as yaml from 'yaml';
import { validateKubernetesObject } from '@/lib/validation';

export default function KubernetesManager() {
  const [selectedKind, setSelectedKind] = useState<SupportedKind>('Pod');
  const [formData, setFormData] = useState<KubernetesObjectForm>({
    apiVersion: API_VERSIONS.Pod,
    kind: 'Pod',
    metadata: {
      name: '',
      namespace: 'default',
      labels: {},
      annotations: {}
    },
    spec: {
      containers: [
        {
          name: '',
          image: '',
          ports: [{ containerPort: 80 }]
        }
      ]
    }
  });
  const [yamlInput, setYamlInput] = useState('');
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    errors: string[];
    warnings: string[];
  } | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createResult, setCreateResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [activeTab, setActiveTab] = useState('form');

  // Update YAML when form data changes
  useEffect(() => {
    if (activeTab === 'form') {
      try {
        const yamlString = yaml.stringify(formData);
        setYamlInput(yamlString);
      } catch (error) {
        console.error('Error converting form to YAML:', error);
      }
    }
  }, [formData, activeTab]);

  // Update form when YAML changes
  const handleYamlChange = (value: string) => {
    setYamlInput(value);
    
    try {
      const parsedData = yaml.parse(value);
      if (parsedData && parsedData.kind && SUPPORTED_KINDS.includes(parsedData.kind)) {
        setSelectedKind(parsedData.kind);
        setFormData({
          apiVersion: parsedData.apiVersion || API_VERSIONS[parsedData.kind],
          kind: parsedData.kind,
          metadata: {
            name: parsedData.metadata?.name || '',
            namespace: parsedData.metadata?.namespace || 'default',
            labels: parsedData.metadata?.labels || {},
            annotations: parsedData.metadata?.annotations || {}
          },
          spec: parsedData.spec,
          data: parsedData.data,
          stringData: parsedData.stringData
        });
      }
    } catch (error) {
      // Invalid YAML, don't update form
      console.error('Error parsing YAML:', error);
    }
  };

  const handleKindChange = (kind: SupportedKind) => {
    setSelectedKind(kind);
    
    let newSpec = formData.spec;
    
    // Initialize spec based on kind
    if (kind === 'Deployment') {
      newSpec = {
        replicas: 1,
        selector: { matchLabels: { app: '' } },
        template: {
          metadata: { labels: { app: '' } },
          spec: {
            containers: [
              {
                name: '',
                image: '',
                ports: [{ containerPort: 80 }]
              }
            ]
          }
        }
      };
    } else if (kind === 'Pod') {
      newSpec = {
        containers: [
          {
            name: '',
            image: '',
            ports: [{ containerPort: 80 }]
          }
        ]
      };
    } else if (kind === 'Service') {
      newSpec = {
        type: 'ClusterIP',
        ports: [{ port: 80, targetPort: 80 }],
        selector: { app: '' }
      };
    } else {
      newSpec = undefined;
    }
    
    setFormData(prev => ({
      ...prev,
      apiVersion: API_VERSIONS[kind],
      kind,
      spec: newSpec,
      data: kind === 'ConfigMap' ? {} : undefined,
      stringData: kind === 'Secret' ? {} : undefined
    }));
  };

  const handleMetadataChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        [field]: value
      }
    }));
  };

  const handleLabelChange = (key: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        labels: {
          ...prev.metadata.labels,
          [key]: value
        }
      }
    }));
  };

  const addLabel = () => {
    const key = `label-${Object.keys(formData.metadata.labels || {}).length + 1}`;
    handleLabelChange(key, '');
  };

  const removeLabel = (key: string) => {
    setFormData(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        labels: Object.fromEntries(
          Object.entries(prev.metadata.labels || {}).filter(([k]) => k !== key)
        )
      }
    }));
  };

  const handleSpecChange = (field: string, value: string) => {
    setFormData(prev => {
      const newSpec = { ...(prev.spec || {}) };
      
      // Handle nested properties with dot notation (e.g., "template.spec.containers.0.name")
      const fieldParts = field.split('.');
      let current: any = newSpec;
      
      for (let i = 0; i < fieldParts.length - 1; i++) {
        const part = fieldParts[i];
        if (!current[part]) {
          current[part] = {};
        }
        current = current[part];
      }
      
      const lastPart = fieldParts[fieldParts.length - 1];
      
      // Convert string values to appropriate types
      if (lastPart === 'replicas' || lastPart.includes('Port')) {
        current[lastPart] = parseInt(value) || 0;
      } else {
        current[lastPart] = value;
      }
      
      // Auto-sync deployment selector and template labels
      if (selectedKind === 'Deployment') {
        if (field === 'selector.matchLabels.app') {
          // Sync selector label to template label
          if (!newSpec.template) newSpec.template = {};
          if (!newSpec.template.metadata) newSpec.template.metadata = {};
          if (!newSpec.template.metadata.labels) newSpec.template.metadata.labels = {};
          newSpec.template.metadata.labels.app = value;
        } else if (field === 'template.metadata.labels.app') {
          // Sync template label to selector label
          if (!newSpec.selector) newSpec.selector = {};
          if (!newSpec.selector.matchLabels) newSpec.selector.matchLabels = {};
          newSpec.selector.matchLabels.app = value;
        }
      }
      
      return {
        ...prev,
        spec: newSpec
      };
    });
  };

  const handleContainerChange = (containerIndex: number, field: string, value: string) => {
    setFormData(prev => {
      const newSpec = { ...(prev.spec || {}) };
      
      // Get containers array
      let containers: any[] = [];
      if (selectedKind === 'Deployment') {
        containers = newSpec.template?.spec?.containers || [];
      } else if (selectedKind === 'Pod') {
        containers = newSpec.containers || [];
      }
      
      // Ensure container exists
      if (!containers[containerIndex]) {
        containers[containerIndex] = {};
      }
      
      // Handle nested container properties
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        if (!containers[containerIndex][parent]) {
          containers[containerIndex][parent] = [];
        }
        if (child === 'containerPort') {
          containers[containerIndex][parent][0] = { containerPort: parseInt(value) || 0 };
        }
      } else {
        containers[containerIndex][field] = value;
      }
      
      // Update the spec
      if (selectedKind === 'Deployment') {
        if (!newSpec.template) newSpec.template = {};
        if (!newSpec.template.spec) newSpec.template.spec = {};
        newSpec.template.spec.containers = containers;
      } else if (selectedKind === 'Pod') {
        newSpec.containers = containers;
      }
      
      return {
        ...prev,
        spec: newSpec
      };
    });
  };

  const addContainer = () => {
    setFormData(prev => {
      const newSpec = { ...(prev.spec || {}) };
      
      if (selectedKind === 'Deployment') {
        if (!newSpec.template) newSpec.template = {};
        if (!newSpec.template.spec) newSpec.template.spec = {};
        const containers = newSpec.template.spec.containers || [];
        containers.push({
          name: '',
          image: '',
          ports: [{ containerPort: 80 }]
        });
        newSpec.template.spec.containers = containers;
      } else if (selectedKind === 'Pod') {
        const containers = newSpec.containers || [];
        containers.push({
          name: '',
          image: '',
          ports: [{ containerPort: 80 }]
        });
        newSpec.containers = containers;
      }
      
      return {
        ...prev,
        spec: newSpec
      };
    });
  };

  const removeContainer = (containerIndex: number) => {
    setFormData(prev => {
      const newSpec = { ...(prev.spec || {}) };
      
      if (selectedKind === 'Deployment') {
        if (newSpec.template?.spec?.containers) {
          newSpec.template.spec.containers.splice(containerIndex, 1);
        }
      } else if (selectedKind === 'Pod') {
        if (newSpec.containers) {
          newSpec.containers.splice(containerIndex, 1);
        }
      }
      
      return {
        ...prev,
        spec: newSpec
      };
    });
  };

  const handleDataChange = (key: string, value: string) => {
    if (selectedKind === 'ConfigMap') {
      setFormData(prev => ({
        ...prev,
        data: {
          ...(prev.data || {}),
          [key]: value
        }
      }));
    } else if (selectedKind === 'Secret') {
      setFormData(prev => ({
        ...prev,
        stringData: {
          ...(prev.stringData || {}),
          [key]: value
        }
      }));
    }
  };

  const addDataEntry = () => {
    const key = `key-${Object.keys(formData.data || formData.stringData || {}).length + 1}`;
    handleDataChange(key, '');
  };

  const removeDataEntry = (key: string) => {
    if (selectedKind === 'ConfigMap') {
      setFormData(prev => ({
        ...prev,
        data: Object.fromEntries(
          Object.entries(prev.data || {}).filter(([k]) => k !== key)
        )
      }));
    } else if (selectedKind === 'Secret') {
      setFormData(prev => ({
        ...prev,
        stringData: Object.fromEntries(
          Object.entries(prev.stringData || {}).filter(([k]) => k !== key)
        )
      }));
    }
  };

  const validateObject = async () => {
    try {
      const dataToValidate = activeTab === 'yaml' ? yaml.parse(yamlInput) : formData;
      const result = validateKubernetesObject(dataToValidate);
      setValidationResult(result);
      return result.valid;
    } catch (error) {
      setValidationResult({
        valid: false,
        errors: ['Validation failed: ' + (error as Error).message],
        warnings: []
      });
      return false;
    }
  };

  const createObject = async () => {
    setIsCreating(true);
    setCreateResult(null);

    try {
      // For static site, we'll simulate creation and just show success
      // In a real app, this would connect to a Kubernetes cluster
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      setCreateResult({
        success: true,
        message: 'Kubernetes object YAML is ready for deployment. Download the YAML file and apply it to your cluster using `kubectl apply -f filename.yaml`'
      });
    } catch (error) {
      setCreateResult({
        success: false,
        message: 'Generation failed: ' + (error as Error).message
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleValidateAndCreate = async () => {
    const isValid = await validateObject();
    if (isValid) {
      await createObject();
    }
  };

  const downloadYAML = () => {
    const blob = new Blob([yamlInput], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.metadata.name || 'kubernetes-object'}.yaml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const uploadYAML = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        handleYamlChange(content);
      };
      reader.readAsText(file);
    }
  };

  const renderForm = () => {
    switch (selectedKind) {
      case 'Pod':
        const podContainers = formData.spec?.containers || [];
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Containers</Label>
                <Button onClick={addContainer} size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Container
                </Button>
              </div>
              {podContainers.map((container: any, index: number) => (
                <Card key={index} className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium">Container {index + 1}</h4>
                    {podContainers.length > 1 && (
                      <Button 
                        onClick={() => removeContainer(index)} 
                        size="sm" 
                        variant="outline"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`container-name-${index}`} className="flex items-center gap-1">
                        Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id={`container-name-${index}`}
                        placeholder="my-container"
                        value={container.name || ''}
                        onChange={(e) => handleContainerChange(index, 'name', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor={`container-image-${index}`} className="flex items-center gap-1">
                        Image <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id={`container-image-${index}`}
                        placeholder="nginx:latest"
                        value={container.image || ''}
                        onChange={(e) => handleContainerChange(index, 'image', e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <Label htmlFor={`container-port-${index}`}>Container Port</Label>
                    <Input
                      id={`container-port-${index}`}
                      type="number"
                      placeholder="80"
                      value={container.ports?.[0]?.containerPort || ''}
                      onChange={(e) => handleContainerChange(index, 'ports.containerPort', e.target.value)}
                    />
                  </div>
                </Card>
              ))}
            </div>
            
            <div>
              <Label htmlFor="restartPolicy">Restart Policy</Label>
              <Select 
                value={formData.spec?.restartPolicy || 'Always'} 
                onValueChange={(value) => handleSpecChange('restartPolicy', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Always">Always</SelectItem>
                  <SelectItem value="OnFailure">OnFailure</SelectItem>
                  <SelectItem value="Never">Never</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 'Deployment':
        const deploymentContainers = formData.spec?.template?.spec?.containers || [];
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="replicas">Replicas</Label>
              <Input
                id="replicas"
                type="number"
                placeholder="1"
                value={formData.spec?.replicas || ''}
                onChange={(e) => handleSpecChange('replicas', e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="selector-label">Selector Label (app)</Label>
              <Input
                id="selector-label"
                placeholder="my-app"
                value={formData.spec?.selector?.matchLabels?.app || ''}
                onChange={(e) => handleSpecChange('selector.matchLabels.app', e.target.value)}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Pod Template</Label>
              </div>
              
              <div>
                <Label htmlFor="template-label">Template Label (app)</Label>
                <Input
                  id="template-label"
                  placeholder="my-app"
                  value={formData.spec?.template?.metadata?.labels?.app || ''}
                  onChange={(e) => handleSpecChange('template.metadata.labels.app', e.target.value)}
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Containers</Label>
                  <Button onClick={addContainer} size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Container
                  </Button>
                </div>
                {deploymentContainers.map((container: any, index: number) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium">Container {index + 1}</h4>
                      {deploymentContainers.length > 1 && (
                        <Button 
                          onClick={() => removeContainer(index)} 
                          size="sm" 
                          variant="outline"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor={`deployment-container-name-${index}`} className="flex items-center gap-1">
                          Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id={`deployment-container-name-${index}`}
                          placeholder="my-container"
                          value={container.name || ''}
                          onChange={(e) => handleContainerChange(index, 'name', e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor={`deployment-container-image-${index}`} className="flex items-center gap-1">
                          Image <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id={`deployment-container-image-${index}`}
                          placeholder="nginx:latest"
                          value={container.image || ''}
                          onChange={(e) => handleContainerChange(index, 'image', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="mt-4">
                      <Label htmlFor={`deployment-container-port-${index}`}>Container Port</Label>
                      <Input
                        id={`deployment-container-port-${index}`}
                        type="number"
                        placeholder="80"
                        value={container.ports?.[0]?.containerPort || ''}
                        onChange={(e) => handleContainerChange(index, 'ports.containerPort', e.target.value)}
                      />
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="strategy">Deployment Strategy</Label>
              <Select 
                value={formData.spec?.strategy?.type || 'RollingUpdate'} 
                onValueChange={(value) => handleSpecChange('strategy.type', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="RollingUpdate">RollingUpdate</SelectItem>
                  <SelectItem value="Recreate">Recreate</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 'Service':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="serviceType">Service Type</Label>
              <Select 
                value={formData.spec?.type || 'ClusterIP'} 
                onValueChange={(value) => handleSpecChange('type', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ClusterIP">ClusterIP</SelectItem>
                  <SelectItem value="NodePort">NodePort</SelectItem>
                  <SelectItem value="LoadBalancer">LoadBalancer</SelectItem>
                  <SelectItem value="ExternalName">ExternalName</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="selector-label">Selector Label (app)</Label>
              <Input
                id="selector-label"
                placeholder="my-app"
                value={formData.spec?.selector?.app || ''}
                onChange={(e) => handleSpecChange('selector.app', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="service-port" className="flex items-center gap-1">
                  Port <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="service-port"
                  type="number"
                  placeholder="80"
                  value={formData.spec?.ports?.[0]?.port || ''}
                  onChange={(e) => handleSpecChange('ports.0.port', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="target-port">Target Port</Label>
                <Input
                  id="target-port"
                  type="number"
                  placeholder="80"
                  value={formData.spec?.ports?.[0]?.targetPort || ''}
                  onChange={(e) => handleSpecChange('ports.0.targetPort', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="node-port">Node Port (30000-32767)</Label>
                <Input
                  id="node-port"
                  type="number"
                  placeholder="30080"
                  min="30000"
                  max="32767"
                  value={formData.spec?.ports?.[0]?.nodePort || ''}
                  onChange={(e) => handleSpecChange('ports.0.nodePort', e.target.value)}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="protocol">Protocol</Label>
              <Select 
                value={formData.spec?.ports?.[0]?.protocol || 'TCP'} 
                onValueChange={(value) => handleSpecChange('ports.0.protocol', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TCP">TCP</SelectItem>
                  <SelectItem value="UDP">UDP</SelectItem>
                  <SelectItem value="SCTP">SCTP</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 'ConfigMap':
      case 'Secret':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Data Entries</Label>
              <Button onClick={addDataEntry} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Entry
              </Button>
            </div>
            {(formData.data || formData.stringData) && Object.entries(formData.data || formData.stringData || {}).map(([key, value]) => (
              <div key={key} className="flex gap-2">
                <Input
                  placeholder="Key"
                  value={key}
                  onChange={(e) => {
                    removeDataEntry(key);
                    handleDataChange(e.target.value, value);
                  }}
                />
                <Textarea
                  placeholder="Value"
                  value={value}
                  onChange={(e) => handleDataChange(key, e.target.value)}
                  className="flex-1"
                />
                <Button onClick={() => removeDataEntry(key)} size="sm" variant="outline">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Kubernetes Object Manager</h1>
        <p className="text-muted-foreground">Create, edit, and manage Kubernetes objects with validation</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="form" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Form Builder
          </TabsTrigger>
          <TabsTrigger value="yaml" className="flex items-center gap-2">
            <Code className="w-4 h-4" />
            YAML Editor
          </TabsTrigger>
        </TabsList>

        <TabsContent value="form" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Object Configuration</CardTitle>
              <CardDescription>Configure your Kubernetes object using the form below</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="kind">Object Kind</Label>
                  <Select value={selectedKind} onValueChange={handleKindChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPORTED_KINDS.map((kind) => (
                        <SelectItem key={kind} value={kind}>
                          {kind}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="apiVersion">API Version</Label>
                  <Input value={formData.apiVersion} readOnly />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name" className="flex items-center gap-1">
                    Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="my-object"
                    value={formData.metadata.name}
                    onChange={(e) => handleMetadataChange('name', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="namespace">Namespace</Label>
                  <Input
                    id="namespace"
                    placeholder="default"
                    value={formData.metadata.namespace || ''}
                    onChange={(e) => handleMetadataChange('namespace', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Labels</Label>
                  <Button onClick={addLabel} size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Label
                  </Button>
                </div>
                {formData.metadata.labels && Object.entries(formData.metadata.labels).map(([key, value]) => (
                  <div key={key} className="flex gap-2">
                    <Input
                      placeholder="Key"
                      value={key}
                      onChange={(e) => {
                        removeLabel(key);
                        handleLabelChange(e.target.value, value);
                      }}
                    />
                    <Input
                      placeholder="Value"
                      value={value}
                      onChange={(e) => handleLabelChange(key, e.target.value)}
                    />
                    <Button onClick={() => removeLabel(key)} size="sm" variant="outline">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>

              {renderForm()}
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button onClick={validateObject} variant="outline">
              <CheckCircle className="w-4 h-4 mr-2" />
              Validate
            </Button>
            <Button onClick={handleValidateAndCreate} disabled={isCreating}>
              <Play className="w-4 h-4 mr-2" />
              {isCreating ? 'Creating...' : 'Create Object'}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="yaml" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>YAML Editor</CardTitle>
                  <CardDescription>Edit your Kubernetes object configuration as YAML</CardDescription>
                </div>
                <div className="flex gap-2">
                  <input
                    type="file"
                    accept=".yaml,.yml"
                    onChange={uploadYAML}
                    className="hidden"
                    id="upload-yaml"
                  />
                  <Button
                    onClick={() => document.getElementById('upload-yaml')?.click()}
                    size="sm"
                    variant="outline"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </Button>
                  <Button onClick={downloadYAML} size="sm" variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Paste your YAML configuration here..."
                value={yamlInput}
                onChange={(e) => handleYamlChange(e.target.value)}
                rows={20}
                className="font-mono text-sm"
              />
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button onClick={validateObject} variant="outline">
              <CheckCircle className="w-4 h-4 mr-2" />
              Validate YAML
            </Button>
            <Button onClick={handleValidateAndCreate} disabled={isCreating}>
              <Play className="w-4 h-4 mr-2" />
              {isCreating ? 'Creating...' : 'Create from YAML'}
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {validationResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Validation Results
              <Badge variant={validationResult.valid ? 'default' : 'destructive'}>
                {validationResult.valid ? 'Valid' : 'Invalid'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {validationResult.errors.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-red-600">Errors:</h4>
                {validationResult.errors.map((error, index) => (
                  <Alert key={index} variant="destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                ))}
              </div>
            )}
            {validationResult.warnings.length > 0 && (
              <div className="space-y-2 mt-4">
                <h4 className="font-medium text-yellow-600">Warnings:</h4>
                {validationResult.warnings.map((warning, index) => (
                  <Alert key={index}>
                    <AlertDescription>{warning}</AlertDescription>
                  </Alert>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {createResult && (
        <Alert variant={createResult.success ? 'default' : 'destructive'}>
          {createResult.success ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <XCircle className="h-4 w-4" />
          )}
          <AlertDescription>{createResult.message}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}