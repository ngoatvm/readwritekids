package za.co.readwritekids;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class ReadWriteKidsApplication {

    public static void main(String[] args) {
        SpringApplication.run(ReadWriteKidsApplication.class, args);
    }
}
