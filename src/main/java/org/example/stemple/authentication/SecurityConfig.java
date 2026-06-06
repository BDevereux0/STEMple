package org.example.stemple.authentication;

import com.zaxxer.hikari.HikariDataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.NoOpPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.JdbcUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

import javax.sql.DataSource;
import java.util.List;

/*
Username and session are stored in browser cookies. So if a user logs in, then opens a new browser
undesired behavior occurs:
1. The username auto-populates and cannot be changed
2. The page won't be served in the new browser
Clearing cookies/session in dev tools fixed it.

 */

@Configuration
public class SecurityConfig {
    Logger logger = LoggerFactory.getLogger(SecurityConfig.class);

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config){
        return config.getAuthenticationManager();
    }

    @Bean
    public UserDetailsService userDetailsService(DataSource dataSource){
        return new JdbcUserDetailsManager(dataSource);
    }

    @Bean
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, HikariDataSource dataSource){

        http.csrf(
                c -> c.disable()
        );

       // http.httpBasic(Customizer.withDefaults());

       http.formLogin(login-> {


                   login.failureHandler((request, response, exception) -> {
                       response.setStatus(401);
                       response.setContentType("application/json");
                       response.getWriter().write("{\"message\":\"bad username or password");
                   });
                   //I would use .defaultSuccessUrl if I wanted to display a server side resource through something like
                   //thymeleaf.
                   //login.defaultSuccessUrl("/dashboard", true);

                   //This sends a response back to the front end upon succesful Login. I am:
                   //1. sending a 200 code that says succesful login
                   //2. formatting the response as json
                   //3.
                   login.successHandler((request, response, authentication) -> {
                       response.setStatus(200);
                       response.setContentType("application/json");
                       response.getWriter().write("{\"message\":\"login successful\"}");
                   });
               });

        http.cors(c-> {
            CorsConfigurationSource source = request -> {
                CorsConfiguration config = new CorsConfiguration();
                config.setAllowedOrigins(
                        List.of("http://localhost:5173"));
                config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
                config.setAllowedHeaders(List.of("*"));
                config.setAllowCredentials(true);
                return config;
            };
            c.configurationSource(source);
        });



        return http.build();
    }

}



