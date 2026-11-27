package com.aviator.content_service.config;

import com.aviator.content_service.model.Role;
import com.aviator.content_service.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter){
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/error").permitAll()
                        // Anyone can read articles
                        .requestMatchers(HttpMethod.GET, "/api/content/articles").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/content/categories").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/content/articles/*").permitAll()
                        // Only admins can post
                        .requestMatchers(HttpMethod.POST, "/api/content/articles").hasAuthority(Role.ROLE_ADMIN.toString())
                        .requestMatchers(HttpMethod.PUT, "/api/content/articles").hasAuthority(Role.ROLE_ADMIN.toString())
                        .requestMatchers(HttpMethod.DELETE, "/api/content/articles").hasAuthority(Role.ROLE_ADMIN.toString())
                        //categories
                        .requestMatchers(HttpMethod.PUT, "/api/content/categories").hasAuthority(Role.ROLE_ADMIN.toString())
                        .requestMatchers(HttpMethod.DELETE, "/api/content/categories").hasAuthority(Role.ROLE_ADMIN.toString())
                        .requestMatchers(HttpMethod.POST, "/api/content/categories").hasAuthority(Role.ROLE_ADMIN.toString())

                        .anyRequest().authenticated()
                )
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                // Plug in our stateless filter
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}

