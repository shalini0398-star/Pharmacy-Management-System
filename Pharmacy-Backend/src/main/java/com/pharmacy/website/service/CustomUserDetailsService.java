package com.pharmacy.website.service;
import com.pharmacy.website.repository.UserRepository;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;
@Service
public class CustomUserDetailsService implements UserDetailsService
{ private final UserRepository repo; public CustomUserDetailsService(UserRepository repo)
{this.repo=repo;}
    public UserDetails loadUserByUsername(String username){
    return repo.findByUsername(username).orElseThrow(()->new UsernameNotFoundException("Username not found"));
} }
