package com.project.e_commerce.controller;

import com.project.e_commerce.model.User;
import com.project.e_commerce.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin
public class UserController {
    private final UserRepository repo;

    public UserController(UserRepository repo) {
        this.repo = repo;
    }

    @PostMapping("/signup")
    public User signup(@RequestBody User user) {
        return repo.save(user);
    }

    @PostMapping("/login")
    public User login(@RequestBody User login) {
        User user = repo.findByEmail(login.getEmail());
        if (user != null && user.getPassword().equals(login.getPassword())) {
            return user;
        }
        return null;
    }
}