package com.pharmacy.website.config;
import com.pharmacy.website.filter.JwtAuthFilter; import com.pharmacy.website.security.CustomAccessDeniedHandler; import com.pharmacy.website.security.CustomAuthenticationEntryPoint; import com.pharmacy.website.service.CustomUserDetailsService; import org.springframework.context.annotation.*; import org.springframework.http.HttpMethod; import org.springframework.security.authentication.*; import org.springframework.security.authentication.dao.DaoAuthenticationProvider; import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity; import org.springframework.security.config.annotation.web.builders.HttpSecurity; import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity; import org.springframework.security.config.http.SessionCreationPolicy; import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder; import org.springframework.security.crypto.password.PasswordEncoder; import org.springframework.security.web.*; import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter; import org.springframework.web.cors.*; import java.util.List;
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
 private final JwtAuthFilter jwt;
 private final CustomAuthenticationEntryPoint entry;
 private final CustomAccessDeniedHandler denied;
 public SecurityConfig(JwtAuthFilter jwt,CustomAuthenticationEntryPoint entry,CustomAccessDeniedHandler denied){
  this.jwt=jwt;this.entry=entry;this.denied=denied;
 }
 @Bean
 SecurityFilterChain securityFilterChain(HttpSecurity http)throws Exception{
  http.cors(c->c.configurationSource(corsConfigurationSource()
  )).csrf(c->c.disable()).sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS)).exceptionHandling
          (e->e.authenticationEntryPoint(entry).accessDeniedHandler(denied)).authorizeHttpRequests(a->a.requestMatchers
          ("/authenticate","/register").permitAll().requestMatchers(HttpMethod.GET,"/users/check").permitAll().requestMatchers(HttpMethod.POST,"/contact").permitAll().requestMatchers(HttpMethod.GET,"/products/**","/medicines/**","/categories/**").permitAll().requestMatchers("/actuator/**").permitAll()
          .requestMatchers(
                  HttpMethod.GET,
                  "/uploads/medicines/**"
          ).permitAll()
          .requestMatchers("/admin/**").hasRole("ADMIN")
          .anyRequest().authenticated());http.addFilterBefore(jwt,UsernamePasswordAuthenticationFilter.class);
  return http.build();}
 @Bean
 CorsConfigurationSource corsConfigurationSource(){ CorsConfiguration c=new CorsConfiguration(); c.setAllowedOrigins(List.of("http://localhost:5173","http://localhost:5174","http://localhost:3000")); c.setAllowedMethods(List.of("GET","POST","PUT","DELETE","OPTIONS")); c.setAllowedHeaders(List.of("*")); c.setAllowCredentials(true); org.springframework.web.cors.UrlBasedCorsConfigurationSource s=new org.springframework.web.cors.UrlBasedCorsConfigurationSource(); s.registerCorsConfiguration("/**",c); return s; }
 @Bean
 PasswordEncoder passwordEncoder(){return new BCryptPasswordEncoder();}
 @Bean
 AuthenticationManager authenticationManager(CustomUserDetailsService uds,PasswordEncoder enc){DaoAuthenticationProvider p=new DaoAuthenticationProvider(uds);p.setPasswordEncoder(enc);return new ProviderManager(p);}
}
