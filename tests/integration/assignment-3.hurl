POST http://localhost:8080/v1/fragments
[BasicAuth]
test-user1@fragments-testing.com:test-password1
Content-Type: text/markdown
```
# Assignment 3
Hello ECS
```
HTTP/1.1 201
[Captures]
md_url: header "Location"
md_id: jsonpath "$.fragment.id"

GET {{md_url}}.html
[BasicAuth]
test-user1@fragments-testing.com:test-password1
HTTP/1.1 200
Content-Type: text/html; charset=utf-8
[Asserts]
body contains "<h1>Assignment 3</h1>"

PUT {{md_url}}
[BasicAuth]
test-user1@fragments-testing.com:test-password1
Content-Type: text/markdown
```
# Updated Assignment 3
```
HTTP/1.1 200
[Asserts]
jsonpath "$.fragment.id" == "{{md_id}}"

PUT {{md_url}}
[BasicAuth]
test-user1@fragments-testing.com:test-password1
Content-Type: application/json
```
{"invalid": true}
```
HTTP/1.1 400

POST http://localhost:8080/v1/fragments
[BasicAuth]
test-user1@fragments-testing.com:test-password1
Content-Type: text/csv
```
name,role
Nikita,Developer
```
HTTP/1.1 201
[Captures]
csv_url: header "Location"

GET {{csv_url}}
[BasicAuth]
test-user1@fragments-testing.com:test-password1
Accept: application/json
HTTP/1.1 200
Content-Type: application/json; charset=utf-8
[Asserts]
body contains "Nikita"

DELETE {{md_url}}
[BasicAuth]
test-user1@fragments-testing.com:test-password1
HTTP/1.1 200

GET {{md_url}}
[BasicAuth]
test-user1@fragments-testing.com:test-password1
HTTP/1.1 404
