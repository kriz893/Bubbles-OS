// src/types/blueprint.ts

export interface BusinessContext {
  companyName: string;
  industry: string;
  targetAudience: string;
  brandAesthetic: {
    theme: string;
    primaryColor: string;
    accentColor: string;
    typography: string;
  };
}

export interface TechStack {
  framework: string;
  styling: string;
  stateManagement: string;
  database: string;
  deployment: string;
}

export interface RouteDefinition {
  path: string;
  purpose: string;
  isProtected: boolean;
}

export interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  description: string;
}

export interface UIComponentSpec {
  componentName: string;
  type: 'hero' | 'feature-grid' | 'booking-form' | 'gallery' | 'footer' | 'navigation';
  description: string;
  props: Record<string, any>;
}

export interface DatabaseTableColumn {
  name: string;
  type: string;
  constraints?: string;
}

export interface DatabaseTable {
  tableName: string;
  columns: DatabaseTableColumn[];
}

export interface BubblesProjectBlueprint {
  projectId: string;
  businessContext: BusinessContext;
  techStack: TechStack;
  architecture: {
    routes: RouteDefinition[];
    apiEndpoints: ApiEndpoint[];
  };
  components: UIComponentSpec[];
  databaseSchema: {
    tables: DatabaseTable[];
  };
}