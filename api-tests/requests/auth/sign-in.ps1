authApi -X POST $env:BASE_URL/api/auth/sign-in/email -d "@$PSScriptRoot\sign-in.json" | json
