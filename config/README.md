# Local configuration

`application-dev.yml` in this folder holds your machine's dev passwords (database, mail, JWT key). It is ignored by git and is not packaged into the build. Spring Boot reads it automatically when the `dev` profile is active and the app is started from the repository root.

To set it up on a new machine, create `config/application-dev.yml`:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5433/readwrite_kids
    username: postgres
    password: <your local postgres password>
app:
  mail:
    host: <smtp host>
    port: 587
    username: <smtp user>
    password: <smtp password>
    from: <sender address>
jwt:
  secret: <any random string, 32+ characters>
```

Leave out the `app.mail` block to have reset and confirmation links printed in the console instead of emailed.
