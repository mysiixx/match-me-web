package ee.joeltek.match_me.config;

import org.jspecify.annotations.NonNull;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(@NonNull HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable()) // REST API puhul enamasti disabled või tokenipõhine
                .authorizeHttpRequests(auth -> auth
                        .anyRequest().permitAll() // PRAEGU: kõik on lubatud
                )
                .formLogin(login -> login.disable()) // ära tekita /login vormi
                .httpBasic(basic -> basic.disable()); // ja ära tee basic auth'i

        return http.build();
    }
}