package za.co.readwritekids;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import org.springframework.boot.SpringApplication;

/**
 * Runs the API against a throwaway embedded PostgreSQL, so you can develop the apps without
 * Docker or a local database. Data is lost when it stops.
 *
 * <pre>mvn spring-boot:test-run -Dspring-boot.run.main-class=za.co.readwritekids.DevServer</pre>
 *
 * Development only. It lives in the test sources so it never ships in the application jar.
 */
public class DevServer {

    public static void main(String[] args) throws Exception {
        EmbeddedPostgres pg = EmbeddedPostgres.builder().start();
        Runtime.getRuntime().addShutdownHook(new Thread(() -> {
            try {
                pg.close();
            } catch (Exception ignored) {
                // shutting down
            }
        }));
        System.setProperty("spring.datasource.url", pg.getJdbcUrl("postgres", "postgres"));
        System.setProperty("spring.datasource.username", "postgres");
        System.setProperty("spring.datasource.password", "postgres");
        SpringApplication app = new SpringApplication(ReadWriteKidsApplication.class);
        app.setAdditionalProfiles("dev");
        app.run(args);
    }
}
