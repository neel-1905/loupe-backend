# $env:BASE_URL = "https://kilowatt-finch-cupbearer.ngrok-free.dev"
# $env:API_URL = "https://kilowatt-finch-cupbearer.ngrok-free.dev/api/v1"
$env:BASE_URL = "http://localhost:3000"
$env:API_URL = "http://localhost:3000/api/v1"
$env:TEST_EMAIL = "neel@gmail.com"
$env:TEST_PASSWORD = "Neel@1905"

$env:BUSINESS_ID="cmrbkpf4n000lxooqfyxyq9ba"
$env:SHOP_ID="cmrbkpgpr000rxooqqpyt9jqm"

$cookieJar = "$PSScriptRoot\cookies.txt"
$api = $env:API_URL
$base = $env:BASE_URL
$bsid = $env:BUSINESS_ID
$shopid= $env:SHOP_ID

function authApi {
    curl.exe -s -b $cookieJar -c $cookieJar `
            -H "Content-Type: application/json" `
            -H "Origin: $BASE_URL" `
            @Args
}

function api {
    curl.exe -s -b $cookieJar -c $cookieJar `
        -H "Content-Type: application/json" `
        @args | json
}
