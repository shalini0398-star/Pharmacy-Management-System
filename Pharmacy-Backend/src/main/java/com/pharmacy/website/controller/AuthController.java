package com.pharmacy.website.controller; import com.pharmacy.website.dto.*; import com.pharmacy.website.entity.AuthRequest; import com.pharmacy.website.service.*; import com.pharmacy.website.util.JWTUtil; import org.springframework.http.ResponseEntity; import org.springframework.security.authentication.*; import org.springframework.web.bind.annotation.*;
@RestController
public class AuthController {
    private final AuthenticationManager manager;
    private final JWTUtil jwt;
    private final AuthService auth;
    public AuthController(AuthenticationManager manager,JWTUtil jwt,AuthService auth)
    {this.manager=manager;this.jwt=jwt;this.auth=auth;}
    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody RegisterRequest r)
    {return ResponseEntity.ok(auth.register(r));}
    @PostMapping("/authenticate")
    public ResponseEntity<String> login(@RequestBody AuthRequest r)
    {manager.authenticate(new UsernamePasswordAuthenticationToken(r.getUsername(),r.getPassword()));
        return ResponseEntity.ok(jwt.generateToken(r.getUsername()));
    }
}
