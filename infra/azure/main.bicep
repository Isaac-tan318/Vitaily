param location string = resourceGroup().location
param prefix string = 'vitaily'
param postgresAdminUsername string
@secure()
param postgresAdminPassword string
param postgresSkuName string = 'Standard_B1ms'
@secure()
param openrouterApiKey string
param googleClientIds string = ''
param appleBundleId string = 'com.vitaily.app'
@secure()
param jwtSecret string
param r2AccountId string
param r2AccessKeyId string
@secure()
param r2SecretAccessKey string
param r2Bucket string = 'vitaily'
@description('Optional public IPv4 address to allow direct Postgres access from your laptop.')
param developerIp string = ''
param apiMinReplicas int = 0
param apiMaxReplicas int = 1
param deployRuntime bool = true

var unique = uniqueString(resourceGroup().id, prefix)
var storageName = toLower('${prefix}${unique}sa')
var registryName = toLower('${prefix}${unique}acr')
var envName = '${prefix}-${unique}-env'
var apiName = '${prefix}-${unique}-api'
var workerName = '${prefix}-${unique}-worker'
var postgresName = '${prefix}-${unique}-pg'

resource workspace 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: '${prefix}-${unique}-logs'
  location: location
  properties: {
    retentionInDays: 30
    sku: {
      name: 'PerGB2018'
    }
  }
}

resource insights 'Microsoft.Insights/components@2020-02-02' = {
  name: '${prefix}-${unique}-appi'
  location: location
  kind: 'web'
  properties: {
    Application_Type: 'web'
    WorkspaceResourceId: workspace.id
  }
}

resource registry 'Microsoft.ContainerRegistry/registries@2023-11-01-preview' = {
  name: registryName
  location: location
  sku: {
    name: 'Basic'
  }
  properties: {
    adminUserEnabled: true
  }
}

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: storageName
  location: location
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
  properties: {
    allowBlobPublicAccess: false
    minimumTlsVersion: 'TLS1_2'
  }
}

resource queueService 'Microsoft.Storage/storageAccounts/queueServices@2023-05-01' = {
  name: 'default'
  parent: storage
}

resource checkInQueue 'Microsoft.Storage/storageAccounts/queueServices/queues@2023-05-01' = {
  name: 'checkins'
  parent: queueService
}

resource postgres 'Microsoft.DBforPostgreSQL/flexibleServers@2024-08-01' = {
  name: postgresName
  location: location
  sku: {
    name: postgresSkuName
    tier: 'Burstable'
  }
  properties: {
    administratorLogin: postgresAdminUsername
    administratorLoginPassword: postgresAdminPassword
    version: '16'
    storage: {
      storageSizeGB: 32
    }
    backup: {
      backupRetentionDays: 7
    }
    network: {
      publicNetworkAccess: 'Enabled'
    }
  }
}

resource postgresDb 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2024-08-01' = {
  name: 'vitaily'
  parent: postgres
}

resource postgresAllowAzure 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2024-08-01' = {
  name: 'AllowAzureServices'
  parent: postgres
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
}

resource postgresAllowDeveloper 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2024-08-01' = if (!empty(developerIp)) {
  name: 'AllowDeveloperIp'
  parent: postgres
  properties: {
    startIpAddress: developerIp
    endIpAddress: developerIp
  }
}

resource managedEnv 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: envName
  location: location
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: workspace.properties.customerId
        sharedKey: workspace.listKeys().primarySharedKey
      }
    }
  }
}

