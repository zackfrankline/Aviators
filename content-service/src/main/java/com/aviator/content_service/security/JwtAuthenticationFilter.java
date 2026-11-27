package com.aviator.content_service.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    public JwtAuthenticationFilter(JwtService jwtService){
        this.jwtService = jwtService;
    }

    /**
     * @param request
     * @param response
     * @param filterChain
     * @throws ServletException
     * @throws IOException
     */
    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {
        final String authHeader = request.getHeader("Authorization");

        // System.out.println("Filter start");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }
        
        final String jwt = authHeader.substring(7);
        
        try {
            // 1. Extract data directly from token payload
            // Note: Integer to Long conversion safety
            // System.out.println("Start parsing access token " + jwt);
            String userIdString = jwtService.extractClaim(jwt, claims -> claims.get("userId", String.class));
            String role = jwtService.extractClaim(jwt, claims -> claims.get("role", String.class));
            // System.out.println("User ROLE: " + role);
            if (userIdString != null && SecurityContextHolder.getContext().getAuthentication() == null) {

                UUID userId = UUID.fromString(userIdString);
                // 2. Create the Authentication object using ONLY the token data
                // The Principal is now just the Long ID!
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                        userId,
                        null,
                        List.of(new SimpleGrantedAuthority(role))
                );

                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        } catch (Exception e) {
            // Token is invalid/expired. Let it pass as anonymous.
            // Spring Security will reject it at the controller level if required.
        }

        filterChain.doFilter(request, response);
    }
}
