# node_server

1. Doing node modules installation:
    - `npm install`
2. Run the script using:
    - `node server.js`

Call the script with the following command as example
```bash
curl --location --request POST 'http://localhost:3001/api/v1/ping' \
--header 'Content-Type: application/json' \
--data '{
    "version":"0.0.1"
}'
```

```bash
curl --location --request GET 'http://localhost:3001/api/v1/ping'
```