resource apiApp 'Microsoft.App/containerApps@2024-03-01' = if (deployRuntime) {
  name: apiName
  location: location
  properties: {
    managedEnvironmentId: managedEnv.id
    configuration: {
      ingress: {
        external: true
        targetPort: 8000
      }
      registries: [
        {
          server: registry.properties.loginServer
          username: registry.listCredentials().username
          passwordSecretRef: 'acr-password'
        }
      ]
      secrets: [
        {
          name: 'acr-password'
          value: registry.listCredentials().passwords[0].value
        }
        {
          name: 'jwt-secret'
          value: jwtSecret
        }
        {
          name: 'openrouter-api-key'
          value: openrouterApiKey
        }
        {
          name: 'database-url'
          value: 'postgresql+psycopg://${postgresAdminUsername}:${postgresAdminPassword}@${postgres.name}.postgres.database.azure.com:5432/vitaily?sslmode=require'
        }
        {
          name: 'queue-connection-string'
          value: 'DefaultEndpointsProtocol=https;AccountName=${storage.name};AccountKey=${storage.listKeys().keys[0].value};EndpointSuffix=${environment().suffixes.storage}'
        }
        {
          name: 'r2-secret-access-key'
          value: r2SecretAccessKey
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'api'
          image: '${registry.properties.loginServer}/vitaily-api:latest'
          env: [
            { name: 'DATABASE_URL', secretRef: 'database-url' }
            { name: 'JWT_SECRET', secretRef: 'jwt-secret' }
            { name: 'GOOGLE_CLIENT_IDS', value: googleClientIds }
            { name: 'APPLE_BUNDLE_ID', value: appleBundleId }
            { name: 'OPENROUTER_API_KEY', secretRef: 'openrouter-api-key' }
            { name: 'QUEUE_CONNECTION_STRING', secretRef: 'queue-connection-string' }
            { name: 'QUEUE_NAME', value: checkInQueue.name }
            { name: 'R2_ACCOUNT_ID', value: r2AccountId }
            { name: 'R2_ACCESS_KEY_ID', value: r2AccessKeyId }
            { name: 'R2_SECRET_ACCESS_KEY', secretRef: 'r2-secret-access-key' }
            { name: 'R2_BUCKET', value: r2Bucket }
          ]
          resources: {
            cpu: json('0.5')
            memory: '1Gi'
          }
        }
      ]
      scale: {
        minReplicas: apiMinReplicas
        maxReplicas: apiMaxReplicas
      }
    }
  }
}

resource workerJob 'Microsoft.App/jobs@2024-03-01' = if (deployRuntime) {
  name: workerName
  location: location
  properties: {
    environmentId: managedEnv.id
    configuration: {
      replicaTimeout: 1800
      triggerType: 'Schedule'
      scheduleTriggerConfig: {
        cronExpression: '*/1 * * * *'
        parallelism: 1
        replicaCompletionCount: 1
      }
      registries: [
        {
          server: registry.properties.loginServer
          username: registry.listCredentials().username
          passwordSecretRef: 'acr-password'
        }
      ]
      secrets: [
        {
          name: 'acr-password'
          value: registry.listCredentials().passwords[0].value
        }
        {
          name: 'jwt-secret'
          value: jwtSecret
        }
        {
          name: 'openrouter-api-key'
          value: openrouterApiKey
        }
        {
          name: 'database-url'
          value: 'postgresql+psycopg://${postgresAdminUsername}:${postgresAdminPassword}@${postgres.name}.postgres.database.azure.com:5432/vitaily?sslmode=require'
        }
        {
          name: 'queue-connection-string'
          value: 'DefaultEndpointsProtocol=https;AccountName=${storage.name};AccountKey=${storage.listKeys().keys[0].value};EndpointSuffix=${environment().suffixes.storage}'
        }
        {
          name: 'r2-secret-access-key'
          value: r2SecretAccessKey
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'worker'
          image: '${registry.properties.loginServer}/vitaily-worker:latest'
          env: [
            { name: 'DATABASE_URL', secretRef: 'database-url' }
            { name: 'JWT_SECRET', secretRef: 'jwt-secret' }
            { name: 'OPENROUTER_API_KEY', secretRef: 'openrouter-api-key' }
            { name: 'QUEUE_CONNECTION_STRING', secretRef: 'queue-connection-string' }
            { name: 'QUEUE_NAME', value: checkInQueue.name }
            { name: 'R2_ACCOUNT_ID', value: r2AccountId }
            { name: 'R2_ACCESS_KEY_ID', value: r2AccessKeyId }
            { name: 'R2_SECRET_ACCESS_KEY', secretRef: 'r2-secret-access-key' }
            { name: 'R2_BUCKET', value: r2Bucket }
          ]
          resources: {
            cpu: json('1.0')
            memory: '2Gi'
          }
        }
      ]
    }
  }
}

output apiUrl string = deployRuntime ? 'https://${apiApp!.properties.configuration.ingress.fqdn}' : ''
output registryServer string = registry.properties.loginServer
output postgresHost string = '${postgres.name}.postgres.database.azure.com'
output storageAccountName string = storage.name
output queueName string = checkInQueue.name
