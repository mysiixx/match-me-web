# JWT Key Setup

This project uses an RSA key pair for signing and verifying JWT tokens.

The **private key** is used by the backend to sign tokens.<br/>
The **public key** is used to verify the token signature.

For security reasons, these keys are **not stored in the repository.**

## 1. Project Structure

The JWT keys should be stored **outside the backend source directory.**

Example structure:

```markdown
match-me/
├─ web/
│  └─ match-me-backend/
│     └─ src/
└─ JWT-keys/
   ├─ private.key
   └─ public.key
```

This ensures the keys are not accidentally committed to Git.

## 2. Generate JWT Keys

Generate the RSA key pair using OpenSSL.

### Generate private key
`openssl genrsa > private.key`
### Generate public key
`openssl rsa -in private.key -pubout -out public.key`

After running these commands you should have:

```markdown
JWT-keys/
├─ private.key
└─ public.key
```
## 3. Configure Key Paths

Add the key paths to `application.properties` (runtime):
```properties
# JWT keys path
jwt.public.key.path=file:../JWT-keys/public.key
jwt.private.key.path=file:../JWT-keys/private.key
```
For tests, use `src/test/resources/application-test.properties`:
```properties
# JWT keys path for testing
jwt.public.key.path=file:../../JWT-keys/public.key
jwt.private.key.path=file:../../JWT-keys/private.key
```

### Why paths differ

In this project, IntelliJ run configurations and test execution use different working contexts.

* Running backend from IntelliJ (play button) uses `application.properties`, where `file:../JWT-keys/...` works.
* Running tests uses test profile properties (`application-test.properties`), where `file:../../JWT-keys/...` is used.

So both paths are correct for their own context.

## 4. Security Notes

Important guidelines:
* Never commit private keys to Git
* Keep the JWT-keys directory outside the project source code
* The private key must remain secret
* The public key may be shared for verification if needed

## 5. Testing the Key Configuration

A simple Spring Boot test in `test/java/ee.joeltek.match_me/JwtPathTest.java` can verify that the key files are correctly configured.

Typical checks include:
* file exists
* file is readable
* file is a regular file

Example logic used in tests:

```java
Files.exists(path)
Files.isReadable(path)
Files.isRegularFile(path)
```

These checks confirm that the configured key paths point to valid files.

## 6. Troubleshooting
### Application cannot find the key

Check:

* the relative path in `application.properties`
* the relative path in `application-test.properties` (for tests)
* that the `JWT-keys` folder exists
* that the keys were generated correctly

### Spring test fails with property injection error

This may happen if the following properties are missing:

```properties
jwt.public.key.path
jwt.private.key.path
```

Ensure they are defined in the active profile file:
* runtime: `application.properties`
* tests: `application-test.properties`

## 7. Example Key File

A public key file should look similar to this:

```text
-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqh...
...
-----END PUBLIC KEY-----
```
## Summary

Steps for keys configuration:

1. Create a `JWT-keys` folder outside the backend project
2. Generate keys using OpenSSL
3. Configure runtime key paths in `application.properties`
4. Configure test key paths in `application-test.properties`
5. Run the backend or tests to confirm the configuration works
