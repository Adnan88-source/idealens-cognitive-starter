flowchart TD
  A[User Opens App] --> B{Authenticated?}
  B -->|No| C[Show Sign In Form]
  C --> D[Submit Credentials]
  D --> E[Auth API Validates]
  E -->|Success| F[Dashboard]
  E -->|Failure| C
  B -->|Yes| F
  F --> G[User Enters Query]
  G --> H[Call api/ideate Route]
  H --> I[LLM and Data Fetching]
  I --> J[Process and Aggregate Results]
  J --> K[Store Results in Database]
  K --> L[Return Data to Frontend]
  L --> M[Render Idea Map on Dashboard]
  M --> N[User Reviews Results]