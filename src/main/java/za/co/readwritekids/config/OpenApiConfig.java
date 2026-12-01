package za.co.readwritekids.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    private static final String BEARER = "bearerAuth";

    @Bean
    public OpenAPI readWriteKidsOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("ReadWrite Kids API")
                        .version("v1")
                        .description("Caregiver accounts, child profiles, consent, curriculum and progress sync "
                                + "for the ReadWrite Kids literacy app. All responses use the "
                                + "{success, data, timestamp} envelope."))
                .components(new Components().addSecuritySchemes(BEARER,
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList(BEARER));
    }
}
