title "Multi-Cloud Enterprise Backbone"
description "Integration of AWS, Azure, and GCP services with a centralized data lake"

// Infrastructure Groups
AWS_VPC [type: group, color: "rgba(255, 153, 0, 0.05)", x: 50, y: 150, width: 300, height: 400, label: "AWS Region"] {
  Lambda [icon: aws, x: 100, y: 220, label: "Edge Compute"]
  S3 [icon: database, x: 100, y: 350, label: "Object Store"]
}

Azure_Cloud [type: group, color: "rgba(0, 137, 214, 0.05)", x: 450, y: 150, width: 300, height: 400, label: "Azure Cloud"] {
  Functions [icon: azure, x: 500, y: 220, label: "Azure Functions"]
  CosmosDB [icon: database, x: 500, y: 350, label: "Cosmos DB"]
}

GCP_Project [type: group, color: "rgba(66, 133, 244, 0.05)", x: 850, y: 150, width: 300, height: 400, label: "GCP Project"] {
  BigQuery [icon: gcp, x: 900, y: 220, label: "Data Analytics"]
  PubSub [icon: activity, x: 900, y: 350, label: "Pub/Sub"]
}

// Global Services
DataLake [type: cylinder, icon: database, color: "#f8fafc", x: 450, y: 650, width: 300, height: 100, label: "Central Data Lake"]

// Connections
Lambda -> Functions [label: "Sync Status"]
Functions -> BigQuery [label: "Aggregate Logs"]
S3 -> DataLake [label: "Batch Export"]
CosmosDB -> DataLake [label: "CDC Stream"]
PubSub -> DataLake [label: "Ingest Events"]
