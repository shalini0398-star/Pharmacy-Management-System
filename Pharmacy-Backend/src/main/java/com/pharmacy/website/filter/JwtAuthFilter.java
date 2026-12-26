package com.pharmacy.website.filter;
import com.pharmacy.website.service.CustomUserDetailsService; import com.pharmacy.website.util.JWTUtil; import jakarta.servlet.*; import jakarta.servlet.http.*; import org.springframework.security.authentication.UsernamePasswordAuthenticationToken; import org.springframework.security.core.context.SecurityContextHolder; import org.springframework.security.core.userdetails.UserDetails; import org.springframework.security.web.authentication.WebAuthenticationDetailsSource; import org.springframework.stereotype.Component; import org.springframework.web.filter.OncePerRequestFilter; import java.io.IOException;
@Component
public class JwtAuthFilter extends OncePerRequestFilter {
    private final JWTUtil util; private final CustomUserDetailsService uds;
    public JwtAuthFilter(JWTUtil util,CustomUserDetailsService uds){
        this.util=util;this.uds=uds;} @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain)
            throws ServletException,IOException{try{String h=req.getHeader("Authorization");
                if(h!=null&&h.startsWith("Bearer ")){String token=h.substring(7),u=util.extractUsername(token);
                    if(u!=null&&SecurityContextHolder.getContext().getAuthentication()==null){UserDetails d=uds.loadUserByUsername(u);
                        if(util.validateToken(u,d,token)){var a=new UsernamePasswordAuthenticationToken(d,null,d.getAuthorities());a.setDetails
                                (new WebAuthenticationDetailsSource().buildDetails(req));SecurityContextHolder.getContext().setAuthentication(a);}}}}
    catch(Exception ignored){} chain.doFilter(req,res);}}
