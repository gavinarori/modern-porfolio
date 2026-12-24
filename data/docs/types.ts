export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

export type ParamIn = "path" | "query" | "body" | "header"

export type EndpointParam = {
  name: string
  type: string
  in: ParamIn
  required: boolean
  description: string
}

export type CodeSample = {
  label: string
  language: string
  code: string
}

export type Endpoint = {
  id: string
  method: HttpMethod
  path: string
  summary: string
  description: string
  params?: EndpointParam[]
  responseExample: string
  codeSamples: CodeSample[]
}

export type EndpointGroup = {
  name: string
  description?: string
  endpoints: Endpoint[]
}

export type ArchitectureSection = {
  heading: string
  body: string
  bullets?: string[]
}

export type SetupStep = {
  title: string
  description: string
  command?: string
}

export type DocsProject = {
  slug: string
  name: string
  tagline: string
  description: string
  baseUrl: string
  auth: {
    type: string
    header: string
    description: string
  }
  githubUrl?: string
  architecture?: {
    intro: string
    sections: ArchitectureSection[]
    tradeoffs: string[]
  }
  localSetup?: {
    intro?: string
    steps: SetupStep[]
  }
  groups: EndpointGroup[]
}
