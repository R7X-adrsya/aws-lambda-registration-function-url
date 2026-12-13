# AWS SBG — Registration Lab (Function URL edition)

Students clone the repository and use their own Lambda Function URL. No AWS CLI, access keys, AWS SDK, API Gateway, database, or local application backend required. Python serves the static files only.

## Prerequisites

- AWS account with permission to create a Lambda function and configure its Function URL
- Git and Python 3 installed on the student's computer
- A modern web browser

## 1. Create the Lambda function

In the AWS Management Console select Mumbai (ap-south-1), Lambda, Create function, Author from scratch. Name: CollegeEventRegistration. Runtime: Python 3.13. Architecture: x86_64. Memory: 128 MB. Timeout: 5 seconds. Use an approved basic execution role for logging.

Copy lambda_backend/lambda_function.py into the Lambda console's lambda_function.py file and Deploy. The handler should be lambda_function.lambda_handler.

## 2. Create a temporary Function URL

Configuration > Function URL > Create function URL. Select Auth type NONE, invoke mode BUFFERED, and Configure CORS:
- Allow origin: http://127.0.0.1:8080
- Allow methods: POST
- Allow headers: content-type
- Allow credentials: off

Save. Copy the HTTPS Function URL from the console. Do not commit it to the shared repository. Creating the URL with NONE authentication in the console automatically creates the necessary resource policy. Review the permissions in the console. If it is prohibited by your account, use console tests rather than bypassing organizational controls.

IMPORTANT: NONE means public invocation. CORS only controls browser access and is not authentication. Do not use real names/register numbers, secrets, or persistent writes. Keep the function's permissions minimal and timeout low. Set reserved concurrency to a small number if your account quota permits, review billing and delete the URL/function when finished.

## 3. Clone and run

    git clone https://github.com/R7X-adrsya/aws-lambda-registration-function-url.git
    cd aws-lambda-registration-function-url

Windows (Python 3 installed):

    py -m http.server 8080 --bind 127.0.0.1 --directory frontend

macOS/Linux:

    python3 -m http.server 8080 --bind 127.0.0.1 --directory frontend

Open http://127.0.0.1:8080. Use that exact origin, not localhost, unless you update the CORS origin. Paste your own Function URL into the registration form, click Fill sample data and Invoke Lambda. You should see a generated confirmation ID, response JSON and round-trip time. No registration is stored permanently. A direct visit to the URL returns 405 by design; the form sends a POST.

## 4. Test directly in the Lambda console (optional)

Create a private test event:

```json
{
  "requestContext":{"http":{"method":"POST"}},
  "isBase64Encoded":false,
  "body":"{\"name\":\"Demo Student\",\"register_number\":\"SBG001\",\"event\":\"AWS Lambda Workshop\"}"
}
```

The result should include statusCode 200 and a JSON-encoded body. In the browser the body appears as ordinary JSON.

## Troubleshooting

- Failed to fetch: check the exact CORS origin, POST and content-type, and the Function URL policy.
- HTTP 403: check whether the URL is configured with NONE and its resource policy permits invocation through the URL. Respect account restrictions.
- HTTP 405: use the form rather than visiting the endpoint directly.
- HTTP 400: validate all fields and ensure the provided handler was deployed.
- HTTP 429: the function is throttling; wait and retry once manually.
- HTTP 500/502: check Lambda logs and handler name.
- Port 8080 busy: choose another port and update the CORS allowed origin.

## Cleanup

Shut down the local static server with Ctrl+C. Delete the workshop Function URL and associated public resource policy statements or delete the workshop function if no longer needed. Remove workshop logs only if appropriate. Review AWS Billing and Free Tier usage. Free Tier eligibility and credits vary by account; charges are possible. Review your account's usage and billing.

Sources:
- https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html
- https://docs.aws.amazon.com/lambda/latest/dg/urls-invocation.html
- https://docs.aws.amazon.com/lambda/latest/dg/urls-auth.html
